"""Generate a structured, age-appropriate explanation."""
from __future__ import annotations

import logging

from models.schemas import ExplanationPayload
from prompts import EXPLANATION_SYSTEM_PROMPT, build_explanation_user_prompt
from services.chat_service import complete_json
from utils.errors import InvalidModelOutputError

logger = logging.getLogger("ai_teaching_assistant")

# Recognised visual types; anything else is normalised to a generic flow.
_KNOWN_VISUALS = {
    "photosynthesis",
    "water_cycle",
    "food_chain",
    "electric_circuit",
    "planet_system",
    "flow",
    "cycle",
    "comparison",
}


def _normalise_visual(payload: dict) -> dict:
    """Ensure the visual is renderable: valid type + a non-empty ``steps`` list."""
    visual_type = str(payload.get("visual_type", "flow")).strip().lower()
    visual_data = payload.get("visual_data") or {}
    if not isinstance(visual_data, dict):
        visual_data = {}

    if visual_type not in _KNOWN_VISUALS:
        visual_type = "flow"

    steps = visual_data.get("steps")
    if not isinstance(steps, list) or not steps:
        # Derive steps from key_points so the board always shows something.
        key_points = payload.get("key_points")
        steps = key_points if isinstance(key_points, list) and key_points else [payload.get("title", "Concept")]
    visual_data["steps"] = [str(step).strip() for step in steps if str(step).strip()]

    payload["visual_type"] = visual_type
    payload["visual_data"] = visual_data
    return payload


def generate_explanation(topic: str, original_request: str) -> ExplanationPayload:
    """Generate and validate an :class:`ExplanationPayload` for the topic."""
    data = complete_json(
        EXPLANATION_SYSTEM_PROMPT,
        build_explanation_user_prompt(topic, original_request),
        temperature=0.6,
    )

    data = _normalise_visual(data)

    # Defensive defaults before validation.
    data.setdefault("title", topic or "Explanation")
    data.setdefault("key_points", [])

    try:
        return ExplanationPayload.model_validate(data)
    except Exception as exc:  # noqa: BLE001 - validation failure -> friendly error
        logger.warning("Explanation validation failed: %s", exc)
        raise InvalidModelOutputError() from exc
