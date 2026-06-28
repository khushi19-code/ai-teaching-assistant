"""FastAPI application entry point.

Run locally with:

    uvicorn main:app --reload --port 8000

(from inside the ``backend/`` directory, after installing requirements and
creating a ``.env`` file from ``.env.example``).
"""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import get_settings
from routes import assistant, health, transcribe, tts
from utils.errors import (
    AppError,
    app_error_handler,
    unhandled_error_handler,
)
from utils.logging_config import configure_logging

settings = get_settings()
configure_logging(settings.log_level)
logger = logging.getLogger("ai_teaching_assistant")


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Startup/shutdown lifecycle: warn early if the OpenAI key is missing."""
    if settings.has_openai_key:
        logger.info("AI Teaching Assistant API ready (LLM provider configured).")
    else:
        logger.warning(
            "OPENAI_API_KEY is not set. The API will return a 503 for AI calls. "
            "Copy backend/.env.example to backend/.env and add your key."
        )
    yield


app = FastAPI(
    title="AI Teaching Assistant API",
    description=(
        "Voice-first classroom co-pilot for government school teachers in "
        "Haryana. Transcribes speech (Whisper), generates Hinglish explanations "
        "and quizzes (GPT-4.1), and speaks responses (OpenAI TTS)."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# --- CORS ---------------------------------------------------------------- #
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Error handlers ------------------------------------------------------ #
app.add_exception_handler(AppError, app_error_handler)
app.add_exception_handler(Exception, unhandled_error_handler)

# --- Routes -------------------------------------------------------------- #
app.include_router(health.router)
app.include_router(transcribe.router)
app.include_router(assistant.router)
app.include_router(tts.router)


@app.get("/", tags=["health"])
def root() -> dict:
    """Friendly root with a pointer to the docs."""
    return {
        "name": "AI Teaching Assistant API",
        "docs": "/docs",
        "health": "/health",
    }
