import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { STAGE2_MODULES } from '../../data/stage2Data';
import { MATH_COLORS } from '../../math/format';
import { FadedExampleCard } from '../common/FadedExampleCard';
import { MathDisplay, RichMathText } from '../common/MathText';
import { StepByStepExample } from '../common/StepByStepExample';
import { DiscriminantExplorer } from './DiscriminantExplorer';
import { MethodDecisionMap } from './MethodDecisionMap';

interface Stage2UnderstandingProps {
  activeModuleId?: string;
  onSelectModule?: (id: string) => void;
  modulesViewed: Record<string, boolean>;
  fadedPassed: Record<string, boolean>;
  onViewModule: (id: string) => void;
  onPassFaded: (id: string) => void;
  onFadedEvent?: (id: string, event: 'wrong' | 'hint' | 'solution') => void;
  onGoToStage3: () => void;
}

const DERIVATION_STEPS = [
  {
    label: '1. Divide every term by a (so x² has coefficient 1)',
    math: 'ax^2 + bx + c = 0 \\implies x^2 + \\frac{b}{a}x + \\frac{c}{a} = 0',
    note: 'Remember $a \\neq 0$ for any quadratic, so dividing by $a$ is always legal.',
  },
  {
    label: '2. Move the constant term to the right-hand side',
    math: 'x^2 + \\frac{b}{a}x = -\\frac{c}{a}',
    note: 'Now the left side only contains $x$ terms, ready to complete the square.',
  },
  {
    label: '3. Add (half of b/a)² to BOTH sides',
    math: 'x^2 + \\frac{b}{a}x + \\left(\\frac{b}{2a}\\right)^2 = -\\frac{c}{a} + \\frac{b^2}{4a^2}',
    note: 'Half of $\\frac{b}{a}$ is $\\frac{b}{2a}$. Squaring both top and bottom gives $\\frac{b^2}{4a^2}$.',
  },
  {
    label: '4. Factorise the LHS & combine RHS over common denominator 4a²',
    math: '\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{-4ac + b^2}{4a^2} = \\frac{b^2 - 4ac}{4a^2}',
    note: 'Multiply $-\\frac{c}{a}$ by $\\frac{4a}{4a}$ so both fractions share denominator $4a^2$. Notice $\\Delta = b^2 - 4ac$ appears!',
  },
  {
    label: '5. Take ±√ of both sides',
    math: 'x + \\frac{b}{2a} = \\pm \\frac{\\sqrt{b^2 - 4ac}}{2a}',
    note: 'Because $\\sqrt{4a^2} = 2|a|$ and the $\\pm$ sign already includes both signs, the denominator simplifies to $2a$.',
  },
  {
    label: '6. Subtract b/(2a) to isolate x (and spot the axis of symmetry!)',
    math: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} = \\underbrace{-\\frac{b}{2a}}_{\\text{axis } h} \\;\\pm\\; \\underbrace{\\frac{\\sqrt{\\Delta}}{2a}}_{\\text{equal distance each side}}',
    note: 'The midpoint of the two roots is always $h = -\\frac{b}{2a}$ — proving why the turning point sits dead-centre between the $x$-intercepts!',
  },
];

export const Stage2Understanding: React.FC<Stage2UnderstandingProps> = ({
  activeModuleId,
  onSelectModule,
  modulesViewed,
  fadedPassed,
  onViewModule,
  onPassFaded,
  onFadedEvent,
  onGoToStage3,
}) => {
  const [localModId, setLocalModId] = useState<string>(STAGE2_MODULES[0].id);
  const [showDerivation, setShowDerivation] = useState(false);

  const isValidProp =
    !!activeModuleId && STAGE2_MODULES.some((m) => m.id === activeModuleId);
  const activeModId = isValidProp ? activeModuleId! : localModId;

  const selectModule = (id: string) => {
    setLocalModId(id);
    onSelectModule?.(id);
    onViewModule(id);
  };

  const activeModule =
    STAGE2_MODULES.find((m) => m.id === activeModId) ?? STAGE2_MODULES[0];

  const scrollTopSmooth = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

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

      <div className="subtab-bar" role="tablist" aria-label="Stage 2 modules">
        {STAGE2_MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={m.id === activeModId}
            className={`subtab-btn ${m.id === activeModId ? 'active' : ''}`}
            onClick={() => selectModule(m.id)}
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
      {activeModule.id === 'm4-discriminant-formula' && (
        <>
          <DiscriminantExplorer />

          <div className="card" style={{ marginBottom: '20px' }}>
            <button
              type="button"
              className="btn-ghost"
              style={{
                width: '100%',
                justifyContent: 'space-between',
                padding: '6px 4px',
                fontSize: '15px',
                fontWeight: 800,
                color: 'var(--ink-primary)',
              }}
              aria-expanded={showDerivation}
              onClick={() => {
                onViewModule(activeModId);
                setShowDerivation((prev) => !prev);
              }}
            >
              <span>
                Where Does the Quadratic Formula Come From? (Zero-Jump Derivation + h = -b/(2a))
              </span>
              {showDerivation ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {showDerivation && (
              <div style={{ marginTop: '12px' }}>
                <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                  The Quadratic Formula is not magic — it is simply completing the square on{' '}
                  <RichMathText text="$ax^2 + bx + c = 0$" /> once and for all:
                </p>
                <div className="step-list">
                  {DERIVATION_STEPS.map((st) => (
                    <div key={st.label} className="step-item">
                      <div className="step-item-head">
                        <span className="step-num-badge">{st.label}</span>
                      </div>
                      <div className="step-math-box">
                        <MathDisplay math={st.math} />
                      </div>
                      <p className="step-explanation">
                        <RichMathText text={st.note} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
      {activeModule.id === 'm5-sketching-apps' && <MethodDecisionMap />}

      {/* Worked Examples */}
      {activeModule.examples.map((ex) => (
        <StepByStepExample
          key={ex.id}
          example={ex}
          onInteract={() => onViewModule(activeModId)}
        />
      ))}

      {/* Guided Faded Example */}
      <FadedExampleCard
        key={activeModule.fadedExample.id}
        faded={activeModule.fadedExample}
        passed={!!fadedPassed[activeModule.fadedExample.id]}
        onPass={onPassFaded}
        onFadedEvent={onFadedEvent}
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
                selectModule(STAGE2_MODULES[activeModule.number].id);
                scrollTopSmooth();
              }}
            >
              Next Module <ArrowRight size={15} />
            </button>
          </>
        ) : (
          <>
            <div>
              <strong>All {STAGE2_MODULES.length} Stage 2 Modules Covered!</strong>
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
