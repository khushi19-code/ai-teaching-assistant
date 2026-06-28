/**
 * FoodChainDiagram — horizontal "eats →" chain (Grass → Rabbit → Fox).
 * Wraps to vertical on small screens.
 */
import { iconFor } from './icons';

interface FoodChainDiagramProps {
  steps: string[];
  className?: string;
}

export function FoodChainDiagram({ steps, className = '' }: FoodChainDiagramProps) {
  if (steps.length === 0) return null;

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap ${className}`}
    >
      {steps.map((step, index) => (
        <div key={`${step}-${index}`} className="flex flex-col items-center sm:flex-row">
          <div
            className="animate-fade-in flex flex-col items-center gap-2 rounded-2xl
                       bg-gradient-to-br from-emerald-50 to-white px-6 py-5 shadow-card
                       ring-1 ring-emerald-100 dark:from-slate-800 dark:to-slate-900
                       dark:ring-slate-700"
            style={{ animationDelay: `${index * 120}ms` }}
          >
            <span className="text-4xl md:text-5xl" aria-hidden>
              {iconFor(step, index)}
            </span>
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100 md:text-xl">
              {step}
            </span>
          </div>

          {index < steps.length - 1 && (
            <div className="flex items-center text-emerald-500" aria-label="is eaten by">
              {/* Down arrow on mobile, right arrow on desktop. */}
              <span className="px-2 py-1 text-3xl font-bold sm:hidden">↓</span>
              <span className="hidden px-3 text-3xl font-bold sm:inline">→</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
