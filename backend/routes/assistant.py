"""``POST /api/assistant`` — text in, structured explanation/quiz out."""
from __future__ import annotations

from fastapi import APIRouter

from models.schemas import AssistantRequest, AssistantResponse
from services.assistant_service import handle_request

router = APIRouter(prefix="/api", tags=["assistant"])


@router.post("/assistant", response_model=AssistantResponse)
def assistant(payload: AssistantRequest) -> AssistantResponse:
    """Detect intent and return the matching structured response.

    - EXPLAIN -> ``explanation`` populated
    - QUIZ    -> ``quiz`` populated
    - UNKNOWN -> ``message`` populated with guidance
    """
    return handle_request(payload.text)
