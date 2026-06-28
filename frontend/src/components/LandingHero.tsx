/**
 * LandingHero — the welcome screen. Big heading, the primary mic button, and
 * tappable example prompts so a teacher can start without typing.
 */
import { useApp } from '@/context/AppContext';
import { MicButton } from '@/components/MicButton';
import { BookIcon, QuizIcon } from '@/components/ui/Icons';
import { EXAMPLE_PROMPTS } from '@/utils/constants';

export function LandingHero() {
  const { submitText, busy } = useApp();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-8 text-center md:py-12">
      <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-semibold text-brand-700 ring-1 ring-brand-100 dark:bg-slate-800 dark:text-brand-200 dark:ring-slate-700">
        <span aria-hidden>✨</span> For Haryana Government School Teachers
      </span>

      <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl md:text-6xl">
        AI Teaching Assistant
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-500 dark:text-slate-400 sm:text-xl">
        Voice-powered classroom companion. Bolkar padhaiye — explanations aur
        quizzes, sab kuch hands-free.
      </p>

      <div className="my-10">
        <MicButton size="lg" />
      </div>

      <p className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">
        Or try an example
      </p>

      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {EXAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt.text}
            type="button"
            disabled={busy}
            onClick={() => submitText(prompt.text)}
            className="group flex items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-card ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-soft hover:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900 dark:ring-slate-700 dark:hover:ring-brand-500"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                prompt.kind === 'quiz'
                  ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300'
              }`}
            >
              {prompt.kind === 'quiz' ? (
                <QuizIcon className="h-6 w-6" />
              ) : (
                <BookIcon className="h-6 w-6" />
              )}
            </span>
            <span className="font-semibold text-slate-700 group-hover:text-brand-700 dark:text-slate-200 dark:group-hover:text-brand-300">
              {prompt.label}
            </span>
          </button>
        ))}
      </div>

      <p className="mt-10 text-xs text-slate-400">
        Tip: press <kbd className="rounded bg-slate-200 px-1.5 py-0.5 font-mono dark:bg-slate-700">Space</kbd> or{' '}
        <kbd className="rounded bg-slate-200 px-1.5 py-0.5 font-mono dark:bg-slate-700">M</kbd> to start speaking.
      </p>
    </div>
  );
}
