"""Robust JSON extraction for model output.

Even when asked for "JSON only", language models occasionally wrap their answer
in markdown fences or add stray prose. These helpers recover the JSON object so
a single formatting slip never breaks a teacher's lesson.
"""
from __future__ import annotations

import json
import re
from typing import Any

from .errors import InvalidModelOutputError

# Matches a ```json ... ``` or ``` ... ``` fenced block.
_FENCE_RE = re.compile(r"```(?:json)?\s*(.*?)\s*```", re.DOTALL | re.IGNORECASE)


def _strip_code_fences(text: str) -> str:
    match = _FENCE_RE.search(text)
    return match.group(1) if match else text


def _extract_first_object(text: str) -> str | None:
    """Return the substring spanning the first balanced ``{...}`` block."""
    start = text.find("{")
    if start == -1:
        return None
    depth = 0
    in_string = False
    escaped = False
    for index in range(start, len(text)):
        char = text[index]
        if in_string:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == '"':
                in_string = False
            continue
        if char == '"':
            in_string = True
        elif char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                return text[start : index + 1]
    return None


def parse_json_object(raw: str) -> dict[str, Any]:
    """Parse model output into a dict, tolerating fences and surrounding prose.

    Raises :class:`InvalidModelOutputError` when no valid JSON object is found.
    """
    if not raw or not raw.strip():
        raise InvalidModelOutputError("The AI returned an empty response.")

    candidate = _strip_code_fences(raw).strip()

    # Fast path: the whole string is valid JSON.
    try:
        parsed = json.loads(candidate)
        if isinstance(parsed, dict):
            return parsed
    except json.JSONDecodeError:
        pass

    # Fallback: pull out the first balanced object and try again.
    extracted = _extract_first_object(candidate)
    if extracted is not None:
        try:
            parsed = json.loads(extracted)
            if isinstance(parsed, dict):
                return parsed
        except json.JSONDecodeError:
            pass

    raise InvalidModelOutputError()
