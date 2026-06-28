/**
 * PlanetSystemDiagram — a Sun with planets on concentric orbits.
 * The first step is treated as the Sun (centre); the rest orbit outward.
 */
interface PlanetSystemDiagramProps {
  steps: string[];
  className?: string;
}

const PLANET_COLORS = [
  '#9ca3af', // Mercury – grey
  '#eab308', // Venus – yellow
  '#3b82f6', // Earth – blue
  '#ef4444', // Mars – red
  '#f97316', // Jupiter – orange
  '#d6b370', // Saturn – tan
  '#22d3ee', // Uranus – cyan
  '#6366f1', // Neptune – indigo
];

export function PlanetSystemDiagram({ steps, className = '' }: PlanetSystemDiagramProps) {
  if (steps.length === 0) return null;

  const [sun, ...planets] = steps;
  const size = 420;
  const center = size / 2;
  const maxRadius = 180;
  const step = planets.length > 0 ? maxRadius / (planets.length + 0.5) : 0;

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      <div
        className="relative hidden sm:block"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="absolute inset-0" aria-hidden>
          {planets.map((_, index) => {
            const r = step * (index + 1.2);
            return (
              <circle
                key={index}
                cx={center}
                cy={center}
                r={r}
                fill="none"
                stroke="currentColor"
                className="text-slate-300 dark:text-slate-600"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
            );
          })}
        </svg>

        {/* Sun */}
        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-full text-4xl shadow-soft"
            style={{ background: 'radial-gradient(circle at 35% 35%, #fde68a, #f59e0b)' }}
          >
            ☀️
          </div>
          <span className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">
            {sun}
          </span>
        </div>

        {/* Planets along the top of each orbit. */}
        {planets.map((planet, index) => {
          const r = step * (index + 1.2);
          return (
            <div
              key={`${planet}-${index}`}
              className="animate-fade-in absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              style={{
                left: center,
                top: center - r,
                animationDelay: `${index * 120}ms`,
              }}
            >
              <span
                className="h-6 w-6 rounded-full shadow"
                style={{ backgroundColor: PLANET_COLORS[index % PLANET_COLORS.length] }}
              />
              <span className="mt-1 whitespace-nowrap text-xs font-semibold text-slate-700 dark:text-slate-200">
                {planet}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile: simple list with coloured dots. */}
      <div className="flex flex-col items-center gap-2 sm:hidden">
        <div className="flex items-center gap-2 text-lg font-bold">
          <span className="text-3xl">☀️</span> {sun}
        </div>
        {planets.map((planet, index) => (
          <div key={planet} className="flex items-center gap-2 text-base font-semibold">
            <span
              className="h-4 w-4 rounded-full"
              style={{ backgroundColor: PLANET_COLORS[index % PLANET_COLORS.length] }}
            />
            {planet}
          </div>
        ))}
      </div>
    </div>
  );
}
