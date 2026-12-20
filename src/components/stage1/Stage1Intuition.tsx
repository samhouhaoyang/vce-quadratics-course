import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { MATH_COLORS } from '../../math/format';
import { DotsToCurveLab } from './DotsToCurveLab';
import { FunctionMachineLab } from './FunctionMachineLab';
import { ParabolaPlayground } from './ParabolaPlayground';
import { RealWorldSandbox } from './RealWorldSandbox';
import { ThreeMasksLab } from './ThreeMasksLab';
import { VisualCompletingSquare } from './VisualCompletingSquare';

interface Stage1IntuitionProps {
  activeLabId?: string;
  onSelectLab?: (labId: string) => void;
  labsVisited: Record<string, boolean>;
  starsMap: Record<string, boolean>;
  onVisitLab: (labId: string) => void;
  onEarnStar: (challengeId: string) => void;
  onGoToStage2: () => void;
}

const LABS = [
  { id: 'lab1', title: '1. Function & Point Test' },
  { id: 'lab2', title: '2. Dots → Lines & Parabolas' },
  { id: 'lab3', title: '3. Footy Kick Physics' },
  { id: 'lab4', title: '4. Playground & Target' },
  { id: 'lab5', title: '5. Three Masks' },
  { id: 'lab6', title: '6. Visual Square' },
] as const;

type LabId = (typeof LABS)[number]['id'];

export const Stage1Intuition: React.FC<Stage1IntuitionProps> = ({
  activeLabId,
  onSelectLab,
  labsVisited,
  starsMap,
  onVisitLab,
  onEarnStar,
  onGoToStage2,
}) => {
  const [localLab, setLocalLab] = useState<LabId>('lab1');
  const validRouteLab = LABS.some((l) => l.id === activeLabId) ? (activeLabId as LabId) : undefined;
  const activeLab = validRouteLab ?? localLab;

  const chooseLab = (id: LabId) => {
    setLocalLab(id);
    onSelectLab?.(id);
  };

  const visitedCount = LABS.filter((l) => labsVisited[l.id]).length;

  return (
    <div>
      <section className="hero-banner">
        <span className="hero-eyebrow">Stage 1 • Build Intuition (6 Interactive Labs)</span>
        <h1 className="hero-title">See How Algebra Turns Points into Parabolas</h1>
        <p className="hero-desc">
          Before memorising formulas, play with the rules directly. Discover what substituting a
          single point means, how infinitely many dots weave into a curve, and why quadratics come
          in three different algebraic masks.
        </p>

        <div className="color-legend" style={{ marginTop: '12px' }}>
          <strong style={{ color: 'var(--ink-primary)' }}>Colour Guide:</strong>
          <span className="legend-chip" style={{ color: MATH_COLORS.a }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.a }} /> a (width &amp; flip)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.b }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.b }} /> b (slope tilt)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.c }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.c }} /> c (y-intercept)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.h }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.h }} /> h (vertex x)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.k }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.k }} /> k (vertex y)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.x }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.x }} /> x-intercepts
          </span>
        </div>

        <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-secondary)' }}>
            Labs explored (interact to check off): {visitedCount} / {LABS.length}
          </span>
          <button type="button" className="btn-primary" onClick={onGoToStage2}>
            Ready for Step-by-Step Maths: Stage 2 <ArrowRight size={15} />
          </button>
        </div>
      </section>

      <div className="subtab-bar" role="tablist" aria-label="Stage 1 intuition labs">
        {LABS.map((lab) => (
          <button
            key={lab.id}
            type="button"
            role="tab"
            aria-selected={activeLab === lab.id}
            className={`subtab-btn ${activeLab === lab.id ? 'active' : ''}`}
            onClick={() => chooseLab(lab.id)}
          >
            {labsVisited[lab.id] && <CheckCircle2 size={14} color="#046C4E" />}
            {lab.title}
          </button>
        ))}
      </div>

      {activeLab === 'lab1' && <FunctionMachineLab onInteract={() => onVisitLab('lab1')} />}
      {activeLab === 'lab2' && <DotsToCurveLab onInteract={() => onVisitLab('lab2')} />}
      {activeLab === 'lab3' && <RealWorldSandbox onInteract={() => onVisitLab('lab3')} />}
      {activeLab === 'lab4' && (
        <ParabolaPlayground
          starsMap={starsMap}
          onEarnStar={onEarnStar}
          onInteract={() => onVisitLab('lab4')}
        />
      )}
      {activeLab === 'lab5' && <ThreeMasksLab onInteract={() => onVisitLab('lab5')} />}
      {activeLab === 'lab6' && <VisualCompletingSquare onInteract={() => onVisitLab('lab6')} />}

      <div className="card" style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <strong>Intuition locked in?</strong>
          <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
            Move to Stage 2 for complete, zero-jump worked examples with <em>Why?</em> and{' '}
            <em>Micro-step</em> toggles.
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={onGoToStage2}>
          Go to Stage 2: Maths &amp; Calculation <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
