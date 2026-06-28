/**
 * MicButton — the primary voice control.
 *
 * Visual states:
 *   idle       → blue, gently inviting
 *   recording  → red with pulsing rings + live timer
 *   busy       → spinner (transcribing / thinking)
 *   speaking   → animated sound wave
 */
import { useApp } from '@/context/AppContext';
import { MicIcon, StopIcon } from '@/components/ui/Icons';
import { SoundWave } from '@/components/ui/SoundWave';
import { formatDuration } from '@/utils/format';

interface MicButtonProps {
  /** 'lg' for the landing hero, 'md' for the docked control bar. */
  size?: 'md' | 'lg';
}

export function MicButton({ size = 'lg' }: MicButtonProps) {
  const {
    isRecording,
    busy,
    isSpeaking,
    isRecordingSupported,
    recordElapsedMs,
    toggleRecording,
    status,
  } = useApp();

  const dimension = size === 'lg' ? 'h-32 w-32 md:h-40 md:w-40' : 'h-20 w-20';
  const iconSize = size === 'lg' ? 'h-14 w-14 md:h-16 md:w-16' : 'h-8 w-8';

  const disabled = busy || !isRecordingSupported;

  const label = isRecording
    ? 'Stop recording'
    : busy
      ? 'Please wait'
      : 'Start recording';

  let stateClasses =
    'bg-brand-600 text-white shadow-soft hover:bg-brand-700 hover:scale-105';
  if (isRecording) {
    stateClasses = 'bg-red-500 text-white shadow-soft scale-105';
  } else if (disabled) {
    stateClasses = 'bg-slate-400 text-white cursor-not-allowed';
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center">
        {/* Pulsing rings while recording. */}
        {isRecording && (
          <>
            <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60 animate-pulse-ring" />
            <span
              className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-40 animate-pulse-ring"
              style={{ animationDelay: '0.6s' }}
            />
          </>
        )}

        <button
          type="button"
          onClick={toggleRecording}
          disabled={disabled}
          aria-label={label}
          aria-pressed={isRecording}
          className={`relative z-10 flex ${dimension} items-center justify-center
                      rounded-full transition-all duration-300
                      focus-visible:ring-8 focus-visible:ring-brand-300/50
                      ${stateClasses}`}
        >
          {busy ? (
            <Spinner className={iconSize} />
          ) : isSpeaking && !isRecording ? (
            <SoundWave className={iconSize} />
          ) : isRecording ? (
            <StopIcon className={iconSize} />
          ) : (
            <MicIcon className={iconSize} />
          )}
        </button>
      </div>

      {/* Status caption under the button. */}
      <div className="h-6 text-center">
        {isRecording ? (
          <span className="font-mono text-lg font-semibold text-red-500">
            ● {formatDuration(recordElapsedMs)}
          </span>
        ) : busy ? (
          <span className="text-base font-medium text-slate-500 dark:text-slate-400">
            {status === 'transcribing' ? 'Transcribing…' : 'Thinking…'}
          </span>
        ) : !isRecordingSupported ? (
          <span className="text-sm font-medium text-red-500">
            Microphone not supported
          </span>
        ) : (
          <span className="text-base font-medium text-slate-400">
            Tap to speak
          </span>
        )}
      </div>
    </div>
  );
}

function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
