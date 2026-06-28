/**
 * Shared types mirroring the backend API contract
 * (see `backend/models/schemas.py`).
 */

export type Intent = 'EXPLAIN' | 'QUIZ' | 'UNKNOWN';

/** Diagram types the frontend knows how to render. */
export type VisualType =
  | 'photosynthesis'
  | 'water_cycle'
  | 'food_chain'
  | 'electric_circuit'
  | 'planet_system'
  | 'flow'
  | 'cycle'
  | 'comparison';

/** Free-form data driving a diagram. Always contains `steps`. */
export interface VisualData {
  steps?: string[];
  left_title?: string;
  right_title?: string;
  left?: string[];
  right?: string[];
  [key: string]: unknown;
}

export interface ExplanationPayload {
  title: string;
  spoken_explanation: string;
  visual_type: VisualType | string;
  visual_data: VisualData;
  key_points: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface QuizPayload {
  title: string;
  questions: QuizQuestion[];
}

/** Response of `POST /api/assistant`. */
export interface AssistantResponse {
  intent: Intent;
  transcript: string;
  explanation?: ExplanationPayload | null;
  quiz?: QuizPayload | null;
  message?: string | null;
}

/** Response of `POST /api/transcribe`. */
export interface TranscriptionResponse {
  text: string;
}

/** Standard error envelope returned by the backend. */
export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
  };
}

/** Health-check shape (`GET /health`). */
export interface HealthResponse {
  status: string;
  configured: boolean;
  models: {
    chat: string;
    whisper: string;
    tts: string;
  };
}

/** A single saved item in the session history sidebar. */
export type HistoryKind = 'explanation' | 'quiz';

export interface HistoryItem {
  id: string;
  kind: HistoryKind;
  title: string;
  transcript: string;
  createdAt: number;
  explanation?: ExplanationPayload;
  quiz?: QuizPayload;
}

/** High-level UI status used to drive loading experiences. */
export type AssistantStatus =
  | 'idle'
  | 'recording'
  | 'transcribing'
  | 'thinking'
  | 'generating_explanation'
  | 'generating_quiz'
  | 'speaking'
  | 'error';

/** What is currently shown in the main stage. */
export type StageView = 'landing' | 'explanation' | 'quiz';
