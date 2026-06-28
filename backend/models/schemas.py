"""Typed request/response schemas for the assistant API.

These models are the single source of truth for the JSON contract between the
FastAPI backend and the React frontend. The frontend mirrors them in
``frontend/src/types``.
"""
from __future__ import annotations

from enum import Enum
from typing import Any, Literal, Optional

from pydantic import BaseModel, Field, field_validator


class Intent(str, Enum):
    """The three intents the assistant can act on."""

    EXPLAIN = "EXPLAIN"
    QUIZ = "QUIZ"
    UNKNOWN = "UNKNOWN"


# --------------------------------------------------------------------------- #
#  Transcription
# --------------------------------------------------------------------------- #
class TranscriptionResponse(BaseModel):
    """Output of ``POST /api/transcribe``."""

    text: str = Field(..., description="The transcribed text from the audio.")


# --------------------------------------------------------------------------- #
#  Assistant request
# --------------------------------------------------------------------------- #
class AssistantRequest(BaseModel):
    """Input of ``POST /api/assistant``."""

    text: str = Field(..., min_length=1, description="The teacher's spoken/typed request.")

    @field_validator("text")
    @classmethod
    def _not_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("text must not be blank")
        return cleaned


# --------------------------------------------------------------------------- #
#  Explanation payload
# --------------------------------------------------------------------------- #
# Visual types the frontend can render. The model is asked to pick one of these;
# unknown values gracefully fall back to a generic flow diagram on the client.
VisualType = Literal[
    "photosynthesis",
    "water_cycle",
    "food_chain",
    "electric_circuit",
    "planet_system",
    "flow",
    "cycle",
    "comparison",
]


class ExplanationPayload(BaseModel):
    """Structured explanation returned by GPT."""

    title: str = Field(..., description="Short, friendly title for the concept.")
    spoken_explanation: str = Field(
        ...,
        description="Conversational Hinglish explanation, under 250 words.",
    )
    visual_type: str = Field(
        default="flow",
        description="Diagram type the frontend should render.",
    )
    visual_data: dict[str, Any] = Field(
        default_factory=dict,
        description="Data driving the chosen diagram (always includes 'steps').",
    )
    key_points: list[str] = Field(
        default_factory=list,
        description="3-5 short takeaways for the board.",
    )


# --------------------------------------------------------------------------- #
#  Quiz payload
# --------------------------------------------------------------------------- #
class QuizQuestion(BaseModel):
    """A single multiple-choice question."""

    question: str
    options: list[str] = Field(..., min_length=2)
    answer: str = Field(..., description="Must exactly match one of the options.")
    explanation: str = Field(default="", description="Why the answer is correct.")


class QuizPayload(BaseModel):
    """Structured quiz returned by GPT."""

    title: str
    questions: list[QuizQuestion] = Field(..., min_length=1)


# --------------------------------------------------------------------------- #
#  Assistant response (discriminated by `intent`)
# --------------------------------------------------------------------------- #
class AssistantResponse(BaseModel):
    """Unified response of ``POST /api/assistant``.

    Exactly one of ``explanation`` / ``quiz`` is populated, selected by
    ``intent``. ``UNKNOWN`` populates neither and carries a friendly ``message``.
    """

    intent: Intent
    transcript: str = Field(..., description="Echo of the request text used.")
    explanation: Optional[ExplanationPayload] = None
    quiz: Optional[QuizPayload] = None
    message: Optional[str] = Field(
        default=None,
        description="Guidance shown when the intent is UNKNOWN.",
    )


# --------------------------------------------------------------------------- #
#  Text to speech
# --------------------------------------------------------------------------- #
class TTSRequest(BaseModel):
    """Input of ``POST /tts``."""

    text: str = Field(..., min_length=1, description="Text to synthesise.")
    voice: Optional[str] = Field(
        default=None,
        description="Override the default OpenAI voice (alloy, nova, shimmer, ...).",
    )

    @field_validator("text")
    @classmethod
    def _not_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("text must not be blank")
        return cleaned
