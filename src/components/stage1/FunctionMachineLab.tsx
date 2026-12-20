import React, { useState } from 'react';
import { CheckCircle2, Plus, Sparkles, Trash2, XCircle } from 'lucide-react';
import { evalQuadratic } from '../../math/algebra';
import { formatQuadraticExpanded, MATH_COLORS } from '../../math/format';
import { GraphMarker } from '../../types/course';
import { MathDisplay, MathInline } from '../common/MathText';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

interface RuleOption {
  id: string;
  label: string;
  a: number;
  b: number;
  c: number;
  kind: 'linear' | 'quadratic';
  math: string;
}

const RULES: RuleOption[] = [
  {
    id: 'r1',
    label: 'Quadratic: y = x² - 2x - 3',
    a: 1,
    b: -2,
    c: -3,
    kind: 'quadratic',
    math: formatQuadraticExpanded(1, -2, -3, { colorCoded: true }),
  },
  {
    id: 'r2',
    label: 'Basic Parabola: y = x²',
    a: 1,
    b: 0,
    c: 0,
    kind: 'quadratic',
    math: formatQuadraticExpanded(1, 0, 0, { colorCoded: true }),
  },
  {
    id: 'r3',
    label: 'Upside-Down: y = -x² + 4',
    a: -1,
    b: 0,
    c: 4,
    kind: 'quadratic',
    math: formatQuadraticExpanded(-1, 0, 4, { colorCoded: true }),
  },
  {
    id: 'r4',
    label: 'Linear Comparison: y = 2x - 1',
    a: 0,
    b: 2,
    c: -1,
    kind: 'linear',
    math: 'y = 2x - 1',
  },
];

interface FunctionMachineLabProps {
  onInteract?: () => void;
}

