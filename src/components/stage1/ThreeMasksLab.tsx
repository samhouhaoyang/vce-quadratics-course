import React, { useState } from 'react';
import { evalQuadratic } from '../../math/algebra';
import {
  formatCoordinate,
  formatFactorisedForm,
  formatQuadraticExpanded,
  formatTurningPointForm,
  MATH_COLORS,
} from '../../math/format';
import { MathDisplay, MathInline } from '../common/MathText';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

interface CurveMaskPreset {
  id: string;
  label: string;
  a: number;
  b: number;
  c: number;
  r1: number | null;
  r2: number | null;
  h: number;
  k: number;
}

const PRESETS: CurveMaskPreset[] = [
  {
    id: 'p1',
    label: 'Parabola 1: Monic',
    a: 1,
    b: -2,
    c: -3,
    r1: -1,
    r2: 3,
    h: 1,
    k: -4,
  },
  {
    id: 'p2',
    label: 'Parabola 2: Narrow (a = 2)',
    a: 2,
    b: -8,
    c: 6,
    r1: 1,
    r2: 3,
    h: 2,
    k: -2,
  },
  {
    id: 'p3',
    label: 'Parabola 3: Upside-Down (a = -1)',
    a: -1,
    b: 4,
    c: -3,
    r1: 1,
    r2: 3,
    h: 2,
    k: 1,
  },
  {
    id: 'p4',
    label: 'Parabola 4: No Real Roots (Δ < 0)',
    a: 1,
    b: -2,
    c: 3,
    r1: null,
    r2: null,
    h: 1,
    k: 2,
  },
];

interface ThreeMasksLabProps {
  onInteract?: () => void;
}

