import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Compass, RotateCcw, Target } from 'lucide-react';
import { evalQuadratic } from '../../math/algebra';
import {
  formatCoordinate,
  formatQuadraticExpanded,
  formatTurningPointForm,
  MATH_COLORS,
} from '../../math/format';
import { MathDisplay, MathInline } from '../common/MathText';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

interface MatchChallenge {
  id: string;
  title: string;
  hint: string;
  a: number;
  h: number;
  k: number;
}

const MATCH_CHALLENGES: MatchChallenge[] = [
  {
    id: 'm1',
    title: 'Challenge 1: Vertical Drop',
    hint: 'Keep a = 1 and h = 0. Slide k until the turning point sits at (0, -3).',
    a: 1,
    h: 0,
    k: -3,
  },
  {
    id: 'm2',
    title: 'Challenge 2: The Horizontal Sign Surprise',
    hint: 'Target turning point is at (3, 0). Notice what (x - h)² looks like when h = +3!',
    a: 1,
    h: 3,
    k: 0,
  },
  {
    id: 'm3',
    title: 'Challenge 3: Flip & Climb',
    hint: 'Target opens downward (negative a) with turning point at (-2, 4).',
    a: -1,
    h: -2,
    k: 4,
  },
  {
    id: 'm4',
    title: 'Challenge 4: Narrow & Shifted',
    hint: 'Make it steeper (a > 1) with turning point at (1, -4) — check that it passes through (2, -2).',
    a: 2,
    h: 1,
    k: -4,
  },
  {
    id: 'm5',
    title: 'Challenge 5: Wide Upside-Down Arch',
    hint: 'Flip it upside down (a < 0), make it wider than y = -x², with turning point (-1, 3) passing through (1, 1).',
    a: -0.5,
    h: -1,
    k: 3,
  },
];

interface ParabolaPlaygroundProps {
  starsMap: Record<string, boolean>;
  onEarnStar: (challengeId: string) => void;
  onInteract?: () => void;
}

