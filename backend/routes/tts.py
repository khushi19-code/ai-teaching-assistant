"""``POST /tts`` — text in, spoken MP3 audio out (OpenAI TTS)."""
from __future__ import annotations

from fastapi import APIRouter, Response

from models.schemas import TTSRequest
from services.tts_service import synthesize_speech

router = APIRouter(tags=["tts"])


@router.post(
    "/tts",
    responses={200: {"content": {"audio/mpeg": {}}}},
    response_class=Response,
)
def tts(payload: TTSRequest) -> Response:
    """Synthesize speech for the given text and return MP3 audio bytes."""
    audio_bytes = synthesize_speech(payload.text, voice=payload.voice)
    return Response(
        content=audio_bytes,
        media_type="audio/mpeg",
        headers={"Cache-Control": "no-store"},
    )
