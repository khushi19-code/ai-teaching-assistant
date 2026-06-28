/**
 * FlowDiagram — a vertical sequence of labelled nodes joined by arrows.
 *
 * This is the workhorse diagram: it renders any `steps` array (photosynthesis,
 * water cycle as a line, generic processes, …) and is the universal fallback.
 */
import { iconFor } from './icons';

interface FlowDiagramProps {
  steps: string[];
  /** When true the last node loops back to the first (used by cycles). */
  loop?: boolean;
  className?: string;
}

export function FlowDiagram({ steps, loop = false, className = '' }: FlowDiagramProps) {
  if (steps.length === 0) return null;

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      {steps.map((step, index) => (
        <div key={`${step}-${index}`} className="flex w-full flex-col items-center">
          <div
            className="animate-fade-in flex w-full max-w-md items-center gap-4 rounded-2xl
                       bg-gradient-to-br from-brand-50 to-white px-6 py-4 shadow-card
                       ring-1 ring-brand-100 dark:from-slate-800 dark:to-slate-900
                       dark:ring-slate-700"
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <span className="text-3xl md:text-4xl" aria-hidden>
              {iconFor(step, index)}
            </span>
            <span className="text-xl font-semibold text-slate-800 dark:text-slate-100 md:text-2xl">
              {step}
            </span>
          </div>

          {(index < steps.length - 1 || loop) && (
            <svg
              width="28"
              height="34"
              viewBox="0 0 28 34"
              className="my-1 text-brand-400"
              aria-hidden
            >
              <line
                x1="14"
                y1="2"
                x2="14"
                y2="24"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="6 6"
                className="animate-flow-dash"
              />
              <path
                d="M6 22 L14 32 L22 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      ))}

      {loop && (
        <p className="mt-2 text-sm font-medium text-brand-500 dark:text-brand-300">
          ↻ …and the cycle repeats
        </p>
      )}
    </div>
  );
}
