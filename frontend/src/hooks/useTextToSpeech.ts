/**
 * `useTextToSpeech` — speak text using the backend OpenAI TTS endpoint.
 *
 * Per the assignment we never use the browser's SpeechSynthesis API; all audio
 * comes from `/tts`. Handles mute, cancellation of in-flight speech, and clean
 * URL/Audio lifecycle.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, synthesizeSpeech } from '@/services/api';

export interface UseTextToSpeech {
  isSpeaking: boolean;
  /** True while audio bytes are being fetched (before playback). */
  isLoading: boolean;
  muted: boolean;
  error: string | null;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
  /** Speak the given text. Resolves when playback finishes (or is skipped). */
  speak: (text: string) => Promise<void>;
  /** Stop any current playback and cancel pending synthesis. */
  stop: () => void;
}

export function useTextToSpeech(initialMuted = false): UseTextToSpeech {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [muted, setMutedState] = useState(initialMuted);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mutedRef = useRef(initialMuted);

  const revokeUrl = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    revokeUrl();
    setIsSpeaking(false);
    setIsLoading(false);
  }, [revokeUrl]);

  // Cleanup on unmount.
  useEffect(() => stop, [stop]);

  const setMuted = useCallback(
    (value: boolean) => {
      mutedRef.current = value;
      setMutedState(value);
      if (value) stop();
    },
    [stop],
  );

  const toggleMute = useCallback(() => setMuted(!mutedRef.current), [setMuted]);

  const speak = useCallback(
    async (text: string) => {
      const cleaned = text?.trim();
      if (!cleaned || mutedRef.current) return;

      // Interrupt anything already playing.
      stop();
      setError(null);

      const controller = new AbortController();
      abortRef.current = controller;
      setIsLoading(true);

      try {
        const blob = await synthesizeSpeech(cleaned, { signal: controller.signal });
        if (controller.signal.aborted) return;

        const objectUrl = URL.createObjectURL(blob);
        objectUrlRef.current = objectUrl;
        const audio = new Audio(objectUrl);
        audioRef.current = audio;

        await new Promise<void>((resolve) => {
          audio.onended = () => resolve();
          audio.onerror = () => resolve();
          setIsLoading(false);
          setIsSpeaking(true);
          void audio.play().catch(() => resolve());
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message =
          err instanceof ApiError ? err.message : 'Audio playback failed.';
        setError(message);
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setIsSpeaking(false);
        setIsLoading(false);
        revokeUrl();
      }
    },
    [revokeUrl, stop],
  );

  return {
    isSpeaking,
    isLoading,
    muted,
    error,
    setMuted,
    toggleMute,
    speak,
    stop,
  };
}
