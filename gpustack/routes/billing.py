"""Admin BFF for the New API billing backend.

The API is mounted under ``/v2/billing`` and is platform-admin only.  It keeps
the New API admin credential server-side and exposes only the small subset of
data the built-in billing page renders: connection status, price list,
consume overview, tokens and channel summaries.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlmodel import select

from gpustack.api.auth import get_admin_user
from gpustack.api.exceptions import (
    BadRequestException,
    ConflictException,
    HTTPException,
    ServiceUnavailableException,
)
from gpustack.schemas.models import Model
from gpustack.server.deps import SessionDep
from gpustack.utils.new_api import (
    DEFAULT_QUOTA_PER_UNIT,
    NewAPIClient,
    NewAPIConfig,
    NewAPIError,
    fetch_billing_overview,
)

router = APIRouter(dependencies=[Depends(get_admin_user)])


def get_new_api_client() -> NewAPIClient:
    return NewAPIClient(NewAPIConfig.from_env())


def _raise_new_api_error(exc: NewAPIError) -> None:
    message = exc.message or "New API request failed"
    if not exc.status_code and "not configured" in message.lower():
        raise ServiceUnavailableException(message=message)
    if exc.status_code == 409:
        raise ConflictException(message=message)
    if exc.status_code in (400, 422):
        raise BadRequestException(message=message)
    raise HTTPException(
        status_code=502,
        reason="BadGateway",
        message=f"New API: {message}",
    )


def _quota_per_unit(status: Dict[str, Any]) -> float:
    try:
        value = float(status.get("quota_per_unit") or DEFAULT_QUOTA_PER_UNIT)
    except (TypeError, ValueError):
        value = DEFAULT_QUOTA_PER_UNIT
    return value if value > 0 else DEFAULT_QUOTA_PER_UNIT


def _cost_usd(quota: int, quota_per_unit: float) -> float:
    return round(quota / quota_per_unit, 6)


async def _list_billing_models(session: SessionDep) -> List[Dict[str, Any]]:
    result = await session.exec(
        select(Model).where(Model.deleted_at.is_(None)).order_by(Model.id)
    )
    models = result.all()
    output: List[Dict[str, Any]] = []
    for model in models:
        state = getattr(model, "state", None)
        output.append(
            {
                "id": model.id,
                "name": model.name,
                "state": getattr(state, "value", state),
                "ready_replicas": int(getattr(model, "ready_replicas", 0) or 0),
                "replicas": int(getattr(model, "replicas", 0) or 0),
                "backend": getattr(model, "backend", None),
            }
        )
    return output


def _merge_model_pricing(
    models: List[Dict[str, Any]], snapshot: Dict[str, Any]
) -> List[Dict[str, Any]]:
    entries = {
        entry.get("model_name"): entry for entry in snapshot.get("entries") or []
    }
    merged: List[Dict[str, Any]] = []
    for model in models:
        entry = entries.get(model["name"]) or {}
        configured = entry.get("configured") or {}
        effective = entry.get("effective") or {}
        priced = (
            configured.get("ModelPrice") is not None
            or configured.get("ModelRatio") is not None
        )
        merged.append(
            {
                **model,
                "pricing": {
                    "configured": configured,
                    "effective": effective,
                    "version": entry.get("version"),
                    "priced": priced,
                },
            }
        )
    return merged


def _sanitize_token(token: Dict[str, Any], quota_per_unit: float) -> Dict[str, Any]:
    used_quota = int(token.get("used_quota") or 0)
    remain_quota = int(token.get("remain_quota") or 0)
    unlimited = bool(token.get("unlimited_quota"))
    return {
        "id": token.get("id"),
        "name": token.get("name") or "",
        "status": token.get("status"),
        "group": token.get("group") or "",
        "unlimited_quota": unlimited,
        "remain_quota": remain_quota,
        "used_quota": used_quota,
        "remain_cost_usd": (
            None if unlimited else _cost_usd(remain_quota, quota_per_unit)
        ),
        "used_cost_usd": _cost_usd(used_quota, quota_per_unit),
        "expired_time": token.get("expired_time"),
        "model_limits_enabled": bool(token.get("model_limits_enabled")),
        "model_limits": token.get("model_limits") or "",
    }


def _sanitize_channel(channel: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": channel.get("id"),
        "name": channel.get("name") or "",
        "type": channel.get("type"),
        "status": channel.get("status"),
        "base_url": channel.get("base_url") or "",
        "models": channel.get("models") or "",
        "group": channel.get("group") or "",
        "priority": channel.get("priority"),
        "weight": channel.get("weight"),
        "used_quota": int(channel.get("used_quota") or 0),
        "balance": channel.get("balance"),
    }


@router.get("/status")
async def get_billing_status(
    client: NewAPIClient = Depends(get_new_api_client),
) -> Dict[str, Any]:
    configured = client.config.configured
    base_url = client.config.base_url
    if not configured:
        return {
            "configured": False,
            "connected": False,
            "base_url": base_url,
            "error": (
                "New API integration is not configured. Set GPUSTACK_NEW_API_URL "
                "and GPUSTACK_NEW_API_ADMIN_TOKEN (or admin username/password)."
            ),
        }
    try:
        status = await client.get_status()
    except NewAPIError as exc:
        return {
            "configured": True,
            "connected": False,
            "base_url": base_url,
            "error": exc.message,
        }
    return {
        "configured": True,
        "connected": True,
        "base_url": base_url,
        "version": status.get("version"),
        "system_name": status.get("system_name"),
        "quota_per_unit": _quota_per_unit(status),
        "usd_exchange_rate": status.get("usd_exchange_rate"),
        "quota_display_type": status.get("quota_display_type"),
    }


@router.get("/overview")
async def get_billing_overview(
    days: int = Query(default=7, ge=1, le=90),
    model_name: Optional[str] = Query(default=None),
    token_name: Optional[str] = Query(default=None),
    client: NewAPIClient = Depends(get_new_api_client),
) -> Dict[str, Any]:
    try:
        return await fetch_billing_overview(
            client,
            days=days,
            model_name=model_name,
            token_name=token_name,
        )
    except NewAPIError as exc:
        _raise_new_api_error(exc)
        raise  # pragma: no cover - _raise_new_api_error always raises


@router.get("/models")
async def get_billing_models(
    session: SessionDep,
    client: NewAPIClient = Depends(get_new_api_client),
) -> Dict[str, Any]:
    models = await _list_billing_models(session)
    names = [model["name"] for model in models]
    try:
        snapshot = await client.get_model_pricing(names)
    except NewAPIError as exc:
        _raise_new_api_error(exc)
        raise  # pragma: no cover
    return {
        "models": _merge_model_pricing(models, snapshot),
        "empty_version": snapshot.get("empty_version"),
    }


class ModelPricingUpdate(BaseModel):
    model_ratio: float = Field(ge=0)
    completion_ratio: float = Field(ge=0)
    cache_ratio: float = Field(default=1.0, ge=0)
    expected_version: Optional[str] = None


@router.put("/models/{model_name}/pricing")
async def update_billing_model_pricing(
    model_name: str,
    body: ModelPricingUpdate,
    client: NewAPIClient = Depends(get_new_api_client),
) -> Dict[str, Any]:
    try:
        entry = await client.update_model_pricing(
            model_name,
            {
                "ModelRatio": body.model_ratio,
                "CompletionRatio": body.completion_ratio,
                "CacheRatio": body.cache_ratio,
                # The billing page edits ratio pricing.  New API's model-level
                # PATCH replaces the whole pricing draft, so pin the mode
                # explicitly instead of silently keeping a stale tiered
                # expression from a previous configuration.
                "billing_setting.billing_mode": "ratio",
            },
            expected_version=body.expected_version,
        )
    except NewAPIError as exc:
        _raise_new_api_error(exc)
        raise  # pragma: no cover
    return {"success": True, "model_name": model_name, "pricing": entry}


@router.get("/tokens")
async def list_billing_tokens(
    client: NewAPIClient = Depends(get_new_api_client),
) -> Dict[str, Any]:
    try:
        status = await client.get_status()
        items, total = await client.list_tokens(page_size=100)
    except NewAPIError as exc:
        _raise_new_api_error(exc)
        raise  # pragma: no cover
    quota_per_unit = _quota_per_unit(status)
    return {
        "tokens": [_sanitize_token(item, quota_per_unit) for item in items],
        "total": total,
        "quota_per_unit": quota_per_unit,
    }


class TokenCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    remain_quota: int = Field(default=5_000_000, ge=0)
    unlimited_quota: bool = False
    model_limits: List[str] = Field(default_factory=list)
    group: str = "default"


@router.post("/tokens")
async def create_billing_token(
    body: TokenCreateRequest,
    client: NewAPIClient = Depends(get_new_api_client),
) -> Dict[str, Any]:
    payload = {
        "name": body.name,
        "status": 1,
        "expired_time": -1,
        "remain_quota": body.remain_quota,
        "unlimited_quota": body.unlimited_quota,
        "model_limits_enabled": bool(body.model_limits),
        "model_limits": ",".join(body.model_limits),
        "group": body.group,
        "allow_ips": "",
    }
    try:
        token, key = await client.create_token(payload)
        status = await client.get_status()
    except NewAPIError as exc:
        _raise_new_api_error(exc)
        raise  # pragma: no cover
    quota_per_unit = _quota_per_unit(status)
    return {
        "token": _sanitize_token(token, quota_per_unit),
        "key": key,
    }


@router.delete("/tokens/{token_id}")
async def delete_billing_token(
    token_id: int,
    client: NewAPIClient = Depends(get_new_api_client),
) -> Dict[str, Any]:
    try:
        await client.delete_token(token_id)
    except NewAPIError as exc:
        _raise_new_api_error(exc)
        raise  # pragma: no cover
    return {"success": True}


@router.get("/channels")
async def list_billing_channels(
    client: NewAPIClient = Depends(get_new_api_client),
) -> Dict[str, Any]:
    try:
        items, total = await client.list_channels(page_size=100)
    except NewAPIError as exc:
        _raise_new_api_error(exc)
        raise  # pragma: no cover
    return {
        "channels": [_sanitize_channel(item) for item in items],
        "total": total,
    }
