/**
 * QuizView — classroom quiz mode.
 *
 * Features: large question + options, previous/next navigation, reveal answer,
 * optional student attempts with live scoring, a results screen with restart,
 * auto-read-aloud of each question, and PDF download.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  EyeIcon,
  RefreshIcon,
  SoundOnIcon,
  StopIcon,
} from '@/components/ui/Icons';
import { SoundWave } from '@/components/ui/SoundWave';
import { downloadQuizPdf } from '@/utils/pdf';
import type { QuizPayload, QuizQuestion } from '@/types';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function QuizView() {
  const {
    quiz,
    contentKey,
    speak,
    stopSpeaking,
    isSpeaking,
    isSpeechLoading,
    muted,
    registerQuizControls,
  } = useApp();

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [showResults, setShowResults] = useState(false);
  const lastSpokenRef = useRef<string>('');

  const total = quiz?.questions.length ?? 0;
  const current = quiz?.questions[index];

  // Reset everything when a new quiz loads.
  useEffect(() => {
    setIndex(0);
    setSelected({});
    setRevealed({});
    setShowResults(false);
    lastSpokenRef.current = '';
  }, [contentKey]);

  const speakQuestion = useCallback(
    (question: QuizQuestion) => {
      const optionsText = question.options
        .map((opt, i) => `${OPTION_LETTERS[i]}. ${opt}`)
        .join('. ');
      void speak(`${question.question}. Options: ${optionsText}`);
    },
    [speak],
  );

  // Auto-read each question as it becomes visible.
  useEffect(() => {
    if (!current || showResults) return;
    const key = `${contentKey}-${index}`;
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    speakQuestion(current);
  }, [current, index, contentKey, showResults, speakQuestion]);

  const goNext = useCallback(() => {
    setIndex((i) => Math.min(i + 1, total - 1));
  }, [total]);

  const goPrev = useCallback(() => {
    setIndex((i) => Math.max(i - 1, 0));
  }, []);

  const revealCurrent = useCallback(() => {
    if (!current) return;
    setRevealed((r) => ({ ...r, [index]: true }));
    void speak(
      `Sahi jawab hai: ${current.answer}. ${current.explanation ?? ''}`.trim(),
    );
  }, [current, index, speak]);

  const selectOption = useCallback(
    (option: string) => {
      if (!current || revealed[index]) return;
      setSelected((s) => ({ ...s, [index]: option }));
      setRevealed((r) => ({ ...r, [index]: true }));
      const correct = option === current.answer;
      void speak(
        correct
          ? `Shabaash! Sahi jawab. ${current.explanation ?? ''}`.trim()
          : `Oops! Sahi jawab hai: ${current.answer}. ${current.explanation ?? ''}`.trim(),
      );
    },
    [current, index, revealed, speak],
  );

  const restart = useCallback(() => {
    setIndex(0);
    setSelected({});
    setRevealed({});
    setShowResults(false);
    lastSpokenRef.current = '';
    stopSpeaking();
  }, [stopSpeaking]);

  const score = useMemo(() => {
    if (!quiz) return { correct: 0, attempted: 0 };
    let correct = 0;
    let attempted = 0;
    quiz.questions.forEach((q, i) => {
      if (selected[i] !== undefined) {
        attempted += 1;
        if (selected[i] === q.answer) correct += 1;
      }
    });
    return { correct, attempted };
  }, [quiz, selected]);

  // Expose prev/next/reveal to global keyboard shortcuts.
  useEffect(() => {
    registerQuizControls({
      next: goNext,
      prev: goPrev,
      reveal: revealCurrent,
    });
    return () => registerQuizControls(null);
  }, [registerQuizControls, goNext, goPrev, revealCurrent]);

  if (!quiz || !current) return null;

  if (showResults) {
    return (
      <QuizResults
        quiz={quiz}
        selected={selected}
        score={score}
        onRestart={restart}
        onReview={() => {
          setShowResults(false);
          setIndex(0);
        }}
      />
    );
  }

  const isRevealed = !!revealed[index];
  const chosen = selected[index];
  const progress = ((index + 1) / total) * 100;

  return (
    <article className="mx-auto w-full max-w-4xl animate-fade-in px-4 pb-12">
      {/* Header */}
      <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl dark:bg-emerald-900/40">
            📝
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-500">
              Quiz
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {quiz.title}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {score.attempted > 0 && (
            <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              Score: {score.correct}/{score.attempted}
            </span>
          )}
          <button
            type="button"
            onClick={() => downloadQuizPdf(quiz)}
            className="btn-ghost !py-2.5 !text-base"
            aria-label="Download quiz as PDF"
          >
            <DownloadIcon className="h-5 w-5" />
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </header>

      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm font-medium text-slate-500 dark:text-slate-400">
          <span>
            Question {index + 1} of {total}
          </span>
          {(isSpeaking || isSpeechLoading) && (
            <span className="flex items-center gap-2 text-emerald-500">
              <SoundWave />
              {isSpeechLoading ? 'Preparing…' : 'Reading…'}
            </span>
          )}
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="card mb-6 p-6 sm:p-8">
        <h3 className="text-2xl font-bold leading-snug text-slate-900 dark:text-white sm:text-3xl">
          {current.question}
        </h3>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {current.options.map((option, optIndex) => {
          const isCorrect = option === current.answer;
          const isChosen = option === chosen;

          let optionClass =
            'bg-white ring-2 ring-slate-200 hover:ring-emerald-400 hover:-translate-y-0.5 dark:bg-slate-900 dark:ring-slate-700';
          if (isRevealed) {
            if (isCorrect) {
              optionClass =
                'bg-emerald-50 ring-2 ring-emerald-500 dark:bg-emerald-900/30';
            } else if (isChosen) {
              optionClass = 'bg-red-50 ring-2 ring-red-400 dark:bg-red-900/30';
            } else {
              optionClass = 'bg-white ring-2 ring-slate-200 opacity-70 dark:bg-slate-900 dark:ring-slate-700';
            }
          }

          return (
            <button
              key={optIndex}
              type="button"
              disabled={isRevealed}
              onClick={() => selectOption(option)}
              className={`flex items-center gap-4 rounded-2xl p-5 text-left transition-all disabled:cursor-default ${optionClass}`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${
                  isRevealed && isCorrect
                    ? 'bg-emerald-500 text-white'
                    : isRevealed && isChosen
                      ? 'bg-red-400 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {OPTION_LETTERS[optIndex]}
              </span>
              <span className="flex-1 text-lg font-medium text-slate-800 dark:text-slate-100 sm:text-xl">
                {option}
              </span>
              {isRevealed && isCorrect && <span className="text-2xl">✅</span>}
              {isRevealed && isChosen && !isCorrect && <span className="text-2xl">❌</span>}
            </button>
          );
        })}
      </div>

      {/* Explanation after reveal */}
      {isRevealed && current.explanation && (
        <div className="mt-5 animate-fade-in rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-100 dark:bg-slate-800 dark:ring-slate-700">
          <p className="text-base text-slate-700 dark:text-slate-200">
            <span className="font-bold text-emerald-600 dark:text-emerald-300">
              Why:{' '}
            </span>
            {current.explanation}
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={goPrev}
          disabled={index === 0}
          className="btn-secondary w-full sm:w-auto"
        >
          <ChevronLeftIcon className="h-5 w-5" /> Previous
        </button>

        <div className="flex w-full items-center justify-center gap-3 sm:w-auto">
          {!isRevealed && (
            <button type="button" onClick={revealCurrent} className="btn-ghost">
              <EyeIcon className="h-5 w-5" /> Reveal
            </button>
          )}
          {isSpeaking || isSpeechLoading ? (
            <button type="button" onClick={stopSpeaking} className="btn-ghost">
              <StopIcon className="h-5 w-5" /> Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={() => speakQuestion(current)}
              disabled={muted}
              className="btn-ghost"
              title={muted ? 'Unmute to hear audio' : 'Read aloud'}
            >
              <SoundOnIcon className="h-5 w-5" /> Read
            </button>
          )}
        </div>

        {index === total - 1 ? (
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setShowResults(true);
            }}
            className="btn-primary w-full sm:w-auto"
          >
            See Results <ChevronRightIcon className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={goNext}
            className="btn-primary w-full sm:w-auto"
          >
            Next <ChevronRightIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Restart */}
      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={restart}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-emerald-500"
        >
          <RefreshIcon className="h-4 w-4" /> Restart Quiz
        </button>
      </div>
    </article>
  );
}

/* --------------------------- Results screen --------------------------- */
function QuizResults({
  quiz,
  selected,
  score,
  onRestart,
  onReview,
}: {
  quiz: QuizPayload;
  selected: Record<number, string>;
  score: { correct: number; attempted: number };
  onRestart: () => void;
  onReview: () => void;
}) {
  const total = quiz.questions.length;
  const pct = total > 0 ? Math.round((score.correct / total) * 100) : 0;

  const { emoji, message } =
    pct >= 80
      ? { emoji: '🏆', message: 'Outstanding! Shabaash!' }
      : pct >= 50
        ? { emoji: '👍', message: 'Good effort! Keep practising.' }
        : { emoji: '📚', message: "Let's revise and try again!" };

  return (
    <article className="mx-auto w-full max-w-3xl animate-fade-in px-4 pb-12">
      <div className="card flex flex-col items-center p-8 text-center sm:p-12">
        <span className="text-6xl">{emoji}</span>
        <h2 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">
          {message}
        </h2>
        <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">{quiz.title}</p>

        <div className="my-8 flex items-end gap-2">
          <span className="text-7xl font-extrabold text-emerald-500">{score.correct}</span>
          <span className="pb-3 text-3xl font-bold text-slate-400">/ {total}</span>
        </div>

        <div className="mb-2 h-3 w-full max-w-sm overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-sm font-medium text-slate-500">{pct}% correct</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={onRestart} className="btn-primary">
            <RefreshIcon className="h-5 w-5" /> Restart Quiz
          </button>
          <button type="button" onClick={onReview} className="btn-secondary">
            Review Answers
          </button>
        </div>
      </div>

      {/* Per-question summary */}
      <div className="mt-6 space-y-3">
        {quiz.questions.map((q, i) => {
          const chosen = selected[i];
          const correct = chosen === q.answer;
          return (
            <div
              key={i}
              className="card flex items-start gap-3 p-4"
            >
              <span className="text-xl">
                {chosen === undefined ? '⬜' : correct ? '✅' : '❌'}
              </span>
              <div className="flex-1">
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {i + 1}. {q.question}
                </p>
                <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-300">
                  Correct: {q.answer}
                </p>
                {chosen !== undefined && !correct && (
                  <p className="text-sm text-red-500">Your answer: {chosen}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
