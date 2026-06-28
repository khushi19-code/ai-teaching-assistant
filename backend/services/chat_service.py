"""Shared helper for JSON-returning chat completions (GPT-4.1)."""
from __future__ import annotations

import logging
from typing import Any

from config import get_settings
from services.openai_client import get_client, translate_openai_error
from utils.errors import AppError, GenerationError
from utils.json_parsing import parse_json_object

logger = logging.getLogger("ai_teaching_assistant")


def complete_json(
    system_prompt: str,
    user_prompt: str,
    *,
    temperature: float = 0.5,
) -> dict[str, Any]:
    """Run a chat completion that must return a JSON object.

    Uses ``response_format={"type": "json_object"}`` to strongly bias the model
    toward valid JSON, then defensively parses the result.
    """
    settings = get_settings()
    client = get_client()

    try:
        completion = client.chat.completions.create(
            model=settings.openai_chat_model,
            temperature=temperature,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        )
    except AppError:
        raise
    except Exception as exc:  # noqa: BLE001 - translated below
        translated = translate_openai_error(exc)
        if isinstance(translated, AppError):
            raise translated from exc
        logger.exception("Chat completion failed")
        raise GenerationError() from exc

    content = completion.choices[0].message.content if completion.choices else ""
    return parse_json_object(content or "")
