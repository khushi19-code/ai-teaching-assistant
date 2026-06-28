"""Generate a structured multiple-choice quiz."""
from __future__ import annotations

import logging
import re

from models.schemas import QuizPayload
from prompts import QUIZ_SYSTEM_PROMPT, build_quiz_user_prompt
from services.chat_service import complete_json
from utils.errors import InvalidModelOutputError

logger = logging.getLogger("ai_teaching_assistant")

DEFAULT_NUM_QUESTIONS = 5
MIN_QUESTIONS = 1
MAX_QUESTIONS = 10

_NUMBER_WORDS = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
    "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
}


def extract_question_count(text: str) -> int:
    """Pull the requested number of questions from the teacher's phrasing.

    Understands digits ("5 question quiz") and words ("five questions").
    Defaults to :data:`DEFAULT_NUM_QUESTIONS` and clamps to a safe range.
    """
    lowered = text.lower()

    digit_match = re.search(r"\b(\d{1,2})\b", lowered)
    if digit_match:
        count = int(digit_match.group(1))
        return max(MIN_QUESTIONS, min(MAX_QUESTIONS, count))

    for word, value in _NUMBER_WORDS.items():
        if re.search(rf"\b{word}\b", lowered):
            return value

    return DEFAULT_NUM_QUESTIONS


def _sanitise_quiz(data: dict, requested: int) -> dict:
    """Clean common model quirks before validation."""
    questions = data.get("questions")
    if not isinstance(questions, list):
        return data

    cleaned: list[dict] = []
    for item in questions:
        if not isinstance(item, dict):
            continue
        options = item.get("options")
        if not isinstance(options, list):
            continue
        options = [str(opt).strip() for opt in options if str(opt).strip()]
        answer = str(item.get("answer", "")).strip()

        # If the answer doesn't exactly match an option, try a loose match,
        # else fall back to the first option so the quiz stays usable.
        if answer not in options:
            match = next((opt for opt in options if opt.lower() == answer.lower()), None)
            answer = match if match else (options[0] if options else answer)

        cleaned.append({
            "question": str(item.get("question", "")).strip(),
            "options": options,
            "answer": answer,
            "explanation": str(item.get("explanation", "")).strip(),
        })

    # Honour the requested count when the model over/under-shoots only slightly.
    if cleaned and len(cleaned) > requested:
        cleaned = cleaned[:requested]

    data["questions"] = cleaned
    return data


def generate_quiz(topic: str, original_request: str, num_questions: int | None = None) -> QuizPayload:
    """Generate and validate a :class:`QuizPayload`."""
    requested = num_questions or extract_question_count(original_request)

    data = complete_json(
        QUIZ_SYSTEM_PROMPT,
        build_quiz_user_prompt(topic, original_request, requested),
        temperature=0.7,
    )

    data.setdefault("title", f"{topic or 'Class'} Quiz")
    data = _sanitise_quiz(data, requested)

    try:
        return QuizPayload.model_validate(data)
    except Exception as exc:  # noqa: BLE001 - validation failure -> friendly error
        logger.warning("Quiz validation failed: %s", exc)
        raise InvalidModelOutputError() from exc
