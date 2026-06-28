/**
 * `useRecorder` — microphone recording via MediaRecorder.
 *
 * Exposes a tiny imperative API (`start` / `stop`) plus reactive state. `stop`
 * resolves with the recorded audio Blob so callers can await the result.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MicrophoneError,
  isRecordingSupported,
  pickAudioMimeType,
  requestMicrophone,
  stopStream,
} from '@/services/audio';

export interface UseRecorder {
  isRecording: boolean;
  isSupported: boolean;
  /** Seconds elapsed in the current recording (for a live timer). */
  elapsedMs: number;
  error: string | null;
  start: () => Promise<void>;
  /** Stops recording and resolves with the audio Blob (or null if empty). */
  stop: () => Promise<Blob | null>;
  /** Abandon the current recording without producing a Blob. */
  cancel: () => void;
}

export function useRecorder(): UseRecorder {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  const isSupported = isRecordingSupported();

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cleanup = useCallback(() => {
    clearTimer();
    stopStream(streamRef.current);
    streamRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
  }, [clearTimer]);

  // Release the mic if the component using the hook unmounts mid-recording.
  useEffect(() => cleanup, [cleanup]);

  const start = useCallback(async () => {
    setError(null);
    if (isRecording) return;
    try {
      const stream = await requestMicrophone();
      streamRef.current = stream;

      const mimeType = pickAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.start();
      startedAtRef.current = performance.now();
      setElapsedMs(0);
      setIsRecording(true);

      timerRef.current = window.setInterval(() => {
        setElapsedMs(performance.now() - startedAtRef.current);
      }, 100);
    } catch (err) {
      cleanup();
      setIsRecording(false);
      const message =
        err instanceof MicrophoneError
          ? err.message
          : 'Could not start recording. Please try again.';
      setError(message);
      throw err;
    }
  }, [cleanup, isRecording]);

  const stop = useCallback((): Promise<Blob | null> => {
    const recorder = recorderRef.current;
    clearTimer();

    if (!recorder || recorder.state === 'inactive') {
      cleanup();
      setIsRecording(false);
      return Promise.resolve(null);
    }

    return new Promise<Blob | null>((resolve) => {
      recorder.onstop = () => {
        const type = recorder.mimeType || 'audio/webm';
        const blob = chunksRef.current.length
          ? new Blob(chunksRef.current, { type })
          : null;
        cleanup();
        setIsRecording(false);
        resolve(blob);
      };
      recorder.stop();
    });
  }, [cleanup, clearTimer]);

  const cancel = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = null;
      try {
        recorder.stop();
      } catch {
        /* ignore */
      }
    }
    cleanup();
    setIsRecording(false);
    setElapsedMs(0);
  }, [cleanup]);

  return { isRecording, isSupported, elapsedMs, error, start, stop, cancel };
}
