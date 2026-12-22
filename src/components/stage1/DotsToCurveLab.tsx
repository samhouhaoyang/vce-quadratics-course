import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { evalQuadratic } from '../../math/algebra';
import { GraphMarker } from '../../types/course';
import { MathInline } from '../common/MathText';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

const DENSITY_STOPS = [1, 3, 7, 13, 31, 61, Infinity] as const;

const DENSITY_EXPLANATIONS: Record<number, string> = {
  0: '1 single point: Impossible to tell whether the rule is a straight line, a parabola, or something else!',
  1: '3 points (Δx = 3): x = -3, 0, 3. A line only keeps going straight if the slope stays constant. Notice the parabola starts bending!',
  2: '7 points (every integer x, Δx = 1): x = -3, -2, -1, 0, 1, 2, 3. You can clearly see the symmetric U-shape vs the straight line.',
  3: '13 points (half-steps, Δx = 0.5): Decimal x-values like x = 0.5 and x = 1.5 exist between integers and fill the gaps.',
  4: '31 points (Δx = 0.2): The dots sit so close together your eyes almost start connecting them automatically.',
  5: '61 points (Δx = 0.1): Virtually indistinguishable from a solid curve — yet still only a tiny finite sample!',
  6: '∞ points (every real number x): Every decimal, fraction, and surd input produces a point. Together, infinitely many (x, y) dots form a continuous curve!',
};

function sampleDots(
  count: number,
  a: number,
  b: number,
  c: number,
  xMin = -3,
  xMax = 3
): GraphMarker[] {
  if (!Number.isFinite(count)) return [];
  if (count === 1) {
    return [{ x: 0, y: evalQuadratic(a, b, c, 0), color: '#4338CA', kind: 'point' }];
  }
  const pts: GraphMarker[] = [];
  for (let i = 0; i < count; i++) {
    const x = xMin + ((xMax - xMin) * i) / (count - 1);
    const y = evalQuadratic(a, b, c, x);
    pts.push({ x, y, color: a === 0 ? '#0F766E' : '#4338CA', kind: 'point' });
  }
  return pts;
}

interface DotsToCurveLabProps {
  onInteract?: () => void;
}

