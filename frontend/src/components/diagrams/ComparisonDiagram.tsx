/**
 * ComparisonDiagram — two side-by-side cards contrasting two things
 * (e.g. Solid vs Liquid, Plant vs Animal cell).
 */
import type { VisualData } from '@/types';
import { FlowDiagram } from './FlowDiagram';

interface ComparisonDiagramProps {
  data: VisualData;
  steps: string[];
  className?: string;
}

export function ComparisonDiagram({ data, steps, className = '' }: ComparisonDiagramProps) {
  const leftTitle = data.left_title ?? steps[0] ?? 'A';
  const rightTitle = data.right_title ?? steps[1] ?? 'B';
  const left = Array.isArray(data.left) ? data.left : [];
  const right = Array.isArray(data.right) ? data.right : [];

  // If the model didn't provide two columns, gracefully show the steps.
  if (left.length === 0 && right.length === 0) {
    return <FlowDiagram steps={steps} className={className} />;
  }

  return (
    <div className={`grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2 ${className}`}>
      {[
        { title: leftTitle, items: left, tone: 'brand' as const },
        { title: rightTitle, items: right, tone: 'emerald' as const },
      ].map((col) => (
        <div
          key={col.title}
          className={`animate-fade-in rounded-2xl p-5 shadow-card ring-1 ${
            col.tone === 'brand'
              ? 'bg-brand-50 ring-brand-100 dark:bg-slate-800 dark:ring-slate-700'
              : 'bg-emerald-50 ring-emerald-100 dark:bg-slate-800 dark:ring-slate-700'
          }`}
        >
          <h4 className="mb-3 text-center text-xl font-bold text-slate-800 dark:text-slate-100">
            {col.title}
          </h4>
          <ul className="space-y-2">
            {col.items.map((item, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200"
              >
                <span className={col.tone === 'brand' ? 'text-brand-500' : 'text-emerald-500'}>
                  ●
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
