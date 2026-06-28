"""Speech-to-text using OpenAI Whisper."""
from __future__ import annotations

import io
import logging

from config import get_settings
from services.openai_client import get_client, translate_openai_error
from utils.errors import AppError, TranscriptionError

logger = logging.getLogger("ai_teaching_assistant")

# Generous cap so a short voice command never produces a huge upload.
MAX_AUDIO_BYTES = 25 * 1024 * 1024  # 25 MB (OpenAI's documented limit)


def transcribe_audio(audio_bytes: bytes, filename: str = "audio.webm") -> str:
    """Transcribe spoken audio into text.

    Args:
        audio_bytes: Raw audio file contents (webm/ogg/mp3/wav/m4a).
        filename: Original filename — Whisper uses the extension to detect format.

    Returns:
        The transcribed text (possibly empty if silence was recorded).
    """
    if not audio_bytes:
        raise TranscriptionError("No audio was received. Please record again.")
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise TranscriptionError("The recording is too long. Please keep it under a minute.")

    settings = get_settings()
    client = get_client()

    # Whisper expects a file-like object with a name attribute.
    buffer = io.BytesIO(audio_bytes)
    buffer.name = filename

    try:
        result = client.audio.transcriptions.create(
            model=settings.openai_whisper_model,
            file=buffer,
            response_format="text",
            # Hint the model toward Indian classroom Hinglish.
            prompt="Classroom voice command in Hindi, English or Hinglish.",
        )
    except AppError:
        raise
    except Exception as exc:  # noqa: BLE001 - translated below
        translated = translate_openai_error(exc)
        if isinstance(translated, AppError):
            raise translated from exc
        logger.exception("Transcription failed")
        raise TranscriptionError() from exc

    # response_format="text" returns a plain string.
    text = result if isinstance(result, str) else getattr(result, "text", "")
    return text.strip()
