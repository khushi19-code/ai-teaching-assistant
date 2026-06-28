"""Intent detection: classify a teacher request as EXPLAIN / QUIZ / UNKNOWN."""
from __future__ import annotations

import logging
import re

from models.schemas import Intent
from prompts import INTENT_SYSTEM_PROMPT, build_intent_user_prompt
from services.chat_service import complete_json
from utils.errors import AppError

logger = logging.getLogger("ai_teaching_assistant")

# Lightweight keyword fallback so we can still route if the model call hiccups.
_QUIZ_HINTS = re.compile(
    r"\b(quiz|mcq|mcqs|question|questions|test|sawaal|sawal|prashn|exam)\b",
    re.IGNORECASE,
)
_EXPLAIN_HINTS = re.compile(
    r"\b(explain|explanation|what is|define|describe|samjha|samjhao|batao|bataye|tell me about|concept)\b",
    re.IGNORECASE,
)


class IntentResult:
    """Result of intent classification."""

    def __init__(self, intent: Intent, topic: str) -> None:
        self.intent = intent
        self.topic = topic

    def __repr__(self) -> str:  # pragma: no cover - debugging aid
        return f"IntentResult(intent={self.intent}, topic={self.topic!r})"


def _keyword_fallback(text: str) -> IntentResult:
    """Best-effort classification using keywords only."""
    if _QUIZ_HINTS.search(text):
        return IntentResult(Intent.QUIZ, "")
    if _EXPLAIN_HINTS.search(text):
        return IntentResult(Intent.EXPLAIN, "")
    return IntentResult(Intent.UNKNOWN, "")


def detect_intent(text: str) -> IntentResult:
    """Classify ``text`` into an :class:`Intent` and extract the topic.

    Falls back to keyword heuristics if the model returns something unusable,
    so the teacher's command is rarely lost.
    """
    try:
        data = complete_json(
            INTENT_SYSTEM_PROMPT,
            build_intent_user_prompt(text),
            temperature=0.0,
        )
    except AppError:
        # Surfacing keyword fallback keeps the classroom moving on transient errors.
        logger.warning("Intent model call failed; using keyword fallback.")
        return _keyword_fallback(text)

    raw_intent = str(data.get("intent", "")).strip().upper()
    topic = str(data.get("topic", "")).strip()

    try:
        intent = Intent(raw_intent)
    except ValueError:
        logger.info("Unrecognised intent %r; using keyword fallback.", raw_intent)
        fallback = _keyword_fallback(text)
        return IntentResult(fallback.intent, topic or fallback.topic)

    return IntentResult(intent, topic)
