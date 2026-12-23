"""Compatibility redirect for the old standalone billing URL.

The billing console now ships as a native page in the GPUStack UI (Usage >
Billing, hash route ``/#/usage/billing``), so there is no separate static
HTML asset to serve here.  Keep ``/billing`` as a redirect so bookmarks and
scripted links from earlier builds still land on the right screen.
"""

from fastapi import APIRouter
from fastapi.responses import RedirectResponse

router = APIRouter()

BILLING_UI_PATH = "/#/usage/billing"


@router.get("/billing", include_in_schema=False)
async def billing_page() -> RedirectResponse:
    return RedirectResponse(url=BILLING_UI_PATH, status_code=307)
