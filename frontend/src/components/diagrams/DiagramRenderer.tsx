/**
 * DiagramRenderer — maps a `visual_type` + `visual_data` onto the matching
 * reusable diagram component. Unknown types and missing data degrade
 * gracefully to a generic flow so the board always shows *something*.
 */
import type { VisualData } from '@/types';
import { FlowDiagram } from './FlowDiagram';
import { CycleDiagram } from './CycleDiagram';
import { FoodChainDiagram } from './FoodChainDiagram';
import { ElectricCircuitDiagram } from './ElectricCircuitDiagram';
import { PlanetSystemDiagram } from './PlanetSystemDiagram';
import { ComparisonDiagram } from './ComparisonDiagram';

interface DiagramRendererProps {
  visualType: string;
  visualData: VisualData;
  className?: string;
}

/** Pull a clean list of step strings from arbitrary visual data. */
function extractSteps(data: VisualData): string[] {
  const raw = Array.isArray(data?.steps) ? data.steps : [];
  return raw.map((s) => String(s).trim()).filter(Boolean);
}

export function DiagramRenderer({
  visualType,
  visualData,
  className = '',
}: DiagramRendererProps) {
  const steps = extractSteps(visualData);
  const type = (visualType || 'flow').toLowerCase();

  if (steps.length === 0 && type !== 'comparison' && type !== 'electric_circuit') {
    return (
      <p className="text-center text-slate-400">No diagram available for this topic.</p>
    );
  }

  switch (type) {
    case 'food_chain':
      return <FoodChainDiagram steps={steps} className={className} />;
    case 'electric_circuit':
      return <ElectricCircuitDiagram steps={steps} className={className} />;
    case 'planet_system':
      return <PlanetSystemDiagram steps={steps} className={className} />;
    case 'water_cycle':
    case 'cycle':
      return <CycleDiagram steps={steps} className={className} />;
    case 'comparison':
      return <ComparisonDiagram data={visualData} steps={steps} className={className} />;
    case 'photosynthesis':
    case 'flow':
    default:
      return <FlowDiagram steps={steps} className={className} />;
  }
}
