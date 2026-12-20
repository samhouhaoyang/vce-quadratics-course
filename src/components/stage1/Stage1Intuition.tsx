import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { DotsToCurveLab } from './DotsToCurveLab';
import { FunctionMachineLab } from './FunctionMachineLab';
import { ParabolaPlayground } from './ParabolaPlayground';
import { RealWorldSandbox } from './RealWorldSandbox';
import { ThreeMasksLab } from './ThreeMasksLab';
import { VisualCompletingSquare } from './VisualCompletingSquare';

interface Stage1IntuitionProps {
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

export const Stage1Intuition: React.FC<Stage1IntuitionProps> = ({
  labsVisited,
  starsMap,
  onVisitLab,
  onEarnStar,
  onGoToStage2,
}) => {
  const [activeLab, setActiveLab] = useState<(typeof LABS)[number]['id']>('lab1');

  useEffect(() => {
    onVisitLab(activeLab);
  }, [activeLab, onVisitLab]);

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
        <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-secondary)' }}>
            Labs explored: {visitedCount} / {LABS.length}
          </span>
          <button type="button" className="btn-primary" onClick={onGoToStage2}>
            Ready for Step-by-Step Maths: Stage 2 <ArrowRight size={15} />
          </button>
        </div>
      </section>

      <div className="subtab-bar">
        {LABS.map((lab) => (
          <button
            key={lab.id}
            type="button"
            className={`subtab-btn ${activeLab === lab.id ? 'active' : ''}`}
            onClick={() => setActiveLab(lab.id)}
          >
            {labsVisited[lab.id] && <CheckCircle2 size={14} color="#059669" />}
            {lab.title}
          </button>
        ))}
      </div>

      {activeLab === 'lab1' && <FunctionMachineLab />}
      {activeLab === 'lab2' && <DotsToCurveLab />}
      {activeLab === 'lab3' && <RealWorldSandbox />}
      {activeLab === 'lab4' && (
        <ParabolaPlayground starsMap={starsMap} onEarnStar={onEarnStar} />
      )}
      {activeLab === 'lab5' && <ThreeMasksLab />}
      {activeLab === 'lab6' && <VisualCompletingSquare />}

      <div className="card" style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <strong>Intuition locked in?</strong>
          <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
            Move to Stage 2 for complete, zero-jump worked examples with <em>Why?</em> and{' '}
            <em>Micro-step</em> toggles.
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={onGoToStage2}>
          Go to Stage 2: Maths & Calculation <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
