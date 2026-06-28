/**
 * Typed API client for the AI Teaching Assistant backend.
 *
 * All network access goes through this module so error handling and the base
 * URL are configured in exactly one place.
 */
import type {
  AssistantResponse,
  ApiErrorPayload,
  HealthResponse,
  TranscriptionResponse,
} from '@/types';

/** Base URL — empty string means "same origin" (Vite proxies in dev). */
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

/** A network/server error carrying a friendly, user-facing message. */
export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'unknown_error', status = 0) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

const FRIENDLY_NETWORK_MESSAGE =
  'Could not reach the server. Please check your connection and try again.';

function url(path: string): string {
  return `${BASE_URL}${path}`;
}

/** Parse a non-OK response into an {@link ApiError}. */
async function toApiError(response: Response): Promise<ApiError> {
  let code = 'http_error';
  let message = `Request failed (${response.status}).`;
  try {
    const data = (await response.json()) as Partial<ApiErrorPayload>;
    if (data?.error?.message) {
      message = data.error.message;
      code = data.error.code ?? code;
    }
  } catch {
    /* Non-JSON error body — keep the default message. */
  }
  return new ApiError(message, code, response.status);
}

interface RequestOptions {
  signal?: AbortSignal;
}

/** Low-level JSON POST helper. */
async function postJson<T>(
  path: string,
  body: unknown,
  options: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(FRIENDLY_NETWORK_MESSAGE, 'network_error');
  }

  if (!response.ok) throw await toApiError(response);
  return (await response.json()) as T;
}

/**
 * Transcribe recorded audio to text via Whisper.
 * `POST /api/transcribe` (multipart/form-data).
 */
export async function transcribeAudio(
  audio: Blob,
  options: RequestOptions = {},
): Promise<TranscriptionResponse> {
  const form = new FormData();
  const filename = audio.type.includes('ogg') ? 'audio.ogg' : 'audio.webm';
  form.append('audio', audio, filename);

  let response: Response;
  try {
    response = await fetch(url('/api/transcribe'), {
      method: 'POST',
      body: form,
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(FRIENDLY_NETWORK_MESSAGE, 'network_error');
  }

  if (!response.ok) throw await toApiError(response);
  return (await response.json()) as TranscriptionResponse;
}

/**
 * Send the transcript to the assistant; returns a structured explanation/quiz.
 * `POST /api/assistant`.
 */
export async function askAssistant(
  text: string,
  options: RequestOptions = {},
): Promise<AssistantResponse> {
  return postJson<AssistantResponse>('/api/assistant', { text }, options);
}

/**
 * Synthesize speech for the given text via OpenAI TTS.
 * `POST /tts` -> returns an MP3 Blob.
 */
export async function synthesizeSpeech(
  text: string,
  options: RequestOptions & { voice?: string } = {},
): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(url('/tts'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice: options.voice }),
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(FRIENDLY_NETWORK_MESSAGE, 'network_error');
  }

  if (!response.ok) throw await toApiError(response);
  return await response.blob();
}

/** Check backend health and configuration. `GET /health`. */
export async function fetchHealth(): Promise<HealthResponse> {
  try {
    const response = await fetch(url('/health'));
    if (!response.ok) throw await toApiError(response);
    return (await response.json()) as HealthResponse;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(FRIENDLY_NETWORK_MESSAGE, 'network_error');
  }
}
