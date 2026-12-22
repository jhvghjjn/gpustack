"""Built-in billing console page.

The page is shipped with the server and uses the same-origin GPUStack admin
session, so it needs no separate frontend build or static-file deployment.
"""

from pathlib import Path

from fastapi import APIRouter
from fastapi.responses import HTMLResponse

router = APIRouter()

_BILLING_HTML = Path(__file__).resolve().parents[1] / "assets" / "billing.html"


@router.get("/billing", response_class=HTMLResponse, include_in_schema=False)
async def billing_page() -> HTMLResponse:
    return HTMLResponse(
        _BILLING_HTML.read_text(encoding="utf-8"),
        headers={"Cache-Control": "no-cache"},
    )
