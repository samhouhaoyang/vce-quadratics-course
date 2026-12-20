import React, { useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  ChevronRight,
  Eye,
  HelpCircle,
  ListChecks,
  RotateCcw,
} from 'lucide-react';
import { WorkedExample } from '../../types/course';
import { MathDisplay, RichMathText } from './MathText';
import { SvgParabolaGraph } from './SvgParabolaGraph';

interface StepByStepExampleProps {
  example: WorkedExample;
  initialRevealAll?: boolean;
  onInteract?: () => void;
}

export const StepByStepExample: React.FC<StepByStepExampleProps> = ({
  example,
  initialRevealAll = false,
  onInteract,
}) => {
  const [revealedCount, setRevealedCount] = useState<number>(
    initialRevealAll ? example.steps.length : 1
  );
  const [peekGraph, setPeekGraph] = useState(false);
  const [openWhy, setOpenWhy] = useState<Record<string, boolean>>({});
  const [openMicro, setOpenMicro] = useState<Record<string, boolean>>({});
  const [openTrap, setOpenTrap] = useState<Record<string, boolean>>({});
  const [showCas, setShowCas] = useState(false);

  const toggleMap = (
    setter: React.Dispatch<React.SetStateAction<Record<string, boolean>>>,
    id: string
  ) => {
    onInteract?.();
    setter((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allRevealed = revealedCount >= example.steps.length;
  const showGraphDetails = allRevealed || peekGraph;

  return (
    <article className="example-card">
      <div className="example-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>{example.title}</h3>
            {example.badge && (
              <span
                className={`badge ${
                  example.badge.includes('Exam 1') ? 'badge-blue' : 'badge-purple'
                }`}
              >
                {example.badge}
              </span>
            )}
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
            {example.subtitle}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {!allRevealed && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onInteract?.();
                setRevealedCount((c) => Math.min(example.steps.length, c + 1));
              }}
            >
              Next Step ({revealedCount}/{example.steps.length})
              <ChevronRight size={15} />
            </button>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onInteract?.();
              setRevealedCount(allRevealed ? 1 : example.steps.length);
            }}
          >
            {allRevealed ? (
              <>
                <RotateCcw size={14} /> Collapse to Step 1
              </>
            ) : (
              <>
                <Eye size={14} /> Show All Steps
              </>
            )}
          </button>
        </div>
      </div>

      <div className="example-body">
        <div
          className={example.graph ? 'grid-asymmetric' : undefined}
          style={!example.graph ? { display: 'block' } : undefined}
        >
          <div>
            <div className="card-subtle" style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>
                <RichMathText text={example.prompt} />
              </div>
              {example.promptMath && <MathDisplay math={example.promptMath} />}
            </div>

            <div className="step-list">
              {example.steps.slice(0, revealedCount).map((step, idx) => {
                const isWhyOpen = !!openWhy[step.id];
                const isMicroOpen = !!openMicro[step.id];
                const isTrapOpen = !!openTrap[step.id];

                return (
                  <div key={step.id} className="step-item">
                    <div className="step-item-head">
                      <span className="step-num-badge">
                        Step {idx + 1}: {step.title}
                      </span>
                    </div>

                    <div className="step-math-box">
                      <MathDisplay math={step.math} />
                    </div>

                    <p className="step-explanation">
                      <RichMathText text={step.explanation} />
                    </p>

                    {(step.why || (step.microSteps && step.microSteps.length > 0) || step.trap) && (
                      <div className="step-toggles">
                        {step.why && (
                          <button
                            type="button"
                            className={`toggle-pill why ${isWhyOpen ? 'open' : ''}`}
                            aria-expanded={isWhyOpen}
                            onClick={() => toggleMap(setOpenWhy, step.id)}
                          >
                            <HelpCircle size={13} />
                            Why?
                          </button>
                        )}
                        {step.microSteps && step.microSteps.length > 0 && (
                          <button
                            type="button"
                            className={`toggle-pill micro ${isMicroOpen ? 'open' : ''}`}
                            aria-expanded={isMicroOpen}
                            onClick={() => toggleMap(setOpenMicro, step.id)}
                          >
                            <ListChecks size={13} />
                            Micro-steps ({step.microSteps.length})
                          </button>
                        )}
                        {step.trap && (
                          <button
                            type="button"
                            className={`toggle-pill trap ${isTrapOpen ? 'open' : ''}`}
                            aria-expanded={isTrapOpen}
                            onClick={() => toggleMap(setOpenTrap, step.id)}
                          >
                            <AlertTriangle size={13} />
                            Common Trap
                          </button>
                        )}
                      </div>
                    )}

                    {isWhyOpen && step.why && (
                      <div className="drawer-box why">
                        <strong>Why do this? </strong>
                        <RichMathText text={step.why} />
                      </div>
                    )}

                    {isMicroOpen && step.microSteps && (
                      <div className="drawer-box micro">
                        <strong>Zero-Jump Breakdown:</strong>
                        <ol className="micro-list">
                          {step.microSteps.map((m, mIdx) => (
                            <li key={mIdx}>
                              <RichMathText text={m} />
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {isTrapOpen && step.trap && (
                      <div className="drawer-box trap">
                        <strong>Watch out: </strong>
                        <RichMathText text={step.trap} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {allRevealed && (
              <div className="feedback-box success" style={{ marginTop: '14px' }}>
                <strong>Final Result:</strong>
                <MathDisplay math={example.finalAnswerMath} />
              </div>
            )}

            {example.casTip && (
              <div style={{ marginTop: '12px' }}>
                <button
                  type="button"
                  className="btn-ghost"
                  aria-expanded={showCas}
                  onClick={() => {
                    onInteract?.();
                    setShowCas((s) => !s);
                  }}
                >
                  <Calculator size={14} />
                  {showCas ? 'Hide VCE CAS Check Tip' : 'Show VCE CAS Check Tip'}
                </button>
                {showCas && (
                  <div className="drawer-box why" style={{ marginTop: '6px' }}>
                    <RichMathText text={example.casTip} />
                  </div>
                )}
              </div>
            )}
          </div>

          {example.graph && (
            <div>
              {!allRevealed && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px',
                    fontSize: '12.5px',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <span>
                    {peekGraph
                      ? 'Peeking at final markers.'
                      : 'Finish all steps to reveal key point labels.'}
                  </span>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ fontSize: '12.5px', padding: '4px 10px' }}
                    aria-expanded={peekGraph}
                    onClick={() => {
                      onInteract?.();
                      setPeekGraph((p) => !p);
                    }}
                  >
                    <Eye size={13} />
                    {peekGraph ? 'Hide labels' : 'Peek final graph'}
                  </button>
                </div>
              )}
              <SvgParabolaGraph
                {...example.graph}
                highlightVertex={showGraphDetails ? example.graph.highlightVertex : false}
                highlightXIntercepts={showGraphDetails ? example.graph.highlightXIntercepts : false}
                highlightYIntercept={showGraphDetails ? example.graph.highlightYIntercept : false}
                showAxisOfSymmetry={showGraphDetails ? example.graph.showAxisOfSymmetry : false}
                caption={
                  showGraphDetails
                    ? example.graph.caption
                    : 'Reveal all steps (or click "Peek final graph") to inspect the exact labelled key points.'
                }
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