export const ThreeMasksLab: React.FC<ThreeMasksLabProps> = ({ onInteract }) => {
  const [presetId, setPresetId] = useState<string>('p1');
  const [activeMask, setActiveMask] = useState<'expanded' | 'factorised' | 'turning'>('expanded');
  const [testX, setTestX] = useState<number>(2);

  const cur = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  // Evaluate each form separately to show numerical identity
  const hasRealRoots = cur.r1 !== null && cur.r2 !== null;
  const yExpanded = cur.a * testX * testX + cur.b * testX + cur.c;
  const yFactorised = hasRealRoots
    ? cur.a * (testX - cur.r1!) * (testX - cur.r2!)
    : null;
  const yTurning = cur.a * (testX - cur.h) * (testX - cur.h) + cur.k;
  const isOffGrid = yExpanded > 8 || yExpanded < -6;

  return (
    <div className="card">
      <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 800 }}>
        Lab 5: Three Masks of the Same Parabola
      </h3>
      <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', fontSize: '14.5px' }}>
        Why do we learn <strong>expanding</strong>, <strong>factorising</strong>, and{' '}
        <strong>completing the square</strong>? Because they do NOT create different curves — they
        are three disguises for the <em>exact same parabola</em>, and each disguise gives you one
        graph feature for free!
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`choice-btn ${p.id === cur.id ? 'selected' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => {
              onInteract?.();
              setPresetId(p.id);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid-asymmetric">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button
            type="button"
            className="card-subtle"
            style={{
              textAlign: 'left',
              borderWidth: activeMask === 'expanded' ? '2px' : '1px',
              borderColor: activeMask === 'expanded' ? MATH_COLORS.c : 'var(--border-subtle)',
              background: activeMask === 'expanded' ? '#ECFDF5' : 'var(--bg-subtle)',
            }}
            onClick={() => setActiveMask('expanded')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: MATH_COLORS.c }}>Mask 1: Expanded Form</strong>
              <span className="badge badge-green">Reveals y-intercept</span>
            </div>
            <MathDisplay math={formatQuadraticExpanded(cur.a, cur.b, cur.c, { colorCoded: true })} />
            <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
              Plug in <MathInline math="x = 0" /> mentally: all <MathInline math="x" /> terms vanish,
              leaving the <MathInline math="y" />-intercept{' '}
              <strong>(0, {cur.c})</strong> immediately!
            </div>
          </button>

          <button
            type="button"
            className="card-subtle"
            style={{
              textAlign: 'left',
              borderWidth: activeMask === 'factorised' ? '2px' : '1px',
              borderColor:
                activeMask === 'factorised'
                  ? hasRealRoots
                    ? MATH_COLORS.x
                    : 'var(--warning-border)'
                  : 'var(--border-subtle)',
              background:
                activeMask === 'factorised'
                  ? hasRealRoots
                    ? '#F0FDFA'
                    : 'var(--warning-bg)'
                  : 'var(--bg-subtle)',
            }}
            onClick={() => setActiveMask('factorised')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <strong style={{ color: hasRealRoots ? MATH_COLORS.x : 'var(--warning-ink)' }}>
                Mask 2: Factorised Form
              </strong>
              <span className={`badge ${hasRealRoots ? 'badge-blue' : 'badge-amber'}`}>
                {hasRealRoots ? 'Reveals x-intercepts' : 'No real x-intercepts (Δ < 0)'}
              </span>
            </div>
            {hasRealRoots ? (
              <>
                <MathDisplay
                  math={formatFactorisedForm(cur.a, cur.r1!, cur.r2!, { colorCoded: true })}
                />
                <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
                  Apply the Null Factor Law (<MathInline math="y = 0" />): reads off the{' '}
                  <MathInline math="x" />-intercepts <strong>({cur.r1}, 0)</strong> and{' '}
                  <strong>({cur.r2}, 0)</strong> instantly!
                </div>
              </>
            ) : (
              <>
                <MathDisplay
                  math={`\\text{Cannot factorise over } \\mathbb{R} \\;(\\Delta = ${cur.b * cur.b - 4 * cur.a * cur.c} < 0)`}
                />
                <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
                  Because this parabola floats completely above the <MathInline math="x" />-axis, it
                  never crosses <MathInline math="y = 0" /> and has <strong>no real factorised form</strong> — use Mask 1 or Mask 3 instead!
                </div>
              </>
            )}
          </button>

          <button
            type="button"
            className="card-subtle"
            style={{
              textAlign: 'left',
              borderWidth: activeMask === 'turning' ? '2px' : '1px',
              borderColor: activeMask === 'turning' ? MATH_COLORS.k : 'var(--border-subtle)',
              background: activeMask === 'turning' ? '#F5F3FF' : 'var(--bg-subtle)',
            }}
            onClick={() => setActiveMask('turning')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: MATH_COLORS.k }}>Mask 3: Turning Point Form</strong>
              <span className="badge badge-purple">Reveals Turning Point</span>
            </div>
            <MathDisplay math={formatTurningPointForm(cur.a, cur.h, cur.k, { colorCoded: true })} />
            <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
              Reads off the turning point <strong>{formatCoordinate(cur.h, cur.k)}</strong> and axis
              of symmetry <MathInline math={`x = ${cur.h}`} /> immediately!
            </div>
          </button>

          {/* Identity proof slider */}
          <div className="card-subtle">
            <div className="slider-label-row" style={{ marginBottom: '6px' }}>
              <span>Verify All 3 Masks Output the Exact Same y</span>
              <span className="slider-value-pill">x = {testX}</span>
            </div>
            <input
              type="range"
              min={-2}
              max={5}
              step={1}
              value={testX}
              onChange={(e) => {
              onInteract?.();
              setTestX(Number(e.target.value));
            }}
            />
            <div style={{ fontSize: '13px', marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <span>Expanded: <strong>y = {yExpanded}</strong></span>
              <span>
                Factorised:{' '}
                <strong>{hasRealRoots ? `y = ${yFactorised}` : 'N/A (Δ < 0)'}</strong>
              </span>
              <span>Turning Point: <strong>y = {yTurning}</strong></span>
              {isOffGrid && (
                <span className="badge badge-amber" style={{ fontSize: '11px' }}>
                  (off grid)
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <SvgParabolaGraph
            a={cur.a}
            b={cur.b}
            c={cur.c}
            xMin={-4}
            xMax={6}
            yMin={-6}
            yMax={8}
            highlightYIntercept={activeMask === 'expanded'}
            highlightXIntercepts={activeMask === 'factorised'}
            highlightVertex={activeMask === 'turning'}
            showAxisOfSymmetry={activeMask === 'turning'}
            extraPoints={[
              {
                x: testX,
                y: evalQuadratic(cur.a, cur.b, cur.c, testX),
                label: `(${testX}, ${yExpanded})`,
                color: '#1E293B',
                kind: 'point',
              },
            ]}
            caption="Click any of the 3 masks on the left to spotlight the feature it reveals on this single parabola."
          />
        </div>
      </div>
    </div>
  );
};
