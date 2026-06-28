/**
 * ExplanationView — the explanation "stage" for the smart board.
 *
 * Renders the title, an auto-generated diagram, the Hinglish explanation and
 * key points. Speaks the explanation aloud automatically when it first loads
 * (respecting the global mute), with replay / stop and PDF download controls.
 */
import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { DiagramRenderer } from '@/components/diagrams';
import { SoundWave } from '@/components/ui/SoundWave';
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  SoundOnIcon,
  StopIcon,
} from '@/components/ui/Icons';
import { copyToClipboard } from '@/utils/clipboard';
import { downloadExplanationPdf } from '@/utils/pdf';
import type { ExplanationPayload } from '@/types';

export function ExplanationView() {
  const {
    explanation,
    contentKey,
    speak,
    stopSpeaking,
    isSpeaking,
    isSpeechLoading,
    muted,
  } = useApp();

  const spokenKeyRef = useRef<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Auto-speak once per loaded explanation.
  useEffect(() => {
    if (!explanation) return;
    if (spokenKeyRef.current === contentKey) return;
    spokenKeyRef.current = contentKey;
    void speak(explanation.spoken_explanation);
  }, [explanation, contentKey, speak]);

  if (!explanation) return null;

  const handleCopy = async () => {
    const text = buildCopyText(explanation);
    if (await copyToClipboard(text)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <article className="mx-auto w-full max-w-5xl animate-fade-in px-4 pb-12">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-2xl dark:bg-brand-900/40">
            📖
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-500">
              Explanation
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
              {explanation.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isSpeaking || isSpeechLoading ? (
            <button
              type="button"
              onClick={stopSpeaking}
              className="btn-secondary !py-2.5 !text-base"
            >
              <StopIcon className="h-5 w-5" /> Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={() => speak(explanation.spoken_explanation)}
              disabled={muted}
              className="btn-secondary !py-2.5 !text-base"
              title={muted ? 'Unmute to hear audio' : 'Replay audio'}
            >
              <SoundOnIcon className="h-5 w-5" /> Replay
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="btn-ghost !py-2.5 !text-base"
            aria-label="Copy explanation"
          >
            {copied ? <CheckIcon className="h-5 w-5" /> : <CopyIcon className="h-5 w-5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadExplanationPdf(explanation)}
            className="btn-ghost !py-2.5 !text-base"
            aria-label="Download explanation as PDF"
          >
            <DownloadIcon className="h-5 w-5" />
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </header>

      {/* Speaking indicator */}
      {(isSpeaking || isSpeechLoading) && (
        <div className="mb-4 flex items-center gap-2 text-brand-500">
          <SoundWave />
          <span className="text-sm font-medium">
            {isSpeechLoading ? 'Preparing audio…' : 'Speaking…'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Diagram */}
        <section className="card flex items-center justify-center p-6 lg:col-span-3 lg:p-8">
          <DiagramRenderer
            visualType={explanation.visual_type}
            visualData={explanation.visual_data}
          />
        </section>

        {/* Text + key points */}
        <section className="flex flex-col gap-6 lg:col-span-2">
          <div className="card p-6">
            <p className="text-lg leading-relaxed text-slate-700 dark:text-slate-200 sm:text-xl">
              {explanation.spoken_explanation}
            </p>
          </div>

          {explanation.key_points.length > 0 && (
            <div className="card p-6">
              <h3 className="mb-3 text-lg font-bold text-slate-800 dark:text-white">
                ✨ Key Points
              </h3>
              <ul className="space-y-3">
                {explanation.key_points.map((point, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                      {index + 1}
                    </span>
                    <span className="text-base text-slate-700 dark:text-slate-200 sm:text-lg">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </article>
  );
}

function buildCopyText(explanation: ExplanationPayload): string {
  const points = explanation.key_points.map((p) => `• ${p}`).join('\n');
  return [
    explanation.title,
    '',
    explanation.spoken_explanation,
    '',
    points ? `Key Points:\n${points}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
