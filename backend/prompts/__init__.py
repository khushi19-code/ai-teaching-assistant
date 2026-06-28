"""System prompts for intent detection, explanation and quiz generation."""
from .intent_prompt import INTENT_SYSTEM_PROMPT, build_intent_user_prompt
from .explanation_prompt import (
    EXPLANATION_SYSTEM_PROMPT,
    build_explanation_user_prompt,
)
from .quiz_prompt import QUIZ_SYSTEM_PROMPT, build_quiz_user_prompt

__all__ = [
    "INTENT_SYSTEM_PROMPT",
    "build_intent_user_prompt",
    "EXPLANATION_SYSTEM_PROMPT",
    "build_explanation_user_prompt",
    "QUIZ_SYSTEM_PROMPT",
    "build_quiz_user_prompt",
]
