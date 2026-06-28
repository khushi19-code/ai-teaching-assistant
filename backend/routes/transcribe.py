"""``POST /api/transcribe`` — audio in, text out (Whisper)."""
from __future__ import annotations

from fastapi import APIRouter, File, UploadFile

from models.schemas import TranscriptionResponse
from services.transcription_service import transcribe_audio
from utils.errors import TranscriptionError

router = APIRouter(prefix="/api", tags=["transcribe"])


@router.post("/transcribe", response_model=TranscriptionResponse)
async def transcribe(audio: UploadFile = File(...)) -> TranscriptionResponse:
    """Transcribe an uploaded audio clip to text.

    The frontend records a short clip and uploads it as multipart form-data
    under the field name ``audio``.
    """
    if audio is None:
        raise TranscriptionError("No audio file was provided.")

    audio_bytes = await audio.read()
    filename = audio.filename or "audio.webm"
    text = transcribe_audio(audio_bytes, filename=filename)
    return TranscriptionResponse(text=text)
