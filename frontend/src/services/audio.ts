/**
 * Browser audio helpers: microphone capability checks and MediaRecorder setup.
 */

export class MicrophoneError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MicrophoneError';
  }
}

/** True when the browser exposes the APIs we need to record audio. */
export function isRecordingSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function' &&
    typeof window !== 'undefined' &&
    typeof window.MediaRecorder !== 'undefined'
  );
}

/** Pick the best audio MIME type the current browser can record. */
export function pickAudioMimeType(): string {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/mp4',
  ];
  if (typeof MediaRecorder === 'undefined') return '';
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
}

/**
 * Request microphone access. Maps the browser's cryptic errors into clear,
 * teacher-friendly messages.
 */
export async function requestMicrophone(): Promise<MediaStream> {
  if (!isRecordingSupported()) {
    throw new MicrophoneError(
      'Your browser does not support microphone recording. Try the latest Chrome or Edge.',
    );
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    const name = err instanceof DOMException ? err.name : '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      throw new MicrophoneError(
        'Microphone access was blocked. Please allow the microphone in your browser and try again.',
      );
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      throw new MicrophoneError(
        'No microphone was found. Please connect a microphone and try again.',
      );
    }
    throw new MicrophoneError('Could not access the microphone. Please try again.');
  }
}

/** Stop every track on a stream to release the microphone. */
export function stopStream(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}
