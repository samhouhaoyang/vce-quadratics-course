import React, { useState } from 'react';
import { discriminant, isPerfectSquare } from '../../math/algebra';
import { formatQuadraticExpanded } from '../../math/format';
import { MathDisplay, MathInline } from '../common/MathText';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

export const DiscriminantExplorer: React.FC = () => {
  const [aSign, setASign] = useState<1 | -1>(1);
  const [cVal, setCVal] = useState<number>(3);
  const a = aSign;
  const b = -4 * aSign;
  const d = discriminant(a, b, cVal);
  const fourAC = 4 * a * cVal;
  const dDisplayTerm = fourAC < 0 ? `+ ${Math.abs(fourAC)}` : `- ${fourAC}`;
  const isRational = d > 0 && isPerfectSquare(d);

  const toggleSign = (next: 1 | -1) => {
    if (next === aSign) return;
    setASign(next);
    // Keep Δ = 16 - 4*a*c symmetric when flipping opening direction
    setCVal(-cVal);
  };

  const cMin = aSign === 1 ? -2 : -7;
  const cMax = aSign === 1 ? 7 : 2;
  const yMin = aSign === 1 ? -6 : -8;
  const yMax = aSign === 1 ? 8 : 6;

  const status =
    d > 0
      ? {
          badge: 'Δ > 0 → 2 Distinct Real Roots (2 x-intercepts)',
          tone: 'success',
          desc: isRational
            ? 'Because Δ is a positive perfect square, √Δ is exact and the quadratic factorises cleanly!'
            : 'Because Δ is positive (not a perfect square), ±√Δ produces two exact surd (irrational) x-intercepts.',
        }
      : d === 0
        ? {
            badge: 'Δ = 0 → 1 Repeated Root (Tangent at Turning Point)',
            tone: 'warning',
            desc: 'Because Δ = 0, ±√0 = 0, so the curve kisses the x-axis at a single turning point (2, 0).',
          }
        : {
            badge: 'Δ < 0 → 0 Real Roots (No x-intercepts)',
            tone: 'error',
            desc:
              aSign === 1
                ? 'Because Δ is negative, √Δ is not real and the parabola floats completely above (a > 0) the x-axis.'
                : 'Because Δ is negative, √Δ is not real and the parabola sits completely below (a < 0) the x-axis.',
          };

  const presetValues =
    aSign === 1
      ? [
          { c: 0, label: 'c = 0 (Δ = 16)' },
          { c: 4, label: 'c = 4 (Δ = 0)' },
          { c: 6, label: 'c = 6 (Δ = -8)' },
        ]
      : [
          { c: 0, label: 'c = 0 (Δ = 16)' },
          { c: -4, label: 'c = -4 (Δ = 0)' },
          { c: -6, label: 'c = -6 (Δ = -8)' },
        ];

  return (
    <div className="card" style={{ marginBottom: '20px' }}>
      <h3 style={{ margin: '0 0 6px', fontSize: '17px', fontWeight: 800 }}>
        Interactive Discriminant Explorer: Watch Δ Control the x-Intercepts
      </h3>
      <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--ink-secondary)' }}>
        Switch between upward (<MathInline math="a = +1" />) and downward (
        <MathInline math="a = -1" />) curves, then slide <MathInline math="c" />. The axis of
        symmetry stays at <MathInline math="x = 2" /> so you can watch{' '}
        <MathInline math="\Delta = b^2 - 4ac" /> predict the exact number and type of{' '}
        <MathInline math="x" />-intercepts!
      </p>

      <div className="grid-asymmetric">
        <div className="card-subtle">
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <button
              type="button"
              className={`toggle-pill ${aSign === 1 ? 'open' : ''}`}
              aria-pressed={aSign === 1}
              onClick={() => toggleSign(1)}
            >
              a = +1 (∪ Upright)
            </button>
            <button
              type="button"
              className={`toggle-pill ${aSign === -1 ? 'open' : ''}`}
              aria-pressed={aSign === -1}
              onClick={() => toggleSign(-1)}
            >
              a = -1 (∩ Inverted)
            </button>
          </div>

          <MathDisplay math={formatQuadraticExpanded(a, b, cVal, { colorCoded: true })} />

          <div className="slider-row">
            <div className="slider-label-row">
              <span>Slide constant c</span>
              <span className="slider-value-pill">c = {cVal}</span>
            </div>
            <input
              type="range"
              min={cMin}
              max={cMax}
              step={1}
              value={cVal}
              onChange={(e) => setCVal(Number(e.target.value))}
            />
          </div>

          <div className="step-math-box">
            <MathDisplay
              math={`\\Delta = (${b})^2 - 4(${a})(${cVal}) = 16 ${dDisplayTerm} = ${d}`}
            />
          </div>

          <div className={`feedback-box ${status.tone}`} style={{ marginTop: '8px' }}>
            <div style={{ fontWeight: 700, marginBottom: '3px' }}>{status.badge}</div>
            {d > 0 && (
              <div style={{ marginBottom: '4px' }}>
                <span className={`badge ${isRational ? 'badge-blue' : 'badge-purple'}`}>
                  {isRational
                    ? `√${d} = ${Math.round(Math.sqrt(d))} → Rational (factorises cleanly!)`
                    : `√${d} is irrational → Exact surds needed`}
                </span>
              </div>
            )}
            <div style={{ fontSize: '13px' }}>{status.desc}</div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
            {presetValues.map((p) => (
              <button
                key={p.c}
                type="button"
                className="symbol-chip"
                onClick={() => setCVal(p.c)}
              >
                Try {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <SvgParabolaGraph
            a={a}
            b={b}
            c={cVal}
            xMin={-2}
            xMax={6}
            yMin={yMin}
            yMax={yMax}
            highlightXIntercepts
            highlightVertex
            caption={
              aSign === 1
                ? 'Try c = 4 to see the turning point touch (2, 0), or c = 6 to float completely above the x-axis.'
                : 'Try c = -4 to see the turning point touch (2, 0), or c = -6 to sit completely below the x-axis.'
            }
          />
        </div>
      </div>
    </div>
  );
};
