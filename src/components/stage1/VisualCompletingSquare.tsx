import React, { useState } from 'react';
import { MATH_COLORS } from '../../math/format';
import { MathDisplay, MathInline } from '../common/MathText';

interface VisualCompletingSquareProps {
  onInteract?: () => void;
}

export const VisualCompletingSquare: React.FC<VisualCompletingSquareProps> = ({
  onInteract,
}) => {
  const [b, setB] = useState<number>(6);
  const [step, setStep] = useState<number>(1);

  const half = b / 2;
  const halfSq = half * half;

  // Visual geometry pixel sizes — Step 1 width is exact 2 * stripPx (area conserved!)
  const xPx = 120;
  const stripPx = Math.max(28, 16 * half);
  const originX = 36;
  const originY = 36;
  const cornerFontSize = stripPx <= 32 ? 10 : 12;

  return (
    <div className="card">
      <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 800 }}>
        Lab 6: Geometric Completing the Square — No "Black Magic"
      </h3>
      <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', fontSize: '14.5px' }}>
        Why on earth do we always take <em>half of b and square it</em>? Picture{' '}
        <MathInline math="x^2 + bx" /> as real area tiles: a square plus a rectangle. Follow the 4
        steps to build a literal square!
      </p>

      <div className="grid-asymmetric">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="card-subtle">
            <div className="slider-label-row" style={{ marginBottom: '6px' }}>
              <span>Choose even b in x² + bx</span>
              <span className="slider-value-pill">b = {b} (so b/2 = {half})</span>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              {[2, 4, 6, 8].map((val) => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={b === val}
                  className="symbol-chip"
                  style={{
                    background: b === val ? 'var(--ink-primary)' : '#fff',
                    color: b === val ? '#fff' : 'var(--ink-primary)',
                  }}
                  onClick={() => {
                    onInteract?.();
                    setB(val);
                  }}
                >
                  x² + {val}x
                </button>
              ))}
            </div>

            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
              Construction Step:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { s: 1, label: `1. Start with an x² square plus a ${b}x rectangle` },
                { s: 2, label: `2. Slice ${b}x in half into two ${half}x strips (bottom & right)` },
                { s: 3, label: `3. Drop in the missing corner tile (${half})² = ${halfSq}` },
                { s: 4, label: `4. Subtract ${halfSq} outside so the value stays identical!` },
              ].map((item) => (
                <button
                  key={item.s}
                  type="button"
                  aria-pressed={step === item.s}
                  className={`choice-btn ${step === item.s ? 'selected' : ''}`}
                  onClick={() => {
                    onInteract?.();
                    setStep(item.s);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {step < 4 && (
              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: '10px', width: '100%' }}
                onClick={() => setStep((s) => Math.min(4, s + 1))}
              >
                Next Step ({step}/4) →
              </button>
            )}
          </div>

          <div className="step-math-box">
            {step === 1 && (
              <>
                <MathDisplay math={`\\text{Area} = x^2 + ${b}x`} />
                <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                  Total area equals an <MathInline math="x \times x" /> square plus a{' '}
                  <MathInline math={`${b} \\times x`} /> rectangle.
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <MathDisplay math={`x^2 + ${b}x = x^2 + ${half}x + ${half}x`} />
                <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                  Splitting <MathInline math={`${b}x`} /> in half puts one{' '}
                  <MathInline math={`${half} \\times x`} /> strip on the right and one on the
                  bottom — leaving an empty corner of size <MathInline math={`${half} \\times ${half}`} />!
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <MathDisplay math={`\\left(x^2 + ${b}x + ${halfSq}\\right) = (x + ${half})^2`} />
                <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                  Filling the missing corner of area <MathInline math={`${half}^2 = ${halfSq}`} />{' '}
                  completes the big <MathInline math={`(x + ${half}) \\times (x + ${half})`} />{' '}
                  square!
                </div>
              </>
            )}
            {step === 4 && (
              <>
                <MathDisplay math={`x^2 + ${b}x = \\left(x + ${half}\\right)^2 - ${halfSq}`} />
                <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                  Because we added an extra corner tile of area <strong>{halfSq}</strong>, we
                  subtract <strong>{halfSq}</strong> right outside so both sides remain completely
                  equal.
                </div>
              </>
            )}
          </div>
        </div>

        {/* SVG Geometric Tile Diagram */}
        <div className="svg-graph-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg
            viewBox="0 0 340 310"
            role="img"
            aria-label={`Geometric completing the square diagram for x squared plus ${b}x, step ${step} of 4`}
            style={{ width: '100%', maxWidth: '340px', height: 'auto' }}
          >
            {/* Main x by x square */}
            <rect
              x={originX}
              y={originY}
              width={xPx}
              height={xPx}
              fill="#DBEAFE"
              stroke="#2563EB"
              strokeWidth="2"
            />
            <text
              x={originX + xPx / 2}
              y={originY + xPx / 2 + 5}
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              fill="#1E3A8A"
            >
              x²
            </text>
            <text x={originX + xPx / 2} y={originY - 10} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">
              x
            </text>
            <text x={originX - 14} y={originY + xPx / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">
              x
            </text>

            {step === 1 ? (
              <>
                {/* Single b*x rectangle — exact width = 2 * stripPx to conserve area */}
                <rect
                  x={originX + xPx}
                  y={originY}
                  width={stripPx * 2}
                  height={xPx}
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth="2"
                />
                <text
                  x={originX + xPx + stripPx}
                  y={originY + xPx / 2 + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill="#92400E"
                >
                  {b}x
                </text>
                <text
                  x={originX + xPx + stripPx}
                  y={originY - 10}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#D97706"
                >
                  {b}
                </text>
              </>
            ) : (
              <>
                {/* Right strip (b/2)*x */}
                <rect
                  x={originX + xPx}
                  y={originY}
                  width={stripPx}
                  height={xPx}
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth="2"
                />
                <text
                  x={originX + xPx + stripPx / 2}
                  y={originY + xPx / 2 + 4}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#92400E"
                >
                  {half}x
                </text>
                <text
                  x={originX + xPx + stripPx / 2}
                  y={originY - 10}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#D97706"
                >
                  {half}
                </text>

                {/* Bottom strip x*(b/2) */}
                <rect
                  x={originX}
                  y={originY + xPx}
                  width={xPx}
                  height={stripPx}
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth="2"
                />
                <text
                  x={originX + xPx / 2}
                  y={originY + xPx + stripPx / 2 + 5}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#92400E"
                >
                  {half}x
                </text>
                <text
                  x={originX - 14}
                  y={originY + xPx + stripPx / 2 + 4}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#D97706"
                >
                  {half}
                </text>

                {/* Missing / Added corner square */}
                <rect
                  x={originX + xPx}
                  y={originY + xPx}
                  width={stripPx}
                  height={stripPx}
                  fill={step >= 3 ? '#D1FAE5' : 'none'}
                  stroke={step >= 3 ? MATH_COLORS.c : '#94A3B8'}
                  strokeWidth="2"
                  strokeDasharray={step >= 3 ? undefined : '5 4'}
                />
                <text
                  x={originX + xPx + stripPx / 2}
                  y={originY + xPx + stripPx / 2 + 4}
                  textAnchor="middle"
                  fontSize={cornerFontSize}
                  fontWeight="700"
                  fill={step >= 3 ? '#065F46' : '#64748B'}
                >
                  {step >= 3 ? `${half}²=${halfSq}` : '?'}
                </text>
                {step === 4 && (
                  <g>
                    <rect
                      x={originX + xPx}
                      y={originY + xPx + stripPx + 18}
                      width={Math.max(76, stripPx + 22)}
                      height={32}
                      rx={6}
                      fill="#FEF2F2"
                      stroke="#DC2626"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={originX + xPx + Math.max(76, stripPx + 22) / 2}
                      y={originY + xPx + stripPx + 39}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#991B1B"
                    >
                      − {halfSq} outside
                    </text>
                  </g>
                )}
              </>
            )}
          </svg>
          <p className="svg-caption">
            {step >= 3
              ? `Big square side = (x + ${half}), total area = (x + ${half})²${step === 4 ? `, minus ${halfSq} added corner!` : '.'}`
              : `Two strips of width ${half} leave a ${half} × ${half} gap in the bottom-right corner.`}
          </p>
        </div>
      </div>

      <div className="drawer-box why" style={{ marginTop: '14px' }}>
        <strong>Beyond positive even b:</strong>
        <span style={{ marginLeft: '6px' }}>
          If <em>b</em> is negative (e.g. <code>x² - 6x</code>), half is <code>-3</code> and{' '}
          <code>(-3)² = +9</code> is <em>still positive</em>, so we still add &amp; subtract{' '}
          <code>9</code>. If <em>b</em> is odd (e.g. <code>3</code>), keep exact fractions:{' '}
          <code>(3/2)² = 9/4</code>. If <em>a ≠ 1</em>, factor <em>a</em> out of the{' '}
          <code>x²</code> and <code>x</code> terms first!
        </span>
      </div>
    </div>
  );
};
