"""Client and aggregation helpers for a New API billing backend.

GPUStack keeps its own model/GPU control plane.  This module is deliberately a
thin integration layer: it talks to New API's admin HTTP API for pricing,
tokens, channels and consume logs, and turns the logs into the small,
browser-friendly overview used by the built-in billing page.
"""

from __future__ import annotations

import asyncio
import json
import logging
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Sequence, Tuple

import aiohttp

from gpustack import envs

logger = logging.getLogger(__name__)

DEFAULT_QUOTA_PER_UNIT = 500000.0
DEFAULT_LOG_PAGE_SIZE = 100
DEFAULT_MAX_LOG_ROWS = 5000
CONSUME_LOG_TYPE = 2


class NewAPIError(Exception):
    """A configuration, transport, or New API application error."""

    def __init__(
        self,
        message: str,
        *,
        status_code: Optional[int] = None,
        code: Optional[str] = None,
    ):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code


@dataclass(frozen=True)
class NewAPIConfig:
    base_url: str
    admin_token: str = ""
    username: str = ""
    password: str = ""
    timeout: float = 15.0

    @property
    def configured(self) -> bool:
        return bool(self.base_url) and (
            bool(self.admin_token) or (bool(self.username) and bool(self.password))
        )

    @classmethod
    def from_env(cls) -> "NewAPIConfig":
        base_url = (getattr(envs, "NEW_API_URL", "") or "").strip().rstrip("/")
        return cls(
            base_url=base_url,
            admin_token=(getattr(envs, "NEW_API_ADMIN_TOKEN", "") or "").strip(),
            username=(getattr(envs, "NEW_API_USERNAME", "") or "").strip(),
            password=getattr(envs, "NEW_API_PASSWORD", "") or "",
            timeout=float(getattr(envs, "NEW_API_TIMEOUT_SECONDS", 15) or 15),
        )


# Login access tokens are short-lived.  They are cached per (base_url, user)
# and refreshed once on a 401, so a browser request does not have to log in to
# New API every time it refreshes the dashboard.
_access_tokens: Dict[str, Tuple[str, float]] = {}


def _clear_access_token_cache() -> None:
    """Test/helper hook for clearing the in-process login token cache."""
    _access_tokens.clear()


def _parse_expiry(value: Any, now: float) -> float:
    try:
        if isinstance(value, (int, float)):
            expiry = float(value)
        elif isinstance(value, str) and value.strip():
            try:
                expiry = float(value)
            except ValueError:
                expiry = datetime.fromisoformat(
                    value.replace("Z", "+00:00")
                ).timestamp()
        else:
            expiry = 0
    except (TypeError, ValueError):
        expiry = 0
    if expiry > 1e12:
        expiry /= 1000
    if expiry <= now:
        return now + 300
    # New API admin tokens are short-lived; capping the cache avoids keeping a
    # token that the server may already have rotated.
    return min(expiry, now + 3600)


def _int_value(value: Any) -> int:
    try:
        return int(value or 0)
    except (TypeError, ValueError):
        return 0


