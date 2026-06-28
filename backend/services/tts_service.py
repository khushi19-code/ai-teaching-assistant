"""Text-to-speech with two interchangeable providers.

* ``edge``   — Microsoft Edge neural TTS via the free ``edge-tts`` package
               (no API key, no account, outputs MP3, has Indian/Hindi voices).
* ``openai`` — OpenAI-compatible ``/audio/speech`` (needs a paid OpenAI key).

The provider is chosen by the ``TTS_PROVIDER`` env var (default ``edge``), so the
app speaks out of the box for free.
"""
from __future__ import annotations

import asyncio
import logging

from config import get_settings
from services.openai_client import get_client, translate_openai_error
from utils.errors import AppError, TextToSpeechError

logger = logging.getLogger("ai_teaching_assistant")

# Keep synthesis snappy; very long text is truncated to a sensible board length.
MAX_TTS_CHARS = 4000


def synthesize_speech(text: str, voice: str | None = None) -> bytes:
    """Convert text to spoken MP3 audio using the configured provider.

    Args:
        text: The text to speak.
        voice: Optional voice override. Interpreted per the active provider.

    Returns:
        MP3 audio bytes.
    """
    cleaned = (text or "").strip()
    if not cleaned:
        raise TextToSpeechError("There was no text to speak.")
    if len(cleaned) > MAX_TTS_CHARS:
        cleaned = cleaned[:MAX_TTS_CHARS]

    settings = get_settings()
    if settings.uses_edge_tts:
        return _synthesize_edge(cleaned, voice)
    return _synthesize_openai(cleaned, voice)


# --------------------------------------------------------------------------- #
#  Free provider: edge-tts
# --------------------------------------------------------------------------- #
async def _edge_stream(text: str, voice: str) -> bytes:
    """Stream MP3 audio chunks from Edge's online TTS service."""
    import edge_tts  # imported lazily so the dependency is only needed for edge

    communicate = edge_tts.Communicate(text, voice)
    audio = bytearray()
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
    return bytes(audio)


def _synthesize_edge(text: str, voice: str | None) -> bytes:
    settings = get_settings()
    # Only honour a voice override if it looks like an Edge voice name.
    selected = voice if voice and "Neural" in voice else settings.edge_tts_voice
    try:
        # The /tts route runs in a threadpool (no running loop), so asyncio.run
        # is safe here and gives us a clean per-request event loop.
        audio = asyncio.run(_edge_stream(text, selected))
    except Exception as exc:  # noqa: BLE001 - any failure -> friendly TTS error
        logger.exception("edge-tts synthesis failed")
        raise TextToSpeechError() from exc

    if not audio:
        raise TextToSpeechError("No audio was produced. Please try again.")
    return audio


# --------------------------------------------------------------------------- #
#  Paid provider: OpenAI-compatible /audio/speech
# --------------------------------------------------------------------------- #
def _synthesize_openai(text: str, voice: str | None) -> bytes:
    settings = get_settings()
    client = get_client()
    selected_voice = (voice or settings.openai_tts_voice).strip() or "alloy"

    try:
        response = client.audio.speech.create(
            model=settings.openai_tts_model,
            voice=selected_voice,
            input=text,
            response_format="mp3",
        )
        return response.read()
    except AppError:
        raise
    except Exception as exc:  # noqa: BLE001 - translated below
        translated = translate_openai_error(exc)
        if isinstance(translated, AppError):
            raise translated from exc
        logger.exception("OpenAI TTS failed")
        raise TextToSpeechError() from exc