export const FunctionMachineLab: React.FC<FunctionMachineLabProps> = ({ onInteract }) => {
  const [ruleId, setRuleId] = useState<string>('r1');
  const [stepTab, setStepTab] = useState<'machine' | 'tester'>('machine');
  const [inputX, setInputX] = useState<number>(-2);
  const [plottedXs, setPlottedXs] = useState<number[]>([]);
  const [showCurve, setShowCurve] = useState<boolean>(false);
  const [testXStr, setTestXStr] = useState<string>('2');
  const [testYStr, setTestYStr] = useState<string>('-3');

  const rule = RULES.find((r) => r.id === ruleId) ?? RULES[0];
  const outputY = evalQuadratic(rule.a, rule.b, rule.c, inputX);

  const clampInt = (raw: string, min: number, max: number, fallback: number): number => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  };

  const testPt: [number, number] = [
    clampInt(testXStr, -6, 6, 0),
    clampInt(testYStr, -9, 9, 0),
  ];

  const buildSubstitutionSteps = (x: number) => {
    const xSq = x * x;
    const aTerm = rule.a * xSq;
    const bTerm = rule.b * x;

    const subParts: string[] = [];
    if (rule.a !== 0) {
      const aPrefix = rule.a === 1 ? '' : rule.a === -1 ? '-' : `${rule.a}`;
      subParts.push(`${aPrefix}(${x})^2`);
    }
    if (rule.b !== 0) {
      subParts.push(
        subParts.length === 0
          ? `${rule.b}(${x})`
          : rule.b > 0
            ? `+ ${rule.b}(${x})`
            : `- ${Math.abs(rule.b)}(${x})`
      );
    }
    if (rule.c !== 0 || subParts.length === 0) {
      subParts.push(
        subParts.length === 0 ? `${rule.c}` : rule.c > 0 ? `+ ${rule.c}` : `- ${Math.abs(rule.c)}`
      );
    }

    const sqParts: string[] = [];
    if (rule.a !== 0) {
      const aPrefix = rule.a === 1 ? '' : rule.a === -1 ? '-' : `${rule.a}`;
      sqParts.push(`${aPrefix}(${xSq})`);
    }
    if (rule.b !== 0) {
      sqParts.push(
        sqParts.length === 0
          ? `${rule.b}(${x})`
          : rule.b > 0
            ? `+ ${rule.b}(${x})`
            : `- ${Math.abs(rule.b)}(${x})`
      );
    }
    if (rule.c !== 0 || sqParts.length === 0) {
      sqParts.push(
        sqParts.length === 0 ? `${rule.c}` : rule.c > 0 ? `+ ${rule.c}` : `- ${Math.abs(rule.c)}`
      );
    }

    const evalParts: string[] = [];
    if (rule.a !== 0) evalParts.push(`${aTerm}`);
    if (rule.b !== 0) {
      evalParts.push(
        evalParts.length === 0
          ? `${bTerm}`
          : bTerm >= 0
            ? `+ ${bTerm}`
            : `- ${Math.abs(bTerm)}`
      );
    }
    if (rule.c !== 0 || evalParts.length === 0) {
      evalParts.push(
        evalParts.length === 0 ? `${rule.c}` : rule.c > 0 ? `+ ${rule.c}` : `- ${Math.abs(rule.c)}`
      );
    }

    return {
      substituted: `y = ${subParts.join(' ')}`,
      squared: `y = ${sqParts.join(' ')}`,
      evaluated: `y = ${evalParts.join(' ')} = ${outputY}`,
    };
  };

  const subSteps = buildSubstitutionSteps(inputX);

  const addCurrentPoint = () => {
    onInteract?.();
    setPlottedXs((prev) =>
      prev.includes(inputX) ? prev : [...prev, inputX].sort((u, v) => u - v)
    );
  };

  const plotAllIntegers = () => {
    onInteract?.();
    setPlottedXs([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
  };

  // Point membership test (LHS vs RHS)
  const testRhs = evalQuadratic(rule.a, rule.b, rule.c, testPt[0]);
  const testLhs = testPt[1];
  const isPointOnCurve = Math.abs(testLhs - testRhs) < 1e-6;

  const markers: GraphMarker[] = [];
  plottedXs.forEach((px) => {
    const py = evalQuadratic(rule.a, rule.b, rule.c, px);
    if (stepTab === 'tester' && px === testPt[0] && py === testPt[1]) {
      return; // Avoid duplicate dot/label under active test point
    }
    markers.push({
      x: px,
      y: py,
      label: `(${px}, ${py})`,
      color: px === inputX && stepTab === 'machine' ? MATH_COLORS.x : MATH_COLORS.h,
      kind: 'point',
    });
  });

  if (stepTab === 'machine' && !plottedXs.includes(inputX)) {
    markers.push({
      x: inputX,
      y: outputY,
      label: `Next (${inputX}, ${outputY})`,
      color: MATH_COLORS.x,
      kind: 'xIntercept',
    });
  }

  if (stepTab === 'tester') {
    markers.push({
      x: testPt[0],
      y: testPt[1],
      label: `Test (${testPt[0]}, ${testPt[1]})`,
      color: isPointOnCurve ? MATH_COLORS.c : '#B91C1C',
      kind: isPointOnCurve ? 'point' : 'offCurve',
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="card">
        <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 800 }}>
          Lab 1: What Is a Function? Algebra Rule ↔ Single Graph Dot
        </h3>
        <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)', fontSize: '14.5px' }}>
          A <strong>function</strong> (often written <MathInline math="f(x)" /> or{' '}
          <MathInline math="y" />) is a predictable number machine: feed in any{' '}
          <MathInline math="x" />-value, follow the rule step by step, and get{' '}
          <strong>exactly one</strong> <MathInline math="y" />-value out. Together,{' '}
          <MathInline math="(x, y)" /> is one dot on the plane.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          {RULES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`choice-btn ${rule.id === r.id ? 'selected' : ''}`}
              style={{ width: 'auto' }}
              onClick={() => {
                onInteract?.();
                setRuleId(r.id);
                setTestXStr('1');
                setTestYStr(String(evalQuadratic(r.a, r.b, r.c, 1)));
              }}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="grid-asymmetric">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`subtab-btn ${stepTab === 'machine' ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-subtle)' }}
                onClick={() => {
                  onInteract?.();
                  setStepTab('machine');
                }}
              >
                Step A: Input → Plot Dots
              </button>
              <button
                type="button"
                className={`subtab-btn ${stepTab === 'tester' ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-subtle)' }}
                onClick={() => {
                  onInteract?.();
                  setStepTab('tester');
                }}
              >
                Step B: Test Any Point (LHS = RHS)
              </button>
            </div>

            {stepTab === 'machine' ? (
              <>
                <div className="card-subtle">
                  <MathDisplay math={rule.math} />
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(56px, 1fr))',
                      gap: '6px',
                      margin: '10px 0',
                    }}
                  >
                    {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((xVal) => (
                      <button
                        key={xVal}
                        type="button"
                        className="symbol-chip"
                        style={{
                          background: inputX === xVal ? 'var(--ink-primary)' : '#fff',
                          color: inputX === xVal ? '#fff' : 'var(--ink-primary)',
                          borderColor: inputX === xVal ? 'var(--ink-primary)' : 'var(--border-strong)',
                        }}
                        onClick={() => {
                          onInteract?.();
                          setInputX(xVal);
                        }}
                      >
                        x={xVal}
                      </button>
                    ))}
                  </div>

                  <div className="step-math-box">
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)' }}>
                      1. Wrap x = {inputX} in brackets:
                    </div>
                    <MathDisplay math={subSteps.substituted} />
                    {rule.a !== 0 && (
                      <>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)' }}>
                          2. Evaluate square inside brackets first (BIDMAS):
                        </div>
                        <MathDisplay math={subSteps.squared} />
                      </>
                    )}
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)' }}>
                      {rule.a !== 0 ? '3.' : '2.'} Multiply &amp; combine terms:
                    </div>
                    <MathDisplay math={subSteps.evaluated} />
                    <div style={{ fontSize: '13px', fontWeight: 700, color: MATH_COLORS.x }}>
                      Point on graph: ({inputX}, {outputY})
                      {Math.abs(outputY) > 9 ? ' (above/below visible grid)' : ''}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                    <button type="button" className="btn-primary" onClick={addCurrentPoint}>
                      <Plus size={14} /> Plot ({inputX}, {outputY})
                    </button>
                    <button type="button" className="btn-secondary" onClick={plotAllIntegers}>
                      <Sparkles size={14} /> Plot All x = -4..4
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        onInteract?.();
                        setShowCurve((s) => !s);
                      }}
                    >
                      {showCurve ? 'Hide Curve' : 'Connect Curve'}
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => setPlottedXs([])}
                    >
                      <Trash2 size={14} /> Clear
                    </button>
                  </div>
                </div>

                <div className="card-subtle">
                  <div style={{ fontWeight: 700, fontSize: '13.5px', marginBottom: '6px' }}>
                    Table of Values ({plottedXs.length} plotted)
                  </div>
                  {plottedXs.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-muted)' }}>
                      Click <strong>Plot</strong> above to build your first dot in the table!
                    </p>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>x</th>
                            {plottedXs.map((x) => (
                              <th key={x}>{x}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td><strong>y</strong></td>
                            {plottedXs.map((x) => {
                              const py = evalQuadratic(rule.a, rule.b, rule.c, x);
                              return (
                                <td key={x}>
                                  {py}
                                  {Math.abs(py) > 9 && (
                                    <span style={{ display: 'block', fontSize: '10px', color: 'var(--ink-muted)' }}>
                                      (off grid)
                                    </span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="card-subtle">
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', marginBottom: '6px' }}>
                  What Does "Point (x, y) Lies on the Curve" Mean?
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                  Tap anywhere on the grid (or type coordinates below) to check whether{' '}
                  <strong>LHS = RHS</strong>!
                </p>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '10px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600 }}>
                    Test x:{' '}
                    <input
                      type="text"
                      inputMode="numeric"
                      value={testXStr}
                      onChange={(e) => {
                        onInteract?.();
                        setTestXStr(e.target.value);
                      }}
                      style={{ width: '62px', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
                    />
                  </label>
                  <label style={{ fontSize: '13px', fontWeight: 600 }}>
                    Test y:{' '}
                    <input
                      type="text"
                      inputMode="numeric"
                      value={testYStr}
                      onChange={(e) => {
                        onInteract?.();
                        setTestYStr(e.target.value);
                      }}
                      style={{ width: '62px', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      onInteract?.();
                      setTestYStr(String(testRhs));
                    }}
                  >
                    Snap onto Curve
                  </button>
                </div>

                <div className={`feedback-box ${isPointOnCurve ? 'success' : 'warning'}`} style={{ marginTop: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 700 }}>
                    {isPointOnCurve ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                    Testing ({testPt[0]}, {testPt[1]}):
                  </div>
                  <div style={{ marginTop: '4px', fontSize: '13px' }}>
                    <strong>LHS (y)</strong> = {testLhs} &nbsp;|&nbsp; <strong>RHS</strong> ={' '}
                    {testRhs} &nbsp;→&nbsp;{' '}
                    {isPointOnCurve
                      ? 'LHS = RHS! This point belongs to the graph.'
                      : `LHS ≠ RHS! At x = ${testPt[0]}, the rule gives y = ${testRhs}, not ${testLhs}.`}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <SvgParabolaGraph
              a={rule.a}
              b={rule.b}
              c={rule.c}
              xMin={-6}
              xMax={6}
              yMin={-9}
              yMax={9}
              showMainCurve={showCurve || stepTab === 'tester'}
              extraPoints={markers}
              onGridClick={(gx, gy) => {
                onInteract?.();
                setStepTab('tester');
                setTestXStr(String(gx));
                setTestYStr(String(gy));
              }}
              caption={
                stepTab === 'machine'
                  ? 'Plotted dots appear on the grid — tap Connect Curve once you have a few!'
                  : 'Tap any grid intersection to test LHS = RHS at that coordinate.'
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