def _float_value(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _quota_to_usd(quota: int, quota_per_unit: float) -> float:
    if quota_per_unit <= 0:
        return 0.0
    return round(quota / quota_per_unit, 6)


class NewAPIClient:
    """Async client for the New API admin endpoints we integrate with."""

    def __init__(self, config: NewAPIConfig):
        self.config = config

    async def _http_json(
        self,
        method: str,
        path: str,
        *,
        params: Optional[Any] = None,
        json_body: Optional[Dict[str, Any]] = None,
        headers: Optional[Dict[str, str]] = None,
    ) -> Dict[str, Any]:
        if not self.config.base_url:
            raise NewAPIError("New API URL is not configured")

        url = f"{self.config.base_url}{path}"
        timeout = aiohttp.ClientTimeout(total=self.config.timeout)
        try:
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.request(
                    method,
                    url,
                    params=params,
                    json=json_body,
                    headers=headers,
                ) as response:
                    text = await response.text()
                    try:
                        payload = json.loads(text) if text else {}
                    except json.JSONDecodeError:
                        payload = {}
                    if response.status >= 400 or (
                        isinstance(payload, dict) and payload.get("success") is False
                    ):
                        message = (
                            payload.get("message")
                            if isinstance(payload, dict)
                            else ""
                        ) or f"New API returned HTTP {response.status}"
                        raise NewAPIError(
                            message,
                            status_code=response.status,
                            code=(
                                payload.get("code")
                                if isinstance(payload, dict)
                                else None
                            ),
                        )
                    return payload if isinstance(payload, dict) else {}
        except NewAPIError:
            raise
        except asyncio.TimeoutError as exc:
            raise NewAPIError("New API request timed out") from exc
        except aiohttp.ClientError as exc:
            raise NewAPIError(f"New API request failed: {exc}") from exc

    async def _get_access_token(self, *, force_refresh: bool = False) -> str:
        if self.config.admin_token:
            return self.config.admin_token
        if not self.config.username or not self.config.password:
            raise NewAPIError(
                "New API admin token or username/password is not configured"
            )

        cache_key = f"{self.config.base_url}|{self.config.username}"
        now = time.time()
        cached = _access_tokens.get(cache_key)
        if not force_refresh and cached and cached[1] - 30 > now:
            return cached[0]

        payload = await self._http_json(
            "POST",
            "/api/user/login",
            json_body={
                "username": self.config.username,
                "password": self.config.password,
            },
        )
        data = payload.get("data") or {}
        token = data.get("access_token")
        if not token:
            raise NewAPIError("New API login did not return an access token")
        _access_tokens[cache_key] = (
            token,
            _parse_expiry(data.get("access_expires_at"), now),
        )
        return token

    async def _request(
        self,
        method: str,
        path: str,
        *,
        params: Optional[Any] = None,
        json_body: Optional[Dict[str, Any]] = None,
        auth: bool = True,
        retry_auth: bool = True,
    ) -> Dict[str, Any]:
        if not auth:
            return await self._http_json(
                method,
                path,
                params=params,
                json_body=json_body,
            )

        token = await self._get_access_token()
        headers = {"Authorization": f"Bearer {token}"}
        try:
            return await self._http_json(
                method,
                path,
                params=params,
                json_body=json_body,
                headers=headers,
            )
        except NewAPIError as exc:
            code = (exc.code or "").upper()
            if retry_auth and (
                exc.status_code == 401
                or code in ("AUTH_TOKEN_EXPIRED", "UNAUTHORIZED")
            ):
                token = await self._get_access_token(force_refresh=True)
                return await self._http_json(
                    method,
                    path,
                    params=params,
                    json_body=json_body,
                    headers={"Authorization": f"Bearer {token}"},
                )
            raise

    async def get_status(self) -> Dict[str, Any]:
        payload = await self._request("GET", "/api/status", auth=False)
        return payload.get("data") or {}

    async def get_model_pricing(
        self, model_names: Optional[Sequence[str]] = None
    ) -> Dict[str, Any]:
        payload = await self._request("GET", "/api/option/model_pricing")
        data = payload.get("data") or {}
        entries = list(data.get("entries") or [])
        if model_names is not None:
            names = set(model_names)
            entries = [
                entry for entry in entries if entry.get("model_name") in names
            ]
        return {**data, "entries": entries}

    async def update_model_pricing(
        self,
        model_name: str,
        pricing: Dict[str, Any],
        *,
        expected_version: Optional[str] = None,
    ) -> Dict[str, Any]:
        snapshot = await self.get_model_pricing([model_name])
        entries = snapshot.get("entries") or []
        entry = entries[0] if entries else None
        version = (
            expected_version
            or (entry or {}).get("version")
            or snapshot.get("empty_version")
        )
        if version is None:
            raise NewAPIError("New API did not provide a pricing version")
        await self._request(
            "PATCH",
            "/api/option/model_pricing",
            json_body={
                "changes": [
                    {
                        "model_name": model_name,
                        "expected_version": version,
                        "pricing": pricing,
                    }
                ]
            },
        )
        updated = await self.get_model_pricing([model_name])
        updated_entries = updated.get("entries") or []
        return updated_entries[0] if updated_entries else entry or {}

    async def list_channels(
        self, *, page_size: int = 100
    ) -> Tuple[List[Dict[str, Any]], int]:
        payload = await self._request(
            "GET", "/api/channel/", params={"p": 1, "page_size": page_size}
        )
        data = payload.get("data") or {}
        return list(data.get("items") or []), _int_value(data.get("total"))

    async def list_tokens(
        self, *, page_size: int = 100
    ) -> Tuple[List[Dict[str, Any]], int]:
        payload = await self._request(
            "GET", "/api/token/", params={"p": 1, "page_size": page_size}
        )
        data = payload.get("data") or {}
        return list(data.get("items") or []), _int_value(data.get("total"))

    async def create_token(
        self, token_payload: Dict[str, Any]
    ) -> Tuple[Dict[str, Any], str]:
        await self._request("POST", "/api/token/", json_body=token_payload)
        name = token_payload.get("name")
        tokens, _ = await self.list_tokens(page_size=100)
        matches = [token for token in tokens if token.get("name") == name]
        if not matches:
            raise NewAPIError("New API created the token but did not return it")
        token = max(matches, key=lambda item: _int_value(item.get("id")))
        token_id = _int_value(token.get("id"))
        key_payload = await self._request("POST", f"/api/token/{token_id}/key")
        key = (key_payload.get("data") or {}).get("key") or ""
        if not key:
            raise NewAPIError("New API did not return the created token key")
        return token, key

    async def delete_token(self, token_id: int) -> None:
        await self._request("DELETE", f"/api/token/{token_id}")

    async def fetch_consume_logs(
        self,
        filters: Optional[Dict[str, Any]] = None,
        *,
        max_rows: int = DEFAULT_MAX_LOG_ROWS,
        page_size: int = DEFAULT_LOG_PAGE_SIZE,
    ) -> Tuple[List[Dict[str, Any]], int, bool]:
        items: List[Dict[str, Any]] = []
        total = 0
        page = 1
        truncated = False
        while len(items) < max_rows:
            params: Dict[str, Any] = dict(filters or {})
            params.update(
                {
                    "type": CONSUME_LOG_TYPE,
                    "p": page,
                    "page_size": page_size,
                }
            )
            payload = await self._request("GET", "/api/log/", params=params)
            data = payload.get("data") or {}
            page_items = list(data.get("items") or [])
            total = _int_value(data.get("total"))
            if not page_items:
                break
            remaining = max_rows - len(items)
            items.extend(page_items[:remaining])
            if len(items) >= total:
                break
            if len(items) >= max_rows:
                truncated = total > len(items)
                break
            if len(page_items) < page_size:
                break
            page += 1
            if page > 100:
                truncated = True
                break
        return items, total, truncated


def _add_bucket(
    bucket: Dict[str, Any], log: Dict[str, Any], quota_per_unit: float
) -> None:
    prompt = _int_value(log.get("prompt_tokens"))
    completion = _int_value(log.get("completion_tokens"))
    quota = _int_value(log.get("quota"))
    bucket["prompt_tokens"] += prompt
    bucket["completion_tokens"] += completion
    bucket["total_tokens"] += prompt + completion
    bucket["requests"] += 1
    bucket["quota"] += quota
    bucket["cost_usd"] = (
        round(bucket["quota"] / quota_per_unit, 6) if quota_per_unit > 0 else 0.0
    )


def _new_bucket() -> Dict[str, Any]:
    return {
        "prompt_tokens": 0,
        "completion_tokens": 0,
        "total_tokens": 0,
        "requests": 0,
        "quota": 0,
        "cost_usd": 0.0,
    }


def aggregate_billing_overview(
    logs: Sequence[Dict[str, Any]],
    quota_per_unit: float,
    *,
    total_logs: Optional[int] = None,
    truncated: bool = False,
    recent_limit: int = 50,
) -> Dict[str, Any]:
    totals = _new_bucket()
    by_model: Dict[str, Dict[str, Any]] = {}
    by_token: Dict[str, Dict[str, Any]] = {}
    by_day: Dict[str, Dict[str, Any]] = {}

    normalized_logs: List[Dict[str, Any]] = []
    for log in logs:
        prompt = _int_value(log.get("prompt_tokens"))
        completion = _int_value(log.get("completion_tokens"))
        quota = _int_value(log.get("quota"))
        total_tokens = prompt + completion
        cost_usd = _quota_to_usd(quota, quota_per_unit)

        created_at = _int_value(log.get("created_at"))
        when = (
            datetime.fromtimestamp(created_at, tz=timezone.utc)
            if created_at > 0
            else None
        )
        day = when.strftime("%Y-%m-%d") if when else "unknown"

        model_name = log.get("model_name") or "unknown"
        token_name = log.get("token_name") or "(未命名 Token)"
        username = log.get("username") or ""

        _add_bucket(totals, log, quota_per_unit)

        model_bucket = by_model.setdefault(
            model_name, {"model_name": model_name, **_new_bucket()}
        )
        _add_bucket(model_bucket, log, quota_per_unit)

        token_bucket = by_token.setdefault(
            token_name, {"token_name": token_name, **_new_bucket()}
        )
        _add_bucket(token_bucket, log, quota_per_unit)

        day_bucket = by_day.setdefault(day, {"date": day, **_new_bucket()})
        _add_bucket(day_bucket, log, quota_per_unit)

        normalized_logs.append(
            {
                "id": log.get("id"),
                "created_at": created_at,
                "time": when.isoformat() if when else None,
                "date": day,
                "username": username,
                "token_name": token_name,
                "model_name": model_name,
                "channel_name": log.get("channel_name") or "",
                "prompt_tokens": prompt,
                "completion_tokens": completion,
                "total_tokens": total_tokens,
                "quota": quota,
                "cost_usd": cost_usd,
                "use_time": _float_value(log.get("use_time")),
                "is_stream": bool(log.get("is_stream")),
                "request_id": log.get("request_id") or "",
                "upstream_request_id": log.get("upstream_request_id") or "",
                "content": log.get("content") or "",
            }
        )

    def _sort_buckets(
        values: Sequence[Dict[str, Any]], key_field: str
    ) -> List[Dict[str, Any]]:
        return sorted(
            values,
            key=lambda item: (
                item["quota"],
                item["total_tokens"],
                item.get(key_field, ""),
            ),
            reverse=True,
        )

    recent_logs = sorted(
        normalized_logs,
        key=lambda item: (item["created_at"], _int_value(item.get("id"))),
        reverse=True,
    )[:recent_limit]

    return {
        "totals": totals,
        "by_model": _sort_buckets(list(by_model.values()), "model_name"),
        "by_token": _sort_buckets(list(by_token.values()), "token_name"),
        "by_day": [by_day[day] for day in sorted(by_day)],
        "recent_logs": recent_logs,
        "total_logs": total_logs if total_logs is not None else len(logs),
        "loaded_logs": len(logs),
        "truncated": truncated,
        "quota_per_unit": quota_per_unit,
    }


async def fetch_billing_overview(
    client: NewAPIClient,
    *,
    days: int = 7,
    model_name: Optional[str] = None,
    token_name: Optional[str] = None,
    max_rows: int = DEFAULT_MAX_LOG_ROWS,
) -> Dict[str, Any]:
    status = await client.get_status()
    quota_per_unit = _float_value(
        status.get("quota_per_unit"), DEFAULT_QUOTA_PER_UNIT
    )
    now = int(time.time())
    start = now - max(1, days) * 24 * 60 * 60
    filters: Dict[str, Any] = {
        "start_timestamp": start,
        "end_timestamp": now,
    }
    if model_name:
        filters["model_name"] = model_name
    if token_name:
        filters["token_name"] = token_name

    logs, total, truncated = await client.fetch_consume_logs(
        filters, max_rows=max_rows
    )
    overview = aggregate_billing_overview(
        logs,
        quota_per_unit,
        total_logs=total,
        truncated=truncated,
    )
    overview.update(
        {
            "days": days,
            "start_timestamp": start,
            "end_timestamp": now,
            "currency": "USD",
            "new_api": {
                "version": status.get("version"),
                "system_name": status.get("system_name"),
                "quota_per_unit": quota_per_unit,
                "usd_exchange_rate": _float_value(
                    status.get("usd_exchange_rate"), 1.0
                ),
            },
        }
    )
    return overview
