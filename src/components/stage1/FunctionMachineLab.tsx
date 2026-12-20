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

export const FunctionMachineLab: React.FC = () => {
  const [ruleId, setRuleId] = useState<string>('r1');
  const [inputX, setInputX] = useState<number>(-2);
  const [plottedXs, setPlottedXs] = useState<number[]>([-2, 0, 1, 3]);
  const [showCurve, setShowCurve] = useState<boolean>(false);
  const [testPt, setTestPt] = useState<[number, number]>([2, -3]);

  const rule = RULES.find((r) => r.id === ruleId) ?? RULES[0];
  const outputY = evalQuadratic(rule.a, rule.b, rule.c, inputX);

  const buildSubstitutionSteps = (x: number) => {
    const aTerm = rule.a * x * x;
    const bTerm = rule.b * x;
    const parts: string[] = [];
    if (rule.a !== 0) {
      const aPrefix = rule.a === 1 ? '' : rule.a === -1 ? '-' : `${rule.a}`;
      parts.push(`${aPrefix}(${x})^2`);
    }
    if (rule.b !== 0) {
      parts.push(
        parts.length === 0
          ? `${rule.b}(${x})`
          : rule.b > 0
            ? `+ ${rule.b}(${x})`
            : `- ${Math.abs(rule.b)}(${x})`
      );
    }
    if (rule.c !== 0 || parts.length === 0) {
      parts.push(
        parts.length === 0 ? `${rule.c}` : rule.c > 0 ? `+ ${rule.c}` : `- ${Math.abs(rule.c)}`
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
      substituted: `y = ${parts.join(' ')}`,
      evaluated: `y = ${evalParts.join(' ')} = ${outputY}`,
    };
  };

  const subSteps = buildSubstitutionSteps(inputX);

  const addCurrentPoint = () => {
    setPlottedXs((prev) =>
      prev.includes(inputX) ? prev : [...prev, inputX].sort((u, v) => u - v)
    );
  };

  const plotAllIntegers = () => {
    setPlottedXs([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
  };

  // Point membership test (LHS vs RHS)
  const testRhs = evalQuadratic(rule.a, rule.b, rule.c, testPt[0]);
  const testLhs = testPt[1];
  const isPointOnCurve = Math.abs(testLhs - testRhs) < 1e-6;

  const markers: GraphMarker[] = [
    ...plottedXs.map((px) => ({
      x: px,
      y: evalQuadratic(rule.a, rule.b, rule.c, px),
      label: `(${px}, ${evalQuadratic(rule.a, rule.b, rule.c, px)})`,
      color: px === inputX ? MATH_COLORS.x : '#1D4ED8',
      kind: 'point' as const,
    })),
    {
      x: testPt[0],
      y: testPt[1],
      label: `Test (${testPt[0]}, ${testPt[1]})`,
      color: isPointOnCurve ? '#059669' : '#DC2626',
      kind: isPointOnCurve ? ('point' as const) : ('offCurve' as const),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="card">
        <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 800 }}>
          Lab 1: What Is a Function? Algebra Rule ↔ Single Graph Dot
        </h3>
        <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)', fontSize: '14.5px' }}>
          A <strong>function</strong> is a predictable number machine: feed in any{' '}
          <MathInline math="x" />-value, follow the rule step by step, and get one exact{' '}
          <MathInline math="y" />-value out. Together, <MathInline math="(x, y)" /> becomes{' '}
          <strong>one dot on the coordinate plane</strong>.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          {RULES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`choice-btn ${rule.id === r.id ? 'selected' : ''}`}
              style={{ width: 'auto' }}
              onClick={() => {
                setRuleId(r.id);
                setTestPt([1, evalQuadratic(r.a, r.b, r.c, 1)]);
              }}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="grid-asymmetric">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Function Machine Card */}
            <div className="card-subtle">
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                Step A — Feed an Input x into the Machine
              </div>
              <MathDisplay math={rule.math} />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '10px 0' }}>
                {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((xVal) => (
                  <button
                    key={xVal}
                    type="button"
                    className={`symbol-chip`}
                    style={{
                      background: inputX === xVal ? 'var(--ink-primary)' : '#fff',
                      color: inputX === xVal ? '#fff' : 'var(--ink-primary)',
                      borderColor: inputX === xVal ? 'var(--ink-primary)' : 'var(--border-strong)',
                    }}
                    onClick={() => setInputX(xVal)}
                  >
                    x = {xVal}
                  </button>
                ))}
              </div>

              <div className="step-math-box">
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)' }}>
                  1. Substitute x = {inputX} inside brackets:
                </div>
                <MathDisplay math={subSteps.substituted} />
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)' }}>
                  2. Powers first, then multiply & add:
                </div>
                <MathDisplay math={subSteps.evaluated} />
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--math-x)' }}>
                  Graph meaning: Plot the dot ({inputX}, {outputY}).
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
                  onClick={() => setShowCurve((s) => !s)}
                >
                  {showCurve ? 'Hide Continuous Curve' : 'Connect with Curve'}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setPlottedXs([])}
                >
                  <Trash2 size={14} /> Clear Dots
                </button>
              </div>
            </div>

            {/* Table of Values */}
            <div className="card-subtle">
              <div style={{ fontWeight: 700, fontSize: '13.5px', marginBottom: '6px' }}>
                Table of Values (Plotted Dots: {plottedXs.length})
              </div>
              {plottedXs.length === 0 ? (
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-muted)' }}>
                  No dots plotted yet. Pick an x above and click Plot!
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Input x</th>
                        {plottedXs.map((x) => (
                          <th key={x}>{x}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Output y</strong></td>
                        {plottedXs.map((x) => (
                          <td key={x}>{evalQuadratic(rule.a, rule.b, rule.c, x)}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Point Membership Tester */}
            <div className="card-subtle">
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', marginBottom: '6px' }}>
                Step B — What Does "Point (x, y) Lies on the Curve" Mean?
              </div>
              <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                Click anywhere on the grid (or use the numbers below) to test whether a point satisfies{' '}
                <strong>LHS = RHS</strong>!
              </p>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600 }}>
                  Test x:{' '}
                  <input
                    type="number"
                    min={-6}
                    max={6}
                    value={testPt[0]}
                    onChange={(e) => setTestPt([Number(e.target.value) || 0, testPt[1]])}
                    style={{ width: '62px', padding: '4px 6px', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
                  />
                </label>
                <label style={{ fontSize: '13px', fontWeight: 600 }}>
                  Test y:{' '}
                  <input
                    type="number"
                    min={-9}
                    max={9}
                    value={testPt[1]}
                    onChange={(e) => setTestPt([testPt[0], Number(e.target.value) || 0])}
                    style={{ width: '62px', padding: '4px 6px', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
                  />
                </label>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setTestPt([testPt[0], testRhs])}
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
              showMainCurve={showCurve}
              extraPoints={markers}
              onGridClick={(gx, gy) => setTestPt([gx, gy])}
              caption="Click any intersection on the grid to test LHS = RHS at that coordinate!"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
