"""Singleton OpenAI client plus shared helpers used by every service.

Centralising client creation means:
  * the API key is validated in one place,
  * timeouts and error translation are consistent, and
  * tests can swap the client by patching :func:`get_client`.
"""
from __future__ import annotations

import logging
from functools import lru_cache

import openai
from openai import OpenAI

from config import get_settings
from utils.errors import (
    ConfigurationError,
    GenerationError,
    UpstreamTimeoutError,
)

logger = logging.getLogger("ai_teaching_assistant")


@lru_cache
def get_client() -> OpenAI:
    """Return a cached, configured OpenAI client.

    Raises :class:`ConfigurationError` if no API key is present so the failure
    is reported as a clean 503 rather than an opaque crash.
    """
    settings = get_settings()
    if not settings.has_openai_key:
        raise ConfigurationError()
    return OpenAI(
        api_key=settings.openai_api_key,
        base_url=settings.base_url_or_none,
        timeout=settings.openai_timeout_seconds,
    )


def translate_openai_error(exc: Exception) -> Exception:
    """Map raw OpenAI/SDK exceptions onto our friendly :class:`AppError` types."""
    if isinstance(exc, openai.APITimeoutError):
        return UpstreamTimeoutError()
    if isinstance(exc, openai.AuthenticationError):
        return ConfigurationError("The OpenAI API key is invalid or expired.")
    if isinstance(exc, openai.RateLimitError):
        return GenerationError("The assistant is busy right now. Please try again in a moment.")
    if isinstance(exc, openai.APIError):
        logger.error("OpenAI APIError: %s", exc)
        return GenerationError()
    return exc
