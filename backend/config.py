"""Application configuration loaded from environment variables.

All runtime configuration lives here so the rest of the codebase never reads
``os.environ`` directly. Values are validated once at import time via
``pydantic-settings`` and exposed through the cached :func:`get_settings`.
"""
from __future__ import annotations

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Strongly-typed application settings sourced from ``.env`` / environment."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # --- LLM + Speech-to-Text provider (OpenAI-compatible) --------------
    # Works with OpenAI, Groq (free), Together, OpenRouter, Ollama, etc.
    # Just point OPENAI_BASE_URL at the provider and use its API key + models.
    openai_api_key: str = Field(default="", alias="OPENAI_API_KEY")
    openai_base_url: str = Field(default="", alias="OPENAI_BASE_URL")
    openai_chat_model: str = Field(default="gpt-4.1", alias="OPENAI_CHAT_MODEL")
    openai_whisper_model: str = Field(default="whisper-1", alias="OPENAI_WHISPER_MODEL")
    openai_timeout_seconds: float = Field(default=60.0, alias="OPENAI_TIMEOUT_SECONDS")

    # --- Text-to-Speech -------------------------------------------------
    # "edge"   -> Microsoft Edge neural TTS via edge-tts (FREE, no API key)
    # "openai" -> OpenAI-compatible /audio/speech (needs a paid OpenAI key)
    tts_provider: str = Field(default="edge", alias="TTS_PROVIDER")
    # Voice used when tts_provider == "edge" (run `edge-tts --list-voices`).
    edge_tts_voice: str = Field(default="en-IN-NeerjaNeural", alias="EDGE_TTS_VOICE")
    # Voice + model used when tts_provider == "openai".
    openai_tts_model: str = Field(default="gpt-4o-mini-tts", alias="OPENAI_TTS_MODEL")
    openai_tts_voice: str = Field(default="alloy", alias="OPENAI_TTS_VOICE")

    # --- Server ---------------------------------------------------------
    cors_allow_origins: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        alias="CORS_ALLOW_ORIGINS",
    )
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")

    @property
    def cors_origins_list(self) -> list[str]:
        """Parse the comma-separated CORS origins into a clean list."""
        raw = self.cors_allow_origins.strip()
        if raw == "*":
            return ["*"]
        return [origin.strip() for origin in raw.split(",") if origin.strip()]

    @property
    def has_openai_key(self) -> bool:
        """True when a real (non-placeholder) LLM/STT API key is configured.

        The key powers the OpenAI-compatible provider used for chat + Whisper
        (OpenAI or, on the free tier, Groq). Text-to-speech via edge-tts needs
        no key, so this only gates the AI generation + transcription endpoints.
        """
        key = self.openai_api_key.strip()
        return bool(key) and "your" not in key.lower()

    @property
    def base_url_or_none(self) -> str | None:
        """Custom OpenAI-compatible base URL, or None to use OpenAI's default."""
        url = self.openai_base_url.strip()
        return url or None

    @property
    def uses_edge_tts(self) -> bool:
        """True when text-to-speech should use the free edge-tts provider."""
        return self.tts_provider.strip().lower() == "edge"


@lru_cache
def get_settings() -> Settings:
    """Return a cached :class:`Settings` instance."""
    return Settings()
