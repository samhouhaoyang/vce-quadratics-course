import React, { useState } from 'react';
import { CheckCircle2, Eye, RefreshCw, Trash2 } from 'lucide-react';
import { generateSketchingQuestion } from '../../math/generators';
import { latexToPlainMath, MATH_COLORS } from '../../math/format';
import { ErrorTag, GeneratedQuestion, GraphMarker, PracticeSkillId } from '../../types/course';
import { MathDisplay } from '../common/MathText';
import { StepByStepExample } from '../common/StepByStepExample';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

interface InteractiveSketchPanelProps {
  onRecordAttempt: (
    skillId: PracticeSkillId,
    isCorrect: boolean,
    details?: {
      promptSummary: string;
      studentAnswer: string;
      expectedAnswer: string;
      questionId?: string;
      errorTag?: ErrorTag;
      assisted?: boolean;
      isRetry?: boolean;
    }
  ) => void;
}

type ToolMode = 'tp' | 'yint' | 'xint';

export const InteractiveSketchPanel: React.FC<InteractiveSketchPanelProps> = ({
  onRecordAttempt,
}) => {
  const [question, setQuestion] = useState<GeneratedQuestion>(() =>
    generateSketchingQuestion()
  );
  const [tool, setTool] = useState<ToolMode>('tp');
  const [placedTp, setPlacedTp] = useState<[number, number] | null>(null);
  const [placedYInt, setPlacedYInt] = useState<[number, number] | null>(null);
  const [placedXInts, setPlacedXInts] = useState<[number, number][]>([]);
  const [noXIntercepts, setNoXIntercepts] = useState<boolean>(false);
  const [checked, setChecked] = useState<boolean>(false);
  const [wrongChecks, setWrongChecks] = useState<number>(0);
  const [emptyWarn, setEmptyWarn] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [recorded, setRecorded] = useState<boolean>(false);

  const truth = question.sketchTruth!;

  const newChallenge = () => {
    setQuestion(generateSketchingQuestion());
    setPlacedTp(null);
    setPlacedYInt(null);
    setPlacedXInts([]);
    setNoXIntercepts(false);
    setChecked(false);
    setWrongChecks(0);
    setEmptyWarn(false);
    setShowSolution(false);
    setRecorded(false);
    setTool('tp');
  };

  const handleGridClick = (gx: number, gy: number) => {
    setChecked(false);
    setEmptyWarn(false);
    if (tool === 'tp') {
      setPlacedTp([gx, gy]);
    } else if (tool === 'yint') {
      // Snap hint: keep whatever they clicked so they see if x != 0
      setPlacedYInt([gx, gy]);
    } else {
      setNoXIntercepts(false);
      setPlacedXInts((prev) => {
        const exists = prev.some(([px, py]) => px === gx && py === gy);
        if (exists) {
          return prev.filter(([px, py]) => !(px === gx && py === gy));
        }
        return prev.length >= 2 ? [prev[1], [gx, gy]] : [...prev, [gx, gy]];
      });
    }
  };

  const tpOk = placedTp !== null && placedTp[0] === truth.h && placedTp[1] === truth.k;
  const yIntOk = placedYInt !== null && placedYInt[0] === 0 && placedYInt[1] === truth.yIntercept;

  const expectedXCoords = truth.xIntercepts.map((x) => x).sort((a, b) => a - b);
  const xIntOk =
    expectedXCoords.length === 0
      ? noXIntercepts && placedXInts.length === 0
      : !noXIntercepts &&
        placedXInts.length === expectedXCoords.length &&
        placedXInts.every(([, py]) => py === 0) &&
        expectedXCoords.every((ex) => placedXInts.some(([px]) => px === ex));

  const allCorrect = tpOk && yIntOk && xIntOk;
  const revealTrueCurve = (checked && allCorrect) || showSolution || wrongChecks >= 2;

  const firstSketchErrorTag: ErrorTag | undefined = allCorrect
    ? undefined
    : !tpOk
      ? 'sketch_tp'
      : !yIntOk
        ? 'sketch_yint'
        : 'sketch_xint';

  // Live dashed parabola through student's placed TP and one distinct non-horizontal point
  let previewCurve: { a: number; b: number; c: number; label?: string } | undefined;
  if (placedTp && !revealTrueCurve) {
    const [h, k] = placedTp;
    const candidates: [number, number][] = [];
    if (placedYInt) candidates.push(placedYInt);
    for (const pt of placedXInts) candidates.push(pt);
    const guide = candidates.find(([px, py]) => px !== h && py !== k);
    if (guide) {
      const [px, py] = guide;
      const aPrev = (py - k) / ((px - h) * (px - h));
      if (Number.isFinite(aPrev) && Math.abs(aPrev) >= 0.05 && Math.abs(aPrev) <= 20) {
        previewCurve = {
          a: aPrev,
          b: -2 * aPrev * h,
          c: aPrev * h * h + k,
          label: 'Your preview curve',
        };
      }
    }
  }

  const handleCheck = () => {
    if (!placedTp && !placedYInt && placedXInts.length === 0 && !noXIntercepts) {
      setEmptyWarn(true);
      setChecked(false);
      return;
    }
    setEmptyWarn(false);
    setChecked(true);
    if (!allCorrect) {
      setWrongChecks((w) => w + 1);
    }
    const xSummary = noXIntercepts
      ? 'none'
      : placedXInts.length > 0
        ? placedXInts.map(([px, py]) => `(${px},${py})`).join(',')
        : 'blank';
    onRecordAttempt('sketching', allCorrect, {
      promptSummary: `Sketch ${latexToPlainMath(question.promptMath)}`,
      studentAnswer: `TP:${placedTp ? `(${placedTp[0]},${placedTp[1]})` : 'blank'} Y:${placedYInt ? `(${placedYInt[0]},${placedYInt[1]})` : 'blank'} X:${xSummary}`,
      expectedAnswer: `TP (${truth.h},${truth.k}), Y (0,${truth.yIntercept}), X [${expectedXCoords.join(', ')}]`,
      questionId: question.id,
      errorTag: firstSketchErrorTag,
      assisted: showSolution,
      isRetry: recorded,
    });
    if (!recorded) setRecorded(true);
  };

  const markers: GraphMarker[] = [];
  if (placedTp) {
    markers.push({
      x: placedTp[0],
      y: placedTp[1],
      label: `Your TP (${placedTp[0]}, ${placedTp[1]})`,
      color: MATH_COLORS.k,
      kind: 'turningPoint',
    });
  }
  if (placedYInt) {
    markers.push({
      x: placedYInt[0],
      y: placedYInt[1],
      label: `Your y-int (${placedYInt[0]}, ${placedYInt[1]})`,
      color: MATH_COLORS.c,
      kind: 'yIntercept',
    });
  }
  placedXInts.forEach(([px, py]) => {
    markers.push({
      x: px,
      y: py,
      label: `Your x-int (${px}, ${py})`,
      color: MATH_COLORS.x,
      kind: 'xIntercept',
    });
  });

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
        <div>
          <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 800 }}>
            Interactive VCE Parabola Sketching (Click-to-Plot)
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' }}>
            Select each feature button below, then click directly on the grid to place the Turning
            Point, y-intercept, and any x-intercepts.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={newChallenge}>
          <RefreshCw size={14} /> New Sketch Challenge
        </button>
      </div>

      <div className="grid-asymmetric">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="card-subtle">
            <span className="badge badge-blue">VCE Sketch Target</span>
            <MathDisplay math={question.promptMath} />
          </div>

          <div className="card-subtle">
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>
              1. Pick a Marker Tool, then Click on the Grid:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className={`choice-btn ${tool === 'tp' ? 'selected' : ''}`}
                onClick={() => setTool('tp')}
              >
                <span className="swatch-shape swatch-diamond" style={{ background: MATH_COLORS.k, marginRight: '8px', verticalAlign: 'middle' }} />
                Place Turning Point{' '}
                {placedTp && (
                  <strong style={{ float: 'right', color: MATH_COLORS.k }}>
                    ({placedTp[0]}, {placedTp[1]})
                  </strong>
                )}
              </button>

              <button
                type="button"
                className={`choice-btn ${tool === 'yint' ? 'selected' : ''}`}
                onClick={() => setTool('yint')}
              >
                <span className="swatch-shape swatch-circle" style={{ background: MATH_COLORS.c, marginRight: '8px', verticalAlign: 'middle' }} />
                Place y-intercept (on the y-axis){' '}
                {placedYInt && (
                  <strong style={{ float: 'right', color: MATH_COLORS.c }}>
                    ({placedYInt[0]}, {placedYInt[1]})
                  </strong>
                )}
              </button>

              <button
                type="button"
                className={`choice-btn ${tool === 'xint' ? 'selected' : ''}`}
                onClick={() => setTool('xint')}
              >
                <span className="swatch-shape swatch-ring" style={{ borderColor: MATH_COLORS.x, marginRight: '8px', verticalAlign: 'middle' }} />
                Place x-intercept(s) (up to 2, click again to remove){' '}
                {placedXInts.length > 0 && (
                  <strong style={{ float: 'right', color: MATH_COLORS.x }}>
                    {placedXInts.map(([x, y]) => `(${x}, ${y})`).join(', ')}
                  </strong>
                )}
              </button>

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontSize: '13px',
                  fontWeight: 600,
                  marginTop: '4px',
                }}
              >
                <input
                  type="checkbox"
                  checked={noXIntercepts}
                  onChange={(e) => {
                    setNoXIntercepts(e.target.checked);
                    if (e.target.checked) setPlacedXInts([]);
                    setChecked(false);
                  }}
                />
                This parabola has NO x-intercepts (Δ &lt; 0)
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn-primary" onClick={handleCheck}>
              Check My Sketch
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowSolution((s) => !s)}
            >
              <Eye size={14} /> {showSolution ? 'Hide Working' : 'Show 4-Step Working'}
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setPlacedTp(null);
                setPlacedYInt(null);
                setPlacedXInts([]);
                setNoXIntercepts(false);
                setChecked(false);
                setEmptyWarn(false);
              }}
            >
              <Trash2 size={14} /> Clear Points
            </button>
          </div>

          {emptyWarn && (
            <div className="feedback-box warning" style={{ marginTop: 0 }}>
              Plot at least one feature on the grid (or tick "NO x-intercepts") before checking.
            </div>
          )}

          {checked && (
            <div className={`feedback-box ${allCorrect ? 'success' : 'warning'}`} style={{ marginTop: 0 }}>
              {allCorrect ? (
                <div style={{ fontWeight: 700 }}>
                  <CheckCircle2 size={16} style={{ verticalAlign: 'text-bottom', marginRight: '6px' }} />
                  Perfect VCE sketch! Every key feature is accurately placed.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px' }}>
                  <strong>Feature Checklist:</strong>
                  <div>
                    • Turning point:{' '}
                    {tpOk
                      ? '✓ Correct'
                      : !placedTp
                        ? '○ Not placed yet — pick the Turning Point tool and click (h, k).'
                        : placedTp[0] === -truth.h && truth.h !== 0 && placedTp[1] === truth.k
                          ? '✗ Placed incorrectly — your x-coordinate sign is flipped! Check inside (x - h)².'
                          : '✗ Placed incorrectly — check h = -b/(2a) and substitute back for k.'}
                  </div>
                  <div>
                    • y-intercept:{' '}
                    {yIntOk
                      ? '✓ Correct'
                      : !placedYInt
                        ? '○ Not placed yet — pick the y-intercept tool and click on the y-axis (x = 0).'
                        : placedYInt[0] !== 0
                          ? `✗ Placed incorrectly — (${placedYInt[0]}, ${placedYInt[1]}) is off the y-axis! Always set x = 0.`
                          : '✗ Placed incorrectly — check the value of y when x = 0.'}
                  </div>
                  <div>
                    • x-intercepts:{' '}
                    {xIntOk
                      ? '✓ Correct'
                      : expectedXCoords.length === 0
                        ? placedXInts.length === 0 && !noXIntercepts
                          ? '○ Not answered yet — check whether Δ < 0 (no x-intercepts).'
                          : '✗ Placed incorrectly — this parabola does not cross the x-axis (tick "NO x-intercepts").'
                        : placedXInts.length === 0 && !noXIntercepts
                          ? '○ Not placed yet — solve y = 0 and plot the x-intercept(s) on the x-axis.'
                          : placedXInts.some(([, py]) => py !== 0)
                            ? '✗ Placed incorrectly — x-intercepts must sit ON the x-axis where y = 0.'
                            : '✗ Placed incorrectly — check all solutions to y = 0.'}
                  </div>
                  {!revealTrueCurve && wrongChecks === 1 && (
                    <div style={{ marginTop: '4px', fontStyle: 'italic' }}>
                      Adjust your points and try again — the true curve stays hidden until you nail it or try twice!
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div>
          <SvgParabolaGraph
            a={truth.a}
            b={truth.b}
            c={truth.c}
            xMin={-7}
            xMax={7}
            yMin={-10}
            yMax={10}
            showMainCurve={revealTrueCurve}
            previewCurve={previewCurve}
            highlightVertex={checked && allCorrect}
            highlightYIntercept={checked && allCorrect}
            highlightXIntercepts={checked && allCorrect}
            showAxisOfSymmetry={checked && allCorrect}
            extraPoints={markers}
            onGridClick={handleGridClick}
            caption={
              revealTrueCurve
                ? 'Solid blue curve shows the true parabola against your plotted points.'
                : previewCurve
                  ? 'Dashed line previews the parabola passing through your plotted Turning Point and guide point!'
                  : 'Plot your Turning Point plus one more point to preview a live dashed curve.'
            }
          />
        </div>
      </div>

      {showSolution && (
        <div style={{ marginTop: '16px' }}>
          <StepByStepExample
            key={question.id}
            initialRevealAll
            example={{
              id: `sk-sol-${question.id}`,
              title: '4-Step Sketch Solution',
              subtitle: 'Complete VCE sketching steps.',
              prompt: question.prompt,
              promptMath: question.promptMath,
              steps: question.steps,
              finalAnswerMath: question.finalAnswerMath,
            }}
          />
        </div>
      )}
    </div>
  );
};
