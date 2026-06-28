/**
 * ElectricCircuitDiagram — a simple series circuit drawn in SVG with a battery,
 * switch and bulb, plus an animated "current" flowing around the loop.
 *
 * Labels are taken from `steps` where available so the model can rename the
 * components (e.g. "Cell", "Key", "LED").
 */
interface ElectricCircuitDiagramProps {
  steps: string[];
  className?: string;
}

function labelAt(steps: string[], match: RegExp, fallback: string): string {
  return steps.find((s) => match.test(s)) ?? fallback;
}

export function ElectricCircuitDiagram({
  steps,
  className = '',
}: ElectricCircuitDiagramProps) {
  const batteryLabel = labelAt(steps, /battery|cell/i, 'Battery');
  const switchLabel = labelAt(steps, /switch|key/i, 'Switch');
  const bulbLabel = labelAt(steps, /bulb|lamp|light|led/i, 'Bulb');

  return (
    <div className={`flex justify-center ${className}`}>
      <svg
        viewBox="0 0 360 240"
        className="w-full max-w-lg"
        role="img"
        aria-label={`Electric circuit with ${batteryLabel}, ${switchLabel} and ${bulbLabel}`}
      >
        {/* Wire loop */}
        <rect
          x="40"
          y="40"
          width="280"
          height="160"
          rx="14"
          fill="none"
          className="text-slate-400 dark:text-slate-500"
          stroke="currentColor"
          strokeWidth="4"
        />

        {/* Animated current dots travelling clockwise around the loop */}
        <rect
          x="40"
          y="40"
          width="280"
          height="160"
          rx="14"
          fill="none"
          className="text-amber-400"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray="2 18"
          strokeLinecap="round"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="0"
            to="-200"
            dur="2.5s"
            repeatCount="indefinite"
          />
        </rect>

        {/* Battery (top edge) */}
        <g transform="translate(150,40)">
          <line x1="0" y1="-14" x2="0" y2="14" stroke="#1e293b" strokeWidth="4" />
          <line x1="16" y1="-8" x2="16" y2="8" stroke="#1e293b" strokeWidth="8" />
          <rect x="-10" y="-30" width="40" height="14" fill="#fff" opacity="0" />
        </g>
        <text x="170" y="26" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200" fontSize="16" fontWeight="700">
          🔋 {batteryLabel}
        </text>

        {/* Switch (right edge) */}
        <g transform="translate(320,120)">
          <circle cx="0" cy="-22" r="4" fill="#1e293b" />
          <circle cx="0" cy="22" r="4" fill="#1e293b" />
          <line x1="0" y1="-22" x2="14" y2="14" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
        </g>
        <text x="318" y="125" textAnchor="end" className="fill-slate-700 dark:fill-slate-200" fontSize="16" fontWeight="700">
          🎚️ {switchLabel}
        </text>

        {/* Bulb (bottom edge) */}
        <g transform="translate(180,200)">
          <circle cx="0" cy="0" r="22" fill="#fde68a" stroke="#f59e0b" strokeWidth="3">
            <animate attributeName="opacity" values="0.5;1;0.5" dur="2.5s" repeatCount="indefinite" />
          </circle>
          <line x1="-10" y1="-10" x2="10" y2="10" stroke="#f59e0b" strokeWidth="3" />
          <line x1="10" y1="-10" x2="-10" y2="10" stroke="#f59e0b" strokeWidth="3" />
        </g>
        <text x="180" y="234" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200" fontSize="16" fontWeight="700">
          💡 {bulbLabel}
        </text>
      </svg>
    </div>
  );
}