export const DotsToCurveLab: React.FC<DotsToCurveLabProps> = ({ onInteract }) => {
  const [mode, setMode] = useState<'compare' | 'linear' | 'quadratic'>('compare');
  const [densityIdx, setDensityIdx] = useState<number>(2);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setDensityIdx((prev) => {
        if (prev >= DENSITY_STOPS.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => window.clearInterval(timer);
  }, [playing]);

  const togglePlay = () => {
    onInteract?.();
    if (playing) {
      setPlaying(false);
      return;
    }
    if (densityIdx >= DENSITY_STOPS.length - 1) {
      setDensityIdx(0);
    }
    setPlaying(true);
  };

  const count = DENSITY_STOPS[densityIdx];
  const isContinuous = !Number.isFinite(count);
  const label = isContinuous ? '∞ (Solid Curve)' : `${count} point${count === 1 ? '' : 's'}`;

  const diffXs = [-2, -1, 0, 1, 2, 3];
  const linYs = diffXs.map((x) => 2 * x - 1);
  const quadYs = diffXs.map((x) => x * x - 2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="card">
        <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 800 }}>
          Lab 2: From Discrete Dots to Continuous Lines & Parabolas
        </h3>
        <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)', fontSize: '14.5px' }}>
          A graph is NOT a pre-drawn wire — it is simply <strong>every valid (x, y) point plotted at once</strong>.
          Drag the slider to increase how many <MathInline math="x" />-values we feed in, and watch dots
          evolve into a straight line or a smooth parabola.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
          <button
            type="button"
            className={`choice-btn ${mode === 'compare' ? 'selected' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => setMode('compare')}
          >
            Compare Linear vs Quadratic Side-by-Side
          </button>
          <button
            type="button"
            className={`choice-btn ${mode === 'linear' ? 'selected' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => setMode('linear')}
          >
            Linear Only: y = 2x - 1
          </button>
          <button
            type="button"
            className={`choice-btn ${mode === 'quadratic' ? 'selected' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => setMode('quadratic')}
          >
            Quadratic Only: y = x² - 2
          </button>
        </div>

        <div className="card-subtle" style={{ marginBottom: '16px' }}>
          <div className="slider-label-row" style={{ marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
            <span>Number of Points Plotted (for x between -3 and 3)</span>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                className={playing ? 'btn-secondary' : 'btn-primary'}
                style={{ padding: '5px 12px', fontSize: '12.5px' }}
                onClick={togglePlay}
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                {playing ? 'Pause' : 'Play Animation'}
              </button>
              <span className="slider-value-pill">{label}</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={DENSITY_STOPS.length - 1}
            step={1}
            value={densityIdx}
            onChange={(e) => {
              onInteract?.();
              setPlaying(false);
              setDensityIdx(Number(e.target.value));
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'var(--ink-muted)', marginTop: '4px' }}>
            <span>1 dot</span>
            <span>3</span>
            <span>7 (ints)</span>
            <span>13 (0.5)</span>
            <span>31</span>
            <span>61</span>
            <span>∞ curve</span>
          </div>
          <div className="feedback-box success" style={{ marginTop: '10px', background: '#EEF2FF', color: '#312E81', borderColor: '#C7D2FE' }}>
            {DENSITY_EXPLANATIONS[densityIdx]}
          </div>
        </div>

        <div className={mode === 'compare' ? 'grid-2' : undefined}>
          {(mode === 'compare' || mode === 'linear') && (
            <div>
              <h4 style={{ margin: '0 0 8px', textAlign: 'center' }}>
                Linear: <MathInline math="y = 2x - 1" /> (Highest power <MathInline math="x^1" />)
              </h4>
              <SvgParabolaGraph
                a={0}
                b={2}
                c={-1}
                xMin={-4}
                xMax={4}
                yMin={-8}
                yMax={8}
                showMainCurve={isContinuous}
                mainCurveColor="#0F766E"
                extraPoints={sampleDots(count, 0, 2, -1)}
                caption="Constant step of +2 every time x increases by 1 → Straight Line."
              />
            </div>
          )}

          {(mode === 'compare' || mode === 'quadratic') && (
            <div>
              <h4 style={{ margin: '0 0 8px', textAlign: 'center' }}>
                Quadratic: <MathInline math="y = x^2 - 2" /> (Highest power <MathInline math="x^2" />)
              </h4>
              <SvgParabolaGraph
                a={1}
                b={0}
                c={-2}
                xMin={-4}
                xMax={4}
                yMin={-8}
                yMax={8}
                showMainCurve={isContinuous}
                mainCurveColor="#4338CA"
                extraPoints={sampleDots(count, 1, 0, -2)}
                caption="Step size itself changes steadily (-3, -1, +1, +3, +5 for x = -2 to 3) → Smooth Symmetric Parabola."
              />
            </div>
          )}
        </div>
      </div>

      {/* First & Second Differences Comparison */}
      <div className="card">
        <h4 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 700 }}>
          Why Does <MathInline math="x^2" /> Bend While <MathInline math="x" /> Stays Straight? (First & Second Differences)
        </h4>
        <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
          Look at what happens to <MathInline math="y" /> each time <MathInline math="x" /> increases by <MathInline math="+1" />:
        </p>

        <div className="grid-2">
          <div className="card-subtle">
            <strong style={{ color: '#0F766E' }}>Linear (<MathInline math="y = 2x - 1" />)</strong>
            <table className="data-table" style={{ marginTop: '8px' }}>
              <thead>
                <tr>
                  <th>x</th>
                  <th>y</th>
                  <th>1st Difference (Δy)</th>
                </tr>
              </thead>
              <tbody>
                {diffXs.map((x, idx) => (
                  <tr key={x}>
                    <td>{x}</td>
                    <td>{linYs[idx]}</td>
                    <td>{idx === 0 ? '—' : `+${linYs[idx] - linYs[idx - 1]} (Constant!)`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card-subtle">
            <strong style={{ color: '#4338CA' }}>Quadratic (<MathInline math="y = x^2 - 2" />)</strong>
            <table className="data-table" style={{ marginTop: '8px' }}>
              <thead>
                <tr>
                  <th>x</th>
                  <th>y</th>
                  <th>1st Diff</th>
                  <th>2nd Diff</th>
                </tr>
              </thead>
              <tbody>
                {diffXs.map((x, idx) => {
                  const d1 = idx > 0 ? quadYs[idx] - quadYs[idx - 1] : null;
                  const prevD1 = idx > 1 ? quadYs[idx - 1] - quadYs[idx - 2] : null;
                  const d2 = d1 !== null && prevD1 !== null ? d1 - prevD1 : null;
                  return (
                    <tr key={x}>
                      <td>{x}</td>
                      <td>{quadYs[idx]}</td>
                      <td>{d1 === null ? '—' : d1 >= 0 ? `+${d1}` : d1}</td>
                      <td>{d2 === null ? '—' : `+${d2} (Constant!)`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
