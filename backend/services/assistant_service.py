"""Orchestrates the full assistant turn: detect intent then generate content."""
from __future__ import annotations

import logging

from models.schemas import AssistantResponse, Intent
from services.explanation_service import generate_explanation
from services.intent_service import detect_intent
from services.quiz_service import generate_quiz

logger = logging.getLogger("ai_teaching_assistant")

_UNKNOWN_MESSAGE = (
    "Main samajh nahi paaya. Try saying: \"Explain Photosynthesis to Class 8\" "
    "or \"Create a 5 question science quiz\"."
)


def handle_request(text: str) -> AssistantResponse:
    """Run one assistant turn for the given transcript.

    1. Detect intent (EXPLAIN / QUIZ / UNKNOWN).
    2. Generate the matching structured payload.
    3. Return a unified :class:`AssistantResponse`.
    """
    result = detect_intent(text)
    logger.info("Intent=%s topic=%r", result.intent.value, result.topic)

    if result.intent is Intent.EXPLAIN:
        explanation = generate_explanation(result.topic, text)
        return AssistantResponse(
            intent=Intent.EXPLAIN,
            transcript=text,
            explanation=explanation,
        )

    if result.intent is Intent.QUIZ:
        quiz = generate_quiz(result.topic, text)
        return AssistantResponse(
            intent=Intent.QUIZ,
            transcript=text,
            quiz=quiz,
        )

    return AssistantResponse(
        intent=Intent.UNKNOWN,
        transcript=text,
        message=_UNKNOWN_MESSAGE,
    )