export const ParabolaPlayground: React.FC<ParabolaPlaygroundProps> = ({
  starsMap,
  onEarnStar,
  onInteract,
}) => {
  const [mode, setMode] = useState<'explore' | 'match'>('explore');
  const [formTab, setFormTab] = useState<'tp' | 'expanded'>('tp');

  // Turning point params
  const [a, setA] = useState<number>(1);
  const [h, setH] = useState<number>(2);
  const [k, setK] = useState<number>(-3);

  // Expanded params
  const [expA, setExpA] = useState<number>(1);
  const [expB, setExpB] = useState<number>(-2);
  const [expC, setExpC] = useState<number>(-3);

  const [showGhost, setShowGhost] = useState<boolean>(true);
  const [inspectX, setInspectX] = useState<number>(1);
  const [challengeIdx, setChallengeIdx] = useState<number>(0);

  const activeChallenge = MATCH_CHALLENGES[challengeIdx];

  // Derived coefficients for graph
  const graphA = mode === 'match' ? a : formTab === 'tp' ? a : expA;
  const graphB = mode === 'match' ? -2 * a * h : formTab === 'tp' ? -2 * a * h : expB;
  const graphC =
    mode === 'match' ? a * h * h + k : formTab === 'tp' ? a * h * h + k : expC;

  const isMatched =
    mode === 'match' &&
    Math.abs(a - activeChallenge.a) < 0.01 &&
    Math.abs(h - activeChallenge.h) < 0.01 &&
    Math.abs(k - activeChallenge.k) < 0.01;

  useEffect(() => {
    if (isMatched && !starsMap[activeChallenge.id]) {
      onEarnStar(activeChallenge.id);
    }
  }, [isMatched, activeChallenge.id, starsMap, onEarnStar]);

  const describeVceTransformations = (): string[] => {
    if (Math.abs(a) < 1e-6) {
      return ['a = 0 eliminates the x² term — the curve flattens into a horizontal line y = k!'];
    }
    const list: string[] = [];
    if (a < 0) list.push('Reflected in the x-axis (concave down)');
    if (Math.abs(Math.abs(a) - 1) > 0.01) {
      list.push(
        `Dilated by factor ${Math.abs(a)} from the x-axis (${Math.abs(a) > 1 ? 'narrower' : 'wider'})`
      );
    }
    if (h !== 0) {
      list.push(`Translated ${Math.abs(h)} unit${Math.abs(h) === 1 ? '' : 's'} ${h > 0 ? 'right' : 'left'}`);
    }
    if (k !== 0) {
      list.push(`Translated ${Math.abs(k)} unit${Math.abs(k) === 1 ? '' : 's'} ${k > 0 ? 'up' : 'down'}`);
    }
    return list.length > 0 ? list : ['No transformations yet — this is the parent parabola y = x².'];
  };

  const inspectY = evalQuadratic(graphA, graphB, graphC, inspectX);
  const starsCount = MATCH_CHALLENGES.filter((c) => starsMap[c.id]).length;

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '12px',
        }}
      >
        <div>
          <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 800 }}>
            Lab 4: Live Parabola Playground & Target Challenge
          </h3>
          <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '14px' }}>
            Compare against the dashed reference <MathInline math="y = x^2" /> and see how every
            number in the equation steers the graph.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`choice-btn ${mode === 'explore' ? 'selected' : ''}`}
            style={{ width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            onClick={() => setMode('explore')}
          >
            <Compass size={15} /> Explore Shapes
          </button>
          <button
            type="button"
            className={`choice-btn ${mode === 'match' ? 'selected' : ''}`}
            style={{ width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            onClick={() => {
              setMode('match');
              setA(1);
              setH(0);
              setK(0);
            }}
          >
            <Target size={15} /> Match the Target ({starsCount}/{MATCH_CHALLENGES.length})
          </button>
        </div>
      </div>

      <div className="grid-asymmetric">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {mode === 'explore' && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`subtab-btn ${formTab === 'tp' ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-subtle)' }}
                onClick={() => setFormTab('tp')}
              >
                Turning Point Form: y = a(x - h)² + k
              </button>
              <button
                type="button"
                className={`subtab-btn ${formTab === 'expanded' ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-subtle)' }}
                onClick={() => setFormTab('expanded')}
              >
                Expanded Form: y = ax² + bx + c
              </button>
            </div>
          )}

          {mode === 'match' && (
            <div className="card-subtle" style={{ borderColor: 'var(--warning-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                <strong>{activeChallenge.title}</strong>
                <span className="badge badge-amber">
                  <Award size={13} /> {starsCount}/{MATCH_CHALLENGES.length} Stars
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                {MATCH_CHALLENGES.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    className="symbol-chip"
                    style={{
                      background:
                        challengeIdx === idx
                          ? 'var(--ink-primary)'
                          : starsMap[ch.id]
                            ? 'var(--success-bg)'
                            : '#fff',
                      color:
                        challengeIdx === idx
                          ? '#fff'
                          : starsMap[ch.id]
                            ? 'var(--success-ink)'
                            : 'var(--ink-primary)',
                    }}
                    onClick={() => {
                      setChallengeIdx(idx);
                      setA(1);
                      setH(0);
                      setK(0);
                    }}
                  >
                    #{idx + 1} {starsMap[ch.id] ? '★' : ''}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
                Hint: {activeChallenge.hint}
              </div>

              {isMatched && (
                <div className="feedback-box success">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <span>
                      <CheckCircle2 size={15} style={{ verticalAlign: 'text-bottom', marginRight: '6px' }} />
                      Perfect match! <MathInline math={formatTurningPointForm(a, h, k)} /> overlaps the target.
                    </span>
                    {challengeIdx < MATCH_CHALLENGES.length - 1 && (
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                          setChallengeIdx((i) => i + 1);
                          setA(1);
                          setH(0);
                          setK(0);
                        }}
                      >
                        Next Challenge →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="card-subtle">
            {(mode === 'match' || formTab === 'tp') ? (
              <>
                <MathDisplay math={formatTurningPointForm(a, h, k, { colorCoded: true })} />
                {Math.abs(a) > 1e-6 && (
                  <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginBottom: '10px' }}>
                    Equivalent expanded form:{' '}
                    <MathInline
                      math={formatQuadraticExpanded(a, -2 * a * h, a * h * h + k)}
                    />
                  </div>
                )}

                <div className="slider-row">
                  <div className="slider-label-row">
                    <span style={{ color: MATH_COLORS.a }}>a (direction & width)</span>
                    <span className="slider-value-pill">a = {a}</span>
                  </div>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    step={0.5}
                    value={a}
                    onChange={(e) => {
                      onInteract?.();
                      setA(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-row">
                  <div className="slider-label-row">
                    <span style={{ color: MATH_COLORS.h }}>h (horizontal shift — turning point x)</span>
                    <span className="slider-value-pill">h = {h}</span>
                  </div>
                  <input
                    type="range"
                    min={-4}
                    max={4}
                    step={1}
                    value={h}
                    onChange={(e) => {
                      onInteract?.();
                      setH(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-row">
                  <div className="slider-label-row">
                    <span style={{ color: MATH_COLORS.k }}>k (vertical shift — turning point y)</span>
                    <span className="slider-value-pill">k = {k}</span>
                  </div>
                  <input
                    type="range"
                    min={-6}
                    max={6}
                    step={1}
                    value={k}
                    onChange={(e) => {
                      onInteract?.();
                      setK(Number(e.target.value));
                    }}
                  />
                </div>

                {mode === 'explore' && (
                  <div
                    style={{
                      marginTop: '8px',
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: '#fff',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '13px',
                    }}
                  >
                    <strong>VCE Transformation Description from y = x²:</strong>
                    <ul style={{ margin: '4px 0 0', paddingLeft: '18px', color: 'var(--ink-secondary)' }}>
                      {describeVceTransformations().map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <>
                <MathDisplay math={formatQuadraticExpanded(expA, expB, expC, { colorCoded: true })} />

                <div className="slider-row">
                  <div className="slider-label-row">
                    <span style={{ color: MATH_COLORS.a }}>a (x² coefficient)</span>
                    <span className="slider-value-pill">a = {expA}</span>
                  </div>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    step={0.5}
                    value={expA}
                    onChange={(e) => {
                      onInteract?.();
                      setExpA(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-row">
                  <div className="slider-label-row">
                    <span style={{ color: MATH_COLORS.b }}>b (x coefficient — tilts slope at y-axis)</span>
                    <span className="slider-value-pill">b = {expB}</span>
                  </div>
                  <input
                    type="range"
                    min={-6}
                    max={6}
                    step={1}
                    value={expB}
                    onChange={(e) => {
                      onInteract?.();
                      setExpB(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-row">
                  <div className="slider-label-row">
                    <span style={{ color: MATH_COLORS.c }}>c (constant — lifts/drops y-intercept)</span>
                    <span className="slider-value-pill">c = {expC}</span>
                  </div>
                  <input
                    type="range"
                    min={-6}
                    max={6}
                    step={1}
                    value={expC}
                    onChange={(e) => {
                      onInteract?.();
                      setExpC(Number(e.target.value));
                    }}
                  />
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="checkbox"
                  checked={showGhost}
                  onChange={(e) => setShowGhost(e.target.checked)}
                />
                Show ghost reference y = x²
              </label>

              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setA(1);
                  setH(0);
                  setK(0);
                  setExpA(1);
                  setExpB(0);
                  setExpC(0);
                }}
              >
                <RotateCcw size={13} /> Reset to y = x²
              </button>
            </div>
          </div>

          {mode === 'explore' && (
            <div className="card-subtle">
              <div className="slider-label-row" style={{ marginBottom: '6px' }}>
                <span style={{ color: MATH_COLORS.x }}>Live Point Inspector on This Curve</span>
                <span className="slider-value-pill">
                  x = {inspectX} → {formatCoordinate(inspectX, inspectY)}
                </span>
              </div>
              <input
                type="range"
                min={-4}
                max={4}
                step={0.5}
                value={inspectX}
                onChange={(e) => setInspectX(Number(e.target.value))}
              />
            </div>
          )}
        </div>

        <div>
          <SvgParabolaGraph
            a={graphA}
            b={graphB}
            c={graphC}
            xMin={-6}
            xMax={6}
            yMin={-8}
            yMax={8}
            showGhostParent={showGhost}
            highlightVertex={Math.abs(graphA) > 1e-6}
            highlightYIntercept
            showAxisOfSymmetry={Math.abs(graphA) > 1e-6}
            targetCurve={
              mode === 'match'
                ? {
                    a: activeChallenge.a,
                    b: -2 * activeChallenge.a * activeChallenge.h,
                    c:
                      activeChallenge.a * activeChallenge.h * activeChallenge.h +
                      activeChallenge.k,
                    label: 'Target curve',
                  }
                : undefined
            }
            extraPoints={
              mode === 'explore'
                ? [
                    {
                      x: inspectX,
                      y: inspectY,
                      label: `(${inspectX}, ${Number(inspectY.toFixed(2))})`,
                      color: MATH_COLORS.x,
                      kind: 'point',
                    },
                  ]
                : []
            }
            caption={
              mode === 'match'
                ? 'Adjust a, h, and k until your blue parabola overlaps the dashed amber target.'
                : 'Notice how every change in the algebra shifts or stretches the curve instantly.'
            }
          />
        </div>
      </div>
    </div>
  );
};
