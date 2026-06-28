/**
 * CycleDiagram — arranges steps evenly around a circle with curved arrows,
 * ideal for the water cycle, life cycles, rock cycle, etc.
 *
 * Falls back to a looping FlowDiagram on very small screens via CSS.
 */
import { iconFor } from './icons';
import { FlowDiagram } from './FlowDiagram';

interface CycleDiagramProps {
  steps: string[];
  className?: string;
}

export function CycleDiagram({ steps, className = '' }: CycleDiagramProps) {
  if (steps.length === 0) return null;
  // A circle needs at least 3 nodes to read well; otherwise show a flow.
  if (steps.length < 3) {
    return <FlowDiagram steps={steps} loop className={className} />;
  }

  const size = 380;
  const center = size / 2;
  const radius = 130;
  const count = steps.length;

  const points = steps.map((_, index) => {
    const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    };
  });

  return (
    <div className={`flex justify-center ${className}`}>
      {/* Circular layout for medium+ screens. */}
      <div
        className="relative hidden sm:block"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          className="absolute inset-0 text-brand-300"
          aria-hidden
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeDasharray="8 8"
            className="animate-flow-dash"
            opacity={0.6}
          />
        </svg>

        {points.map((point, index) => (
          <div
            key={`${steps[index]}-${index}`}
            className="animate-fade-in absolute flex -translate-x-1/2 -translate-y-1/2
                       flex-col items-center gap-1 rounded-2xl bg-white px-4 py-3
                       text-center shadow-card ring-1 ring-brand-100
                       dark:bg-slate-800 dark:ring-slate-700"
            style={{
              left: point.x,
              top: point.y,
              width: 130,
              animationDelay: `${index * 110}ms`,
            }}
          >
            <span className="text-3xl" aria-hidden>
              {iconFor(steps[index], index)}
            </span>
            <span className="text-base font-semibold leading-tight text-slate-800 dark:text-slate-100">
              {steps[index]}
            </span>
          </div>
        ))}

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl">
          ♻️
        </div>
      </div>

      {/* Vertical fallback on phones. */}
      <div className="sm:hidden">
        <FlowDiagram steps={steps} loop />
      </div>
    </div>
  );
}
