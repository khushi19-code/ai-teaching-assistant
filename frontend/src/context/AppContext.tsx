/**
 * AppContext — the single source of truth for the assistant experience.
 *
 * It composes the recorder and text-to-speech hooks and exposes a small set of
 * high-level actions (`toggleRecording`, `submitText`, `openHistoryItem`, …) so
 * UI components stay thin and declarative.
 */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, askAssistant, transcribeAudio } from '@/services/api';
import { useRecorder } from '@/hooks/useRecorder';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { MAX_HISTORY } from '@/utils/constants';
import { createId } from '@/utils/id';
import type {
  AssistantResponse,
  AssistantStatus,
  ExplanationPayload,
  HistoryItem,
  QuizPayload,
  StageView,
} from '@/types';

interface AppError {
  message: string;
  code: string;
}

/** Navigation handlers the QuizView registers so global shortcuts can drive it. */
export interface QuizControls {
  next: () => void;
  prev: () => void;
  reveal: () => void;
}

interface AppContextValue {
  // --- status & view ---
  status: AssistantStatus;
  view: StageView;
  busy: boolean;
  error: AppError | null;
  infoMessage: string | null;

  // --- content ---
  transcript: string;
  explanation: ExplanationPayload | null;
  quiz: QuizPayload | null;
  /** Changes whenever new content is loaded; used to retrigger auto-speech. */
  contentKey: string;

  // --- recorder ---
  isRecording: boolean;
  isRecordingSupported: boolean;
  recordElapsedMs: number;

  // --- speech ---
  isSpeaking: boolean;
  isSpeechLoading: boolean;
  muted: boolean;
  toggleMute: () => void;
  speak: (text: string) => Promise<void>;
  stopSpeaking: () => void;

  // --- history ---
  history: HistoryItem[];
  activeHistoryId: string | null;
  openHistoryItem: (id: string) => void;
  clearHistory: () => void;

  // --- actions ---
  toggleRecording: () => Promise<void>;
  submitText: (text: string) => Promise<void>;
  goHome: () => void;
  dismissError: () => void;

  // --- quiz control bridge (for keyboard shortcuts) ---
  registerQuizControls: (controls: QuizControls | null) => void;
  quizNext: () => void;
  quizPrev: () => void;
  quizReveal: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const recorder = useRecorder();
  const tts = useTextToSpeech();

  const [status, setStatus] = useState<AssistantStatus>('idle');
  const [view, setView] = useState<StageView>('landing');
  const [transcript, setTranscript] = useState('');
  const [explanation, setExplanation] = useState<ExplanationPayload | null>(null);
  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [contentKey, setContentKey] = useState('initial');
  const [error, setError] = useState<AppError | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  const [history, setHistory] = useLocalStorage<HistoryItem[]>('ata.history', []);

  // QuizView registers its navigation handlers here so global keyboard
  // shortcuts (←/→/R) can control the quiz without prop-drilling.
  const quizControlsRef = useRef<QuizControls | null>(null);
  const registerQuizControls = useCallback((controls: QuizControls | null) => {
    quizControlsRef.current = controls;
  }, []);
  const quizNext = useCallback(() => quizControlsRef.current?.next(), []);
  const quizPrev = useCallback(() => quizControlsRef.current?.prev(), []);
  const quizReveal = useCallback(() => quizControlsRef.current?.reveal(), []);

  const busy =
    status === 'transcribing' ||
    status === 'thinking' ||
    status === 'generating_explanation' ||
    status === 'generating_quiz';

  const dismissError = useCallback(() => setError(null), []);

  const pushHistory = useCallback(
    (item: HistoryItem) => {
      setHistory((prev) => [item, ...prev].slice(0, MAX_HISTORY));
    },
    [setHistory],
  );

  /** Apply a structured assistant response to the UI + history. */
  const applyResponse = useCallback(
    (response: AssistantResponse) => {
      const id = createId();
      setInfoMessage(null);

      if (response.intent === 'EXPLAIN' && response.explanation) {
        setExplanation(response.explanation);
        setQuiz(null);
        setView('explanation');
        setContentKey(id);
        setActiveHistoryId(id);
        pushHistory({
          id,
          kind: 'explanation',
          title: response.explanation.title,
          transcript: response.transcript,
          createdAt: Date.now(),
          explanation: response.explanation,
        });
        return;
      }

      if (response.intent === 'QUIZ' && response.quiz) {
        setQuiz(response.quiz);
        setExplanation(null);
        setView('quiz');
        setContentKey(id);
        setActiveHistoryId(id);
        pushHistory({
          id,
          kind: 'quiz',
          title: response.quiz.title,
          transcript: response.transcript,
          createdAt: Date.now(),
          quiz: response.quiz,
        });
        return;
      }

      // UNKNOWN — keep the current view, surface friendly guidance.
      setInfoMessage(
        response.message ??
          "I didn't catch a clear topic. Try \"Explain Photosynthesis\" or \"Create a quiz\".",
      );
    },
    [pushHistory],
  );

