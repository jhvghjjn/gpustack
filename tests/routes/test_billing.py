from types import SimpleNamespace

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from gpustack.api.auth import get_admin_user
from gpustack.routes import billing, billing_ui
from gpustack.server.db import get_session
from gpustack.utils.new_api import NewAPIConfig


class FakeNewAPIClient:
    def __init__(self, config=None):
        self.config = config or NewAPIConfig(
            base_url="http://new-api.test", admin_token="admin-token"
        )
        self.updated = []
        self.deleted_tokens = []
        self.last_filters = None

    async def get_status(self):
        return {
            "version": "v1.0.0-rc.53",
            "system_name": "New API",
            "quota_per_unit": 500000,
            "usd_exchange_rate": 7.3,
        }

    async def get_model_pricing(self, model_names=None):
        entries = [
            {
                "model_name": "mx-qwen3-4b",
                "version": "price-v1",
                "configured": {
                    "ModelRatio": 0.5,
                    "CompletionRatio": 2.0,
                    "CacheRatio": 1.0,
                },
                "effective": {
                    "ModelRatio": 0.5,
                    "CompletionRatio": 2.0,
                    "CacheRatio": 1.0,
                },
            }
        ]
        if model_names is not None:
            names = set(model_names)
            entries = [entry for entry in entries if entry["model_name"] in names]
        return {"entries": entries, "empty_version": "empty-v"}

    async def update_model_pricing(
        self, model_name, pricing, *, expected_version=None
    ):
        self.updated.append((model_name, pricing, expected_version))
        return {
            "model_name": model_name,
            "version": "price-v2",
            "configured": pricing,
            "effective": pricing,
        }

    async def list_tokens(self, *, page_size=100):
        return [
            {
                "id": 2,
                "name": "mx-qwen3-4b-demo",
                "status": 1,
                "group": "default",
                "remain_quota": 4_999_985,
                "used_quota": 15,
                "unlimited_quota": False,
                "model_limits_enabled": True,
                "model_limits": "mx-qwen3-4b",
                "expired_time": -1,
                "key": "must-not-leak",
            }
        ], 1

    async def create_token(self, payload):
        return (
            {
                "id": 3,
                "name": payload["name"],
                "status": 1,
                "group": payload["group"],
                "remain_quota": payload["remain_quota"],
                "used_quota": 0,
                "unlimited_quota": False,
                "model_limits_enabled": True,
                "model_limits": payload["model_limits"],
                "expired_time": -1,
            },
            "sk-created-key",
        )

    async def delete_token(self, token_id):
        self.deleted_tokens.append(token_id)

    async def list_channels(self, *, page_size=100):
        return [
            {
                "id": 2,
                "name": "GPUStack MX Qwen3-4B",
                "type": 1,
                "status": 1,
                "base_url": "http://127.0.0.1",
                "models": "mx-qwen3-4b",
                "group": "default",
                "priority": 0,
                "weight": 0,
                "used_quota": 15,
                "balance": 0,
                "key": "must-not-leak",
            }
        ], 1

    async def fetch_consume_logs(self, filters, *, max_rows=5000, page_size=100):
        self.last_filters = filters
        return [
            {
                "id": 1,
                "created_at": 1_700_000_000,
                "model_name": "mx-qwen3-4b",
                "token_name": "mx-qwen3-4b-demo",
                "username": "root",
                "prompt_tokens": 13,
                "completion_tokens": 8,
                "quota": 15,
                "use_time": 179,
                "is_stream": False,
                "request_id": "req-1",
            }
        ], 1, False


@pytest.fixture
def fake_client():
    return FakeNewAPIClient()


@pytest.fixture
def app(fake_client, monkeypatch):
    async def fake_list_models(session):
        return [
            {
                "id": 1,
                "name": "mx-qwen3-4b",
                "state": "running",
                "ready_replicas": 1,
                "replicas": 1,
                "backend": "vLLM",
            },
            {
                "id": 9,
                "name": "mx-pd-cross",
                "state": "running",
                "ready_replicas": 3,
                "replicas": 1,
                "backend": "vLLM",
            },
        ]

    monkeypatch.setattr(billing, "_list_billing_models", fake_list_models)
    app = FastAPI()
    app.include_router(billing.router, prefix="/v2/billing")
    app.include_router(billing_ui.router)
    app.dependency_overrides[get_admin_user] = lambda: SimpleNamespace(is_admin=True)
    app.dependency_overrides[get_session] = lambda: object()
    app.dependency_overrides[billing.get_new_api_client] = lambda: fake_client
    return app


