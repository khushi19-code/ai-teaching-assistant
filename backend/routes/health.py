"""Health & readiness endpoints."""
from __future__ import annotations

from fastapi import APIRouter

from config import get_settings

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict:
    """Liveness probe plus whether the OpenAI key is configured.

    ``configured: false`` lets the frontend show a clear setup banner instead of
    failing on the first voice command.
    """
    settings = get_settings()
    tts_label = (
        f"edge-tts ({settings.edge_tts_voice})"
        if settings.uses_edge_tts
        else settings.openai_tts_model
    )
    return {
        "status": "ok",
        "configured": settings.has_openai_key,
        "provider": "custom" if settings.base_url_or_none else "openai",
        "models": {
            "chat": settings.openai_chat_model,
            "whisper": settings.openai_whisper_model,
            "tts": tts_label,
        },
    }
