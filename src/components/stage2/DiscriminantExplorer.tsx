import React, { useState } from 'react';
import { discriminant } from '../../math/algebra';
import { formatQuadraticExpanded } from '../../math/format';
import { MathDisplay, MathInline } from '../common/MathText';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

export const DiscriminantExplorer: React.FC = () => {
  const [cVal, setCVal] = useState<number>(3);
  const a = 1;
  const b = -4;
  const d = discriminant(a, b, cVal);

  const status =
    d > 0
      ? {
          badge: 'Δ > 0 → 2 Distinct Real Roots (2 x-intercepts)',
          tone: 'success',
          desc: 'Because Δ is positive, ±√Δ gives two different x-intercepts.',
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
            desc: 'Because Δ is negative, √Δ is not real and the parabola floats completely above the x-axis.',
          };

  return (
    <div className="card" style={{ marginBottom: '20px' }}>
      <h3 style={{ margin: '0 0 6px', fontSize: '17px', fontWeight: 800 }}>
        Interactive Discriminant Explorer: Watch Δ Control the x-Intercepts
      </h3>
      <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--ink-secondary)' }}>
        Slide the constant term <MathInline math="c" /> in{' '}
        <MathInline math="y = x^2 - 4x + c" /> up and down. Watch how <MathInline math="\Delta = b^2 - 4ac" /> predicts
        the exact number of <MathInline math="x" />-intercepts before you even solve!
      </p>

      <div className="grid-asymmetric">
        <div className="card-subtle">
          <MathDisplay math={formatQuadraticExpanded(a, b, cVal, { colorCoded: true })} />

          <div className="slider-row">
            <div className="slider-label-row">
              <span>Slide constant c</span>
              <span className="slider-value-pill">c = {cVal}</span>
            </div>
            <input
              type="range"
              min={-2}
              max={7}
              step={1}
              value={cVal}
              onChange={(e) => setCVal(Number(e.target.value))}
            />
          </div>

          <div className="step-math-box">
            <MathDisplay math={`\\Delta = (-4)^2 - 4(1)(${cVal}) = 16 - (${4 * cVal}) = ${d}`} />
          </div>

          <div className={`feedback-box ${status.tone}`} style={{ marginTop: '8px' }}>
            <div style={{ fontWeight: 700, marginBottom: '3px' }}>{status.badge}</div>
            <div style={{ fontSize: '13px' }}>{status.desc}</div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
            <button type="button" className="symbol-chip" onClick={() => setCVal(0)}>
              Try c = 0 (Δ = 16)
            </button>
            <button type="button" className="symbol-chip" onClick={() => setCVal(4)}>
              Try c = 4 (Δ = 0)
            </button>
            <button type="button" className="symbol-chip" onClick={() => setCVal(6)}>
              Try c = 6 (Δ = -8)
            </button>
          </div>
        </div>

        <div>
          <SvgParabolaGraph
            a={a}
            b={b}
            c={cVal}
            xMin={-2}
            xMax={6}
            yMin={-6}
            yMax={8}
            highlightXIntercepts
            highlightVertex
            caption="Try c = 4 to see the turning point touch the x-axis at exactly one point!"
          />
        </div>
      </div>
    </div>
  );
};
