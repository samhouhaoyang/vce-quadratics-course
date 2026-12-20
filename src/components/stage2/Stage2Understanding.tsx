import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { STAGE2_MODULES } from '../../data/stage2Data';
import { MATH_COLORS } from '../../math/format';
import { FadedExampleCard } from '../common/FadedExampleCard';
import { RichMathText } from '../common/MathText';
import { StepByStepExample } from '../common/StepByStepExample';
import { DiscriminantExplorer } from './DiscriminantExplorer';
import { MethodDecisionMap } from './MethodDecisionMap';

interface Stage2UnderstandingProps {
  modulesViewed: Record<string, boolean>;
  fadedPassed: Record<string, boolean>;
  onViewModule: (id: string) => void;
  onPassFaded: (id: string) => void;
  onGoToStage3: () => void;
}

export const Stage2Understanding: React.FC<Stage2UnderstandingProps> = ({
  modulesViewed,
  fadedPassed,
  onViewModule,
  onPassFaded,
  onGoToStage3,
}) => {
  const [activeModId, setActiveModId] = useState<string>(STAGE2_MODULES[0].id);

  useEffect(() => {
    onViewModule(activeModId);
  }, [activeModId, onViewModule]);

  const activeModule =
    STAGE2_MODULES.find((m) => m.id === activeModId) ?? STAGE2_MODULES[0];

  return (
    <div>
      <section className="hero-banner">
        <span className="hero-eyebrow">Stage 2 • Mathematical Understanding & Calculation</span>
        <h1 className="hero-title">Zero-Jump Algebra With Every Graph Connection Shown</h1>
        <p className="hero-desc">
          Work through each topic in its natural order. Reveal steps one line at a time, and open{' '}
          <strong>Why?</strong>, <strong>Micro-steps</strong>, or <strong>Common Trap</strong>{' '}
          whenever any arithmetic move feels sudden.
        </p>

        <div className="color-legend" style={{ marginTop: '14px' }}>
          <span style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>Colour Guide:</span>
          <span className="legend-chip" style={{ color: MATH_COLORS.a }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.a }} /> a (width & flip)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.b }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.b }} /> b (slope tilt)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.c }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.c }} /> c (y-intercept)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.h }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.h }} /> h (vertex x / axis)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.k }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.k }} /> k (vertex y)
          </span>
          <span className="legend-chip" style={{ color: MATH_COLORS.x }}>
            <span className="legend-dot" style={{ background: MATH_COLORS.x }} /> x-intercepts / roots
          </span>
        </div>
      </section>

      <div className="subtab-bar">
        {STAGE2_MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`subtab-btn ${m.id === activeModId ? 'active' : ''}`}
            onClick={() => setActiveModId(m.id)}
          >
            {fadedPassed[m.fadedExample.id] ? (
              <CheckCircle2 size={14} color="#059669" />
            ) : modulesViewed[m.id] ? (
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: 'var(--accent-primary)',
                }}
              />
            ) : null}
            {m.shortTitle}
          </button>
        ))}
      </div>

      {/* Module Intro */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
          Module {activeModule.number} of {STAGE2_MODULES.length}
        </div>
        <h2 style={{ margin: '4px 0 8px', fontSize: '21px', fontWeight: 800 }}>
          {activeModule.title}
        </h2>
        <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)', fontSize: '14.5px' }}>
          <RichMathText text={activeModule.overview} />
        </p>

        <div className="card-subtle">
          <strong style={{ fontSize: '13.5px' }}>Key Principles in This Module:</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: '18px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
            {activeModule.keyTakeaways.map((kt, i) => (
              <li key={i} style={{ marginBottom: '4px' }}>
                <RichMathText text={kt} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Module-specific interactive tools */}
      {activeModule.id === 'm4-discriminant-formula' && <DiscriminantExplorer />}
      {activeModule.id === 'm5-sketching-apps' && <MethodDecisionMap />}

      {/* Worked Examples */}
      {activeModule.examples.map((ex) => (
        <StepByStepExample key={ex.id} example={ex} />
      ))}

      {/* Guided Faded Example */}
      <FadedExampleCard
        key={activeModule.fadedExample.id}
        faded={activeModule.fadedExample}
        passed={!!fadedPassed[activeModule.fadedExample.id]}
        onPass={onPassFaded}
      />

      {/* Navigation between modules / Stage 3 */}
      <div
        className="card"
        style={{
          marginTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        {activeModule.number < STAGE2_MODULES.length ? (
          <>
            <div>
              <strong>Finished Module {activeModule.number}?</strong>
              <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                Continue naturally to Module {activeModule.number + 1}:{' '}
                {STAGE2_MODULES[activeModule.number].title}.
              </div>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setActiveModId(STAGE2_MODULES[activeModule.number].id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Next Module <ArrowRight size={15} />
            </button>
          </>
        ) : (
          <>
            <div>
              <strong>All 5 Stage 2 Modules Covered!</strong>
              <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                Head to Stage 3 for infinite procedural practice, Spot the Mistake, interactive
                sketching, and your shareable tutor report.
              </div>
            </div>
            <button type="button" className="btn-primary" onClick={onGoToStage3}>
              Start Stage 3: Practice Hub <ArrowRight size={15} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
