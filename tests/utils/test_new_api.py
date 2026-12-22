import pytest

from gpustack.utils import new_api
from gpustack.utils.new_api import (
    NewAPIClient,
    NewAPIConfig,
    NewAPIError,
    aggregate_billing_overview,
    fetch_billing_overview,
)


def _log(
    *,
    log_id=1,
    created_at=1_700_000_000,
    model="mx-pd-cross",
    token="mx-pd-cross-demo",
    username="root",
    prompt=13,
    completion=8,
    quota=15,
    **extra,
):
    return {
        "id": log_id,
        "created_at": created_at,
        "model_name": model,
        "token_name": token,
        "username": username,
        "prompt_tokens": prompt,
        "completion_tokens": completion,
        "quota": quota,
        "use_time": 5200,
        "is_stream": False,
        "request_id": f"req-{log_id}",
        **extra,
    }


def test_aggregate_billing_overview_groups_and_converts_cost():
    logs = [
        _log(
            log_id=1,
            created_at=1_700_006_400 * 2,
            model="mx-pd-cross",
            token="token-a",
            prompt=10,
            completion=20,
            quota=30,
        ),
        _log(
            log_id=2,
            created_at=1_700_006_400 * 2 + 60,
            model="mx-qwen3-4b",
            token="token-b",
            prompt=100,
            completion=50,
            quota=200,
        ),
        _log(
            log_id=3,
            created_at=1_700_006_400,
            model="mx-qwen3-4b",
            token="token-b",
            prompt=4,
            completion=6,
            quota=10,
        ),
    ]

    result = aggregate_billing_overview(logs, 500000, total_logs=3)

    assert result["totals"] == {
        "prompt_tokens": 114,
        "completion_tokens": 76,
        "total_tokens": 190,
        "requests": 3,
        "quota": 240,
        "cost_usd": 0.00048,
    }
    assert result["by_model"][0]["model_name"] == "mx-qwen3-4b"
    assert result["by_model"][0]["quota"] == 210
    assert result["by_model"][1]["model_name"] == "mx-pd-cross"
    assert result["by_token"][0]["token_name"] == "token-b"
    assert result["by_token"][0]["requests"] == 2
    assert len(result["by_day"]) == 2
    assert result["by_day"][0]["date"] < result["by_day"][1]["date"]
    assert result["total_logs"] == 3
    assert result["loaded_logs"] == 3
    assert result["truncated"] is False
    assert result["recent_logs"][0]["id"] == 2
    assert result["recent_logs"][0]["cost_usd"] == 0.0004


def test_aggregate_billing_overview_marks_truncated_rows():
    result = aggregate_billing_overview(
        [_log(log_id=1), _log(log_id=2)],
        500000,
        total_logs=100,
        truncated=True,
        recent_limit=1,
    )

    assert result["total_logs"] == 100
    assert result["loaded_logs"] == 2
    assert result["truncated"] is True
    assert len(result["recent_logs"]) == 1
    assert result["recent_logs"][0]["id"] == 2


@pytest.mark.asyncio
async def test_client_refreshes_expired_login_token_once(monkeypatch):
    new_api._clear_access_token_cache()
    client = NewAPIClient(
        NewAPIConfig(
            base_url="http://new-api.test",
            username="root",
            password="secret",
        )
    )
    calls = []

    async def fake_http_json(
        method,
        path,
        *,
        params=None,
        json_body=None,
        headers=None,
    ):
        calls.append((method, path, headers, json_body))
        if path == "/api/user/login":
            token = "token-1" if len(calls) == 1 else "token-2"
            return {"success": True, "data": {"access_token": token}}
        if len(calls) == 2:
            raise NewAPIError(
                "expired", status_code=401, code="AUTH_TOKEN_EXPIRED"
            )
        assert headers == {"Authorization": "Bearer token-2"}
        return {"success": True, "data": {"items": [], "total": 0}}

    monkeypatch.setattr(client, "_http_json", fake_http_json)

    items, total, truncated = await client.fetch_consume_logs({})

    assert (items, total, truncated) == ([], 0, False)
    assert [call[1] for call in calls] == [
        "/api/user/login",
        "/api/log/",
        "/api/user/login",
        "/api/log/",
    ]


@pytest.mark.asyncio
async def test_client_uses_configured_admin_token_without_login(monkeypatch):
    client = NewAPIClient(
        NewAPIConfig(base_url="http://new-api.test", admin_token="admin-token")
    )
    calls = []

    async def fake_http_json(method, path, **kwargs):
        calls.append((method, path, kwargs.get("headers")))
        return {"success": True, "data": {"items": [], "total": 0}}

    monkeypatch.setattr(client, "_http_json", fake_http_json)

    await client.list_tokens()

    assert calls == [
        (
            "GET",
            "/api/token/",
            {"Authorization": "Bearer admin-token"},
        )
    ]


@pytest.mark.asyncio
async def test_update_model_pricing_uses_expected_version(monkeypatch):
    client = NewAPIClient(NewAPIConfig(base_url="http://new-api.test"))
    calls = []

    async def fake_request(method, path, *, params=None, json_body=None, **kwargs):
        calls.append((method, path, json_body))
        if method == "GET" and path == "/api/option/model_pricing":
            if len(calls) == 1:
                return {
                    "success": True,
                    "data": {"entries": [], "empty_version": "empty-v"},
                }
            return {
                "success": True,
                "data": {
                    "entries": [
                        {
                            "model_name": "mx-qwen3-4b",
                            "version": "v1",
                            "configured": {"ModelRatio": 0.5},
                        }
                    ],
                    "empty_version": "empty-v",
                },
            }
        if method == "PATCH" and path == "/api/option/model_pricing":
            return {"success": True, "data": {"updated_models": ["mx-qwen3-4b"]}}
        raise AssertionError(f"unexpected call {method} {path}")

    monkeypatch.setattr(client, "_request", fake_request)

    entry = await client.update_model_pricing(
        "mx-qwen3-4b",
        {"ModelRatio": 0.5, "CompletionRatio": 2.0},
    )

    assert entry["version"] == "v1"
    patch_call = calls[1]
    assert patch_call[0] == "PATCH"
    assert patch_call[2]["changes"][0]["expected_version"] == "empty-v"
    assert patch_call[2]["changes"][0]["pricing"]["ModelRatio"] == 0.5


@pytest.mark.asyncio
async def test_fetch_billing_overview_applies_filters_and_converts_cost():
    class FakeClient:
        async def get_status(self):
            return {
                "version": "v1.0.0",
                "quota_per_unit": 500000,
                "usd_exchange_rate": 7.3,
            }

        async def fetch_consume_logs(self, filters, **kwargs):
            assert filters["model_name"] == "mx-qwen3-4b"
            assert filters["token_name"] == "demo"
            assert filters["end_timestamp"] - filters["start_timestamp"] == 7 * 86400
            return [
                _log(
                    log_id=1,
                    model="mx-qwen3-4b",
                    token="demo",
                    prompt=100,
                    completion=20,
                    quota=140,
                )
            ], 1, False

    result = await fetch_billing_overview(
        FakeClient(),
        days=7,
        model_name="mx-qwen3-4b",
        token_name="demo",
    )

    assert result["totals"]["cost_usd"] == 0.00028
    assert result["new_api"]["version"] == "v1.0.0"
    assert result["currency"] == "USD"
    assert result["days"] == 7