def test_billing_status_and_legacy_page_redirect(app):
    with TestClient(app) as client:
        status = client.get("/v2/billing/status")
        assert status.status_code == 200
        assert status.json()["connected"] is True
        assert status.json()["version"] == "v1.0.0-rc.53"

        page = client.get("/billing", follow_redirects=False)
        assert page.status_code == 307
        assert page.headers["location"] == "/#/usage/billing"


def test_billing_status_reports_not_configured():
    fake = FakeNewAPIClient(NewAPIConfig(base_url=""))
    app = FastAPI()
    app.include_router(billing.router, prefix="/v2/billing")
    app.dependency_overrides[get_admin_user] = lambda: SimpleNamespace(is_admin=True)
    app.dependency_overrides[billing.get_new_api_client] = lambda: fake
    with TestClient(app) as client:
        response = client.get("/v2/billing/status")
    assert response.status_code == 200
    assert response.json()["configured"] is False
    assert response.json()["connected"] is False


def test_billing_overview_returns_aggregated_usage(app, fake_client):
    with TestClient(app) as client:
        response = client.get(
            "/v2/billing/overview",
            params={"days": 7, "model_name": "mx-qwen3-4b"},
        )
    assert response.status_code == 200
    data = response.json()
    assert data["totals"]["requests"] == 1
    assert data["totals"]["prompt_tokens"] == 13
    assert data["totals"]["completion_tokens"] == 8
    assert data["totals"]["cost_usd"] == 0.00003
    assert data["by_model"][0]["model_name"] == "mx-qwen3-4b"
    assert data["recent_logs"][0]["request_id"] == "req-1"
    assert fake_client.last_filters["model_name"] == "mx-qwen3-4b"


def test_billing_models_merges_gpustack_models_with_pricing(app):
    with TestClient(app) as client:
        response = client.get("/v2/billing/models")
    assert response.status_code == 200
    models = {item["name"]: item for item in response.json()["models"]}
    assert models["mx-qwen3-4b"]["pricing"]["priced"] is True
    assert models["mx-qwen3-4b"]["pricing"]["configured"]["ModelRatio"] == 0.5
    assert models["mx-pd-cross"]["pricing"]["priced"] is False
    assert response.json()["empty_version"] == "empty-v"


def test_update_model_pricing_maps_fields(app, fake_client):
    with TestClient(app) as client:
        response = client.put(
            "/v2/billing/models/mx-qwen3-4b/pricing",
            json={
                "model_ratio": 0.75,
                "completion_ratio": 3,
                "cache_ratio": 0.5,
                "expected_version": "price-v1",
            },
        )
    assert response.status_code == 200
    assert response.json()["success"] is True
    model_name, pricing, expected_version = fake_client.updated[0]
    assert model_name == "mx-qwen3-4b"
    assert pricing == {
        "ModelRatio": 0.75,
        "CompletionRatio": 3.0,
        "CacheRatio": 0.5,
        "billing_setting.billing_mode": "ratio",
    }
    assert expected_version == "price-v1"


def test_billing_tokens_hide_secret_and_support_create_delete(app, fake_client):
    with TestClient(app) as client:
        tokens = client.get("/v2/billing/tokens")
        assert tokens.status_code == 200
        token = tokens.json()["tokens"][0]
        assert token["used_quota"] == 15
        assert token["used_cost_usd"] == 0.00003
        assert "key" not in token
        assert "must-not-leak" not in tokens.text

        created = client.post(
            "/v2/billing/tokens",
            json={
                "name": "new-token",
                "remain_quota": 1000000,
                "model_limits": ["mx-qwen3-4b"],
            },
        )
        assert created.status_code == 200
        assert created.json()["key"] == "sk-created-key"
        assert created.json()["token"]["name"] == "new-token"

        deleted = client.delete("/v2/billing/tokens/7")
        assert deleted.status_code == 200
        assert fake_client.deleted_tokens == [7]


def test_billing_channels_hide_secret(app):
    with TestClient(app) as client:
        response = client.get("/v2/billing/channels")
    assert response.status_code == 200
    assert response.json()["channels"][0]["name"] == "GPUStack MX Qwen3-4B"
    assert "must-not-leak" not in response.text
    assert "key" not in response.json()["channels"][0]
