"""Domain-specific exceptions and a single FastAPI exception handler.

Every error surfaced to the client uses the same JSON envelope so the frontend
can render a friendly message without guessing the shape:

    {"error": {"code": "...", "message": "..."}}
"""
from __future__ import annotations

import logging

from fastapi import Request, status
from fastapi.responses import JSONResponse

logger = logging.getLogger("ai_teaching_assistant")


class AppError(Exception):
    """Base class for expected, user-facing application errors."""

    code: str = "app_error"
    status_code: int = status.HTTP_400_BAD_REQUEST
    message: str = "Something went wrong."

    def __init__(self, message: str | None = None, *, code: str | None = None,
                 status_code: int | None = None) -> None:
        self.message = message or self.message
        self.code = code or self.code
        self.status_code = status_code or self.status_code
        super().__init__(self.message)


class ConfigurationError(AppError):
    """Raised when the server is missing required configuration (e.g. API key)."""

    code = "configuration_error"
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    message = "The assistant is not configured. Please add an OpenAI API key."


class TranscriptionError(AppError):
    """Raised when speech-to-text fails."""

    code = "transcription_error"
    status_code = status.HTTP_502_BAD_GATEWAY
    message = "Sorry, I couldn't understand the audio. Please try again."


class GenerationError(AppError):
    """Raised when the model fails to produce a usable response."""

    code = "generation_error"
    status_code = status.HTTP_502_BAD_GATEWAY
    message = "I had trouble generating a response. Please try again."


class InvalidModelOutputError(AppError):
    """Raised when the model returns content we cannot parse into JSON."""

    code = "invalid_model_output"
    status_code = status.HTTP_502_BAD_GATEWAY
    message = "The AI returned an unexpected response. Please try again."


class TextToSpeechError(AppError):
    """Raised when text-to-speech synthesis fails."""

    code = "tts_error"
    status_code = status.HTTP_502_BAD_GATEWAY
    message = "I couldn't generate the audio. You can still read the text."


class UpstreamTimeoutError(AppError):
    """Raised when an OpenAI request exceeds the configured timeout."""

    code = "upstream_timeout"
    status_code = status.HTTP_504_GATEWAY_TIMEOUT
    message = "The request took too long. Please try again."


def build_error_payload(code: str, message: str) -> dict:
    """Return the standard error envelope."""
    return {"error": {"code": code, "message": message}}


async def app_error_handler(_: Request, exc: AppError) -> JSONResponse:
    """Convert an :class:`AppError` into the standard JSON envelope."""
    logger.warning("AppError [%s]: %s", exc.code, exc.message)
    return JSONResponse(
        status_code=exc.status_code,
        content=build_error_payload(exc.code, exc.message),
    )


async def unhandled_error_handler(_: Request, exc: Exception) -> JSONResponse:
    """Catch-all handler so the client never receives an unstructured 500."""
    logger.exception("Unhandled error: %s", exc)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=build_error_payload(
            "internal_error",
            "An unexpected error occurred. Please try again.",
        ),
    )
