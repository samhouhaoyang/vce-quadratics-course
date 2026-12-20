import React, { useState } from 'react';
import { evalQuadratic, exactRoots, turningPoint } from '../../math/algebra';
import { formatQuadraticExpanded, MATH_COLORS } from '../../math/format';
import { MathDisplay, MathInline } from '../common/MathText';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

interface RealWorldSandboxProps {
  onInteract?: () => void;
}

export const RealWorldSandbox: React.FC<RealWorldSandboxProps> = ({ onInteract }) => {
  const [startHeight, setStartHeight] = useState<number>(1.5);
  const [upSpeed, setUpSpeed] = useState<number>(10);
  const [gravityHalf, setGravityHalf] = useState<number>(-4.5);
  const [timeT, setTimeT] = useState<number>(1.1);

  const a = gravityHalf;
  const b = upSpeed;
  const c = startHeight;

  const computeLanding = (ca: number, cb: number, cc: number) => {
    const rs = exactRoots(ca, cb, cc);
    return rs.length > 0 ? Math.max(...rs) : 0;
  };

  const tp = turningPoint(a, b, c);
  const landingT = computeLanding(a, b, c);
  const clampedT = Math.max(0, Math.min(timeT, landingT));
  const curHeight = Math.max(0, evalQuadratic(a, b, c, clampedT));

  return (
    <div className="card">
      <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 800 }}>
        Lab 3: Real-World Parabola — Aussie Rules Footy Kick
      </h3>
      <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', fontSize: '14.5px' }}>
        Why are quadratics everywhere in physics and sport? Because gravity pulls a kicked ball
        down with constant acceleration (a constant <em>second difference</em>!), creating a parabola
        between height <MathInline math="h" /> (metres) and time <MathInline math="t" /> (seconds).
      </p>

      <div className="grid-asymmetric">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="card-subtle">
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
              Live Flight Equation
            </div>
            <MathDisplay math={formatQuadraticExpanded(a, b, c, { colorCoded: true, lhs: 'h(t) =', variable: 't' })} />

            <div className="slider-row">
              <div className="slider-label-row">
                <span style={{ color: MATH_COLORS.c }}>Starting kick height (c = y-intercept)</span>
                <span className="slider-value-pill">{startHeight.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={0.5}
                value={startHeight}
                onChange={(e) => {
                  onInteract?.();
                  const next = Number(e.target.value);
                  setStartHeight(next);
                  setTimeT((t) => Math.min(t, computeLanding(a, b, next)));
                }}
              />
            </div>

            <div className="slider-row">
              <div className="slider-label-row">
                <span style={{ color: MATH_COLORS.b }}>Upward kick speed b (m/s)</span>
                <span className="slider-value-pill">{upSpeed} m/s</span>
              </div>
              <input
                type="range"
                min={4}
                max={14}
                step={1}
                value={upSpeed}
                onChange={(e) => {
                  onInteract?.();
                  const next = Number(e.target.value);
                  setUpSpeed(next);
                  setTimeT((t) => Math.min(t, computeLanding(a, next, c)));
                }}
              />
            </div>

            <div className="slider-row">
              <div className="slider-label-row">
                <span style={{ color: MATH_COLORS.a }}>Gravity term a = -½g (≈ -4.9 or -5 on Earth)</span>
                <span className="slider-value-pill">{gravityHalf} m/s²</span>
              </div>
              <input
                type="range"
                min={-5}
                max={-1}
                step={0.5}
                value={gravityHalf}
                onChange={(e) => {
                  onInteract?.();
                  const next = Number(e.target.value);
                  setGravityHalf(next);
                  setTimeT((t) => Math.min(t, computeLanding(next, b, c)));
                }}
              />
            </div>

            <div className="slider-row" style={{ marginBottom: 0 }}>
              <div className="slider-label-row">
                <span style={{ color: MATH_COLORS.x }}>Scrub Time (0 ≤ t ≤ {landingT.toFixed(2)} s)</span>
                <span className="slider-value-pill">{clampedT.toFixed(2)} s → {curHeight.toFixed(2)} m high</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0.1, Number(landingT.toFixed(2)))}
                step={0.05}
                value={clampedT}
                onChange={(e) => setTimeT(Math.min(landingT, Number(e.target.value)))}
              />
            </div>
          </div>

          {/* Explicit Feature Mapping */}
          <div className="grid-3">
            <div className="card-subtle" style={{ borderLeft: `4px solid ${MATH_COLORS.c}` }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: MATH_COLORS.c }}>y-INTERCEPT</div>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>(0, {c.toFixed(1)})</div>
              <div style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}>
                Launch height off the boot at t = 0.
              </div>
            </div>

            <div className="card-subtle" style={{ borderLeft: `4px solid ${MATH_COLORS.k}` }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: MATH_COLORS.k }}>TURNING POINT</div>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>
                (≈ {tp.h.toFixed(2)}, ≈ {tp.k.toFixed(2)})
              </div>
              <div style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}>
                Peak height ≈ {tp.k.toFixed(2)} m at t ≈ {tp.h.toFixed(2)} s.
              </div>
            </div>

            <div className="card-subtle" style={{ borderLeft: `4px solid ${MATH_COLORS.x}` }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: MATH_COLORS.x }}>POSITIVE t-INT</div>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>(≈ {landingT.toFixed(2)}, 0)</div>
              <div style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}>
                Lands on grass (h = 0). Practical domain: 0 ≤ t ≤ {landingT.toFixed(2)} s.
              </div>
            </div>
          </div>
        </div>

        <div>
          <SvgParabolaGraph
            a={a}
            b={b}
            c={c}
            xMin={-1}
            xMax={Math.max(6, Math.ceil(landingT + 1))}
            yMin={-2}
            yMax={Math.max(12, Math.ceil(tp.k + 2))}
            highlightVertex
            highlightYIntercept
            highlightXIntercepts
            extraPoints={[
              {
                x: clampedT,
                y: curHeight,
                label: `Ball (${clampedT.toFixed(2)}, ${curHeight.toFixed(2)})`,
                color: '#EA580C',
                kind: 'point',
              },
            ]}
            caption="Horizontal axis = time t (s), Vertical axis = height h (m). Ball flight stays within 0 ≤ t ≤ landing."
          />
        </div>
      </div>
    </div>
  );
};
