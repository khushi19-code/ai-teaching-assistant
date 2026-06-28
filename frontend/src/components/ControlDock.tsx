/**
 * ControlDock — a sticky bottom bar (shown on the explanation/quiz stages) that
 * keeps the microphone and the latest transcript within easy reach so a new
 * voice command is always one tap away.
 */
import { MicButton } from '@/components/MicButton';
import { TranscriptBar } from '@/components/TranscriptBar';

export function ControlDock() {
  return (
    <div className="sticky bottom-0 z-20 border-t border-slate-200/70 bg-white/80 px-4 py-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 sm:flex-row sm:items-center">
        <div className="order-2 w-full flex-1 sm:order-1">
          <TranscriptBar />
        </div>
        <div className="order-1 sm:order-2">
          <MicButton size="md" />
        </div>
      </div>
    </div>
  );
}