  /** Send transcript text to the assistant and render the result. */
  const runAssistant = useCallback(
    async (text: string) => {
      setTranscript(text);
      setStatus('thinking');
      setError(null);
      try {
        const response = await askAssistant(text);
        applyResponse(response);
        setStatus('idle');
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Something went wrong. Please try again.';
        const code = err instanceof ApiError ? err.code : 'unknown_error';
        setError({ message, code });
        setStatus('error');
      }
    },
    [applyResponse],
  );

  /** Public: submit example/typed text (no microphone needed). */
  const submitText = useCallback(
    async (text: string) => {
      const cleaned = text.trim();
      if (!cleaned || busy) return;
      await runAssistant(cleaned);
    },
    [busy, runAssistant],
  );

  /** Transcribe a recorded clip, then run the assistant. */
  const processAudio = useCallback(
    async (blob: Blob) => {
      setStatus('transcribing');
      setError(null);
      try {
        const { text } = await transcribeAudio(blob);
        const cleaned = text.trim();
        if (!cleaned) {
          setInfoMessage("I couldn't hear anything. Please tap the mic and speak clearly.");
          setStatus('idle');
          return;
        }
        await runAssistant(cleaned);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Could not transcribe the audio. Please try again.';
        const code = err instanceof ApiError ? err.code : 'unknown_error';
        setError({ message, code });
        setStatus('error');
      }
    },
    [runAssistant],
  );

  /** Public: start/stop the microphone. */
  const toggleRecording = useCallback(async () => {
    if (busy) return;
    setError(null);

    if (recorder.isRecording) {
      const blob = await recorder.stop();
      if (blob && blob.size > 0) {
        await processAudio(blob);
      } else {
        setInfoMessage('No audio was captured. Please try again.');
        setStatus('idle');
      }
      return;
    }

    // Stop any speech so the mic doesn't pick up the assistant's voice.
    tts.stop();
    setInfoMessage(null);
    try {
      await recorder.start();
      setStatus('recording');
    } catch {
      if (recorder.error) setError({ message: recorder.error, code: 'microphone_error' });
      setStatus('error');
    }
  }, [busy, processAudio, recorder, tts]);

  const openHistoryItem = useCallback(
    (id: string) => {
      const item = history.find((h) => h.id === id);
      if (!item) return;
      tts.stop();
      setActiveHistoryId(id);
      setTranscript(item.transcript);
      setInfoMessage(null);
      setError(null);
      setStatus('idle');
      if (item.kind === 'explanation' && item.explanation) {
        setExplanation(item.explanation);
        setQuiz(null);
        setView('explanation');
      } else if (item.kind === 'quiz' && item.quiz) {
        setQuiz(item.quiz);
        setExplanation(null);
        setView('quiz');
      }
      setContentKey(id);
    },
    [history, tts],
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    setActiveHistoryId(null);
  }, [setHistory]);

  const goHome = useCallback(() => {
    tts.stop();
    setView('landing');
    setActiveHistoryId(null);
    setInfoMessage(null);
    setStatus('idle');
  }, [tts]);

  const value = useMemo<AppContextValue>(
    () => ({
      status,
      view,
      busy,
      error,
      infoMessage,
      transcript,
      explanation,
      quiz,
      contentKey,
      isRecording: recorder.isRecording,
      isRecordingSupported: recorder.isSupported,
      recordElapsedMs: recorder.elapsedMs,
      isSpeaking: tts.isSpeaking,
      isSpeechLoading: tts.isLoading,
      muted: tts.muted,
      toggleMute: tts.toggleMute,
      speak: tts.speak,
      stopSpeaking: tts.stop,
      history,
      activeHistoryId,
      openHistoryItem,
      clearHistory,
      toggleRecording,
      submitText,
      goHome,
      dismissError,
      registerQuizControls,
      quizNext,
      quizPrev,
      quizReveal,
    }),
    [
      status,
      view,
      busy,
      error,
      infoMessage,
      transcript,
      explanation,
      quiz,
      contentKey,
      recorder.isRecording,
      recorder.isSupported,
      recorder.elapsedMs,
      tts.isSpeaking,
      tts.isLoading,
      tts.muted,
      tts.toggleMute,
      tts.speak,
      tts.stop,
      history,
      activeHistoryId,
      openHistoryItem,
      clearHistory,
      toggleRecording,
      submitText,
      goHome,
      dismissError,
      registerQuizControls,
      quizNext,
      quizPrev,
      quizReveal,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
