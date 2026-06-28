/**
 * TranscriptBar — shows the latest recognised transcript with a copy button.
 * Gives the teacher confidence that the assistant heard them correctly.
 */
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { CopyIcon, CheckIcon } from '@/components/ui/Icons';
import { copyToClipboard } from '@/utils/clipboard';

export function TranscriptBar() {
  const { transcript } = useApp();
  const [copied, setCopied] = useState(false);

  if (!transcript) return null;

  const handleCopy = async () => {
    const ok = await copyToClipboard(transcript);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl items-center gap-3 rounded-2xl bg-white/70 px-5 py-3 shadow-card ring-1 ring-slate-200 backdrop-blur dark:bg-slate-900/70 dark:ring-slate-700">
      <span className="text-lg" aria-hidden>🗣️</span>
      <p className="flex-1 truncate text-base font-medium text-slate-700 dark:text-slate-200">
        <span className="text-slate-400">You said:</span> “{transcript}”
      </p>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy transcript"
        className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-slate-800"
      >
        {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
