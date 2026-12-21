"""Patch vLLM's MultiConnector stats observer for connectors without metrics.

vLLM 0.32's ``MultiConnectorPromMetrics.observe`` asserts that every connector
which emits ``KVConnectorStats`` has also registered a ``KVConnectorPromMetrics``
object. ``MooncakeConnector`` emits stats but registers no Prometheus metrics in
the vendor images this deployment uses, so composing Mooncake with LMCache via
``MultiConnector`` crashes on the first stats observation with:

    AssertionError: MooncakeConnector is not contained in the list of
    registered connectors with Prometheus metrics support: dict_keys([])

GPUStack injects this script into vLLM containers when local extended KV cache
is combined with a PD connector, and runs it before the engine starts. It edits
the installed vLLM file in place (the container filesystem is disposable) and
is idempotent: a fixed built already carrying the skip is left untouched.
"""

import sys
from pathlib import Path

OLD_BLOCK = '''    def observe(self, transfer_stats_data: dict[str, Any], engine_idx: int = 0):
        for connector_id, stats_data in transfer_stats_data.items():
            assert connector_id in self._prom_metrics, (
                f"{connector_id} is not contained in the list of registered connectors "
                f"with Prometheus metrics support: {self._prom_metrics.keys()}"
            )
            self._prom_metrics[connector_id].observe(stats_data, engine_idx)
'''

NEW_BLOCK = '''    def observe(self, transfer_stats_data: dict[str, Any], engine_idx: int = 0):
        for connector_id, stats_data in transfer_stats_data.items():
            prom_metrics = self._prom_metrics.get(connector_id)
            if prom_metrics is None:
                logger.debug(
                    "Skipping KV connector stats for %s: "
                    "no Prometheus metrics registered",
                    connector_id,
                )
                continue
            prom_metrics.observe(stats_data, engine_idx)
'''

RELATIVE_TARGET = (
    "vllm/distributed/kv_transfer/kv_connector/v1/multi_connector.py"
)

FALLBACK_ROOTS = (
    "/opt/conda/lib",
    "/flagos/lib",
    "/usr/local/lib",
)


def _candidates():
    seen = set()
    roots = [Path(entry) for entry in sys.path if entry]
    for prefix in FALLBACK_ROOTS:
        base = Path(prefix)
        if not base.is_dir():
            continue
        for pattern in (
            "python*/site-packages",
            "python*/dist-packages",
        ):
            roots.extend(base.glob(pattern))
    for root in roots:
        path = root / RELATIVE_TARGET
        try:
            resolved = path.resolve()
        except OSError:
            continue
        if resolved in seen or not resolved.is_file():
            continue
        seen.add(resolved)
        yield resolved


def main():
    found = False
    patched = []
    skipped = []
    for path in _candidates():
        found = True
        try:
            text = path.read_text(encoding="utf-8")
        except OSError as exc:
            print(
                f"gpustack: cannot read vLLM MultiConnector at {path}: {exc}",
                file=sys.stderr,
            )
            continue
        if NEW_BLOCK in text:
            skipped.append(str(path))
            continue
        if OLD_BLOCK not in text:
            print(
                f"gpustack: vLLM MultiConnector at {path} has an unrecognized "
                "observe() implementation; leaving it unchanged",
                file=sys.stderr,
            )
            continue
        try:
            path.write_text(text.replace(OLD_BLOCK, NEW_BLOCK), encoding="utf-8")
        except OSError as exc:
            print(
                f"gpustack: cannot patch vLLM MultiConnector at {path}: {exc}",
                file=sys.stderr,
            )
            continue
        patched.append(str(path))

    if patched:
        print(f"gpustack: patched vLLM MultiConnector metrics at {', '.join(patched)}")
    elif not found:
        print(
            "gpustack: vLLM MultiConnector module not found; skipping stats patch",
            file=sys.stderr,
        )
    elif skipped:
        print(
            f"gpustack: vLLM MultiConnector already patched at {', '.join(skipped)}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
