import React, { useId, useState } from 'react';
import { evalQuadratic, exactRoots, turningPoint } from '../../math/algebra';
import { formatCoordinate, formatNumber, MATH_COLORS } from '../../math/format';
import { GraphMarker } from '../../types/course';

export interface SvgParabolaGraphProps {
  a: number;
  b: number;
  c: number;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  showMainCurve?: boolean;
  showGhostParent?: boolean;
  showAxisOfSymmetry?: boolean;
  highlightVertex?: boolean;
  highlightYIntercept?: boolean;
  highlightXIntercepts?: boolean;
  extraPoints?: GraphMarker[];
  targetCurve?: { a: number; b: number; c: number; label?: string };
  linearOverlay?: { m: number; q: number; label?: string };
  onGridClick?: (x: number, y: number) => void;
  snapToInt?: boolean;
  caption?: string;
  mainCurveColor?: string;
  width?: number;
  height?: number;
}

export const SvgParabolaGraph: React.FC<SvgParabolaGraphProps> = ({
  a,
  b,
  c,
  xMin = -7,
  xMax = 7,
  yMin = -9,
  yMax = 9,
  showMainCurve = true,
  showGhostParent = false,
  showAxisOfSymmetry = false,
  highlightVertex = false,
  highlightYIntercept = false,
  highlightXIntercepts = false,
  extraPoints = [],
  targetCurve,
  linearOverlay,
  onGridClick,
  snapToInt = true,
  caption,
  mainCurveColor = '#1D4ED8',
  width = 440,
  height = 340,
}) => {
  const clipId = useId();
  const [hoverPt, setHoverPt] = useState<[number, number] | null>(null);

  const pad = 34;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;

  const toSvgX = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => pad + ((yMax - y) / (yMax - yMin)) * plotH;

  const fromSvg = (svgX: number, svgY: number): [number, number] => {
    const rawX = xMin + ((svgX - pad) / plotW) * (xMax - xMin);
    const rawY = yMax - ((svgY - pad) / plotH) * (yMax - yMin);
    if (snapToInt) {
      return [
        Math.max(Math.ceil(xMin), Math.min(Math.floor(xMax), Math.round(rawX))),
        Math.max(Math.ceil(yMin), Math.min(Math.floor(yMax), Math.round(rawY))),
      ];
    }
    return [Number(rawX.toFixed(1)), Number(rawY.toFixed(1))];
  };

  const buildQuadraticPath = (ca: number, cb: number, cc: number): string => {
    const steps = 220;
    const cmds: string[] = [];
    const yMargin = (yMax - yMin) * 1.5;
    let penDown = false;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((xMax - xMin) * i) / steps;
      const y = evalQuadratic(ca, cb, cc, x);
      if (y < yMin - yMargin || y > yMax + yMargin) {
        penDown = false;
        continue;
      }
      const sx = toSvgX(x).toFixed(2);
      const sy = toSvgY(y).toFixed(2);
      cmds.push(`${penDown ? 'L' : 'M'} ${sx} ${sy}`);
      penDown = true;
    }
    return cmds.join(' ');
  };

  const niceStep = (span: number, targetTicks = 8): number => {
    const safeSpan = Math.max(1, span);
    if (safeSpan <= 14) return 1;
    const raw = safeSpan / targetTicks;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    if (norm <= 1) return mag;
    if (norm <= 2) return 2 * mag;
    if (norm <= 5) return 5 * mag;
    return 10 * mag;
  };

  const buildSteps = (min: number, max: number, step: number, skipZero = false): number[] => {
    const out: number[] = [];
    const start = Math.ceil(min / step) * step;
    for (let v = start; v <= max + step * 1e-6; v += step) {
      const clean = Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(6));
      if (skipZero && clean === 0) continue;
      if (clean >= min - 1e-6 && clean <= max + 1e-6) {
        out.push(clean);
      }
    }
    return out;
  };

  const xGridStep = niceStep(xMax - xMin, 8);
  const yGridStep = niceStep(yMax - yMin, 8);
  const gridXs = buildSteps(xMin, xMax, xGridStep);
  const gridYs = buildSteps(yMin, yMax, yGridStep);
  const xTicks = buildSteps(xMin, xMax, xGridStep, true);
  const yTicks = buildSteps(yMin, yMax, yGridStep, true);

  const tp = Math.abs(a) > 1e-9 ? turningPoint(a, b, c) : null;
  const roots = Math.abs(a) > 1e-9 ? exactRoots(a, b, c) : [];
  const yInt = c;

  const axisOriginX = Math.max(pad, Math.min(width - pad, toSvgX(0)));
  const axisOriginY = Math.max(pad, Math.min(height - pad, toSvgY(0)));

  const handleSvgEvent = (e: React.MouseEvent<SVGSVGElement>, isClick: boolean) => {
    if (!onGridClick && !isClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * width;
    const sy = ((e.clientY - rect.top) / rect.height) * height;
    if (sx < pad - 6 || sx > width - pad + 6 || sy < pad - 6 || sy > height - pad + 6) {
      if (!isClick) setHoverPt(null);
      return;
    }
    const [gx, gy] = fromSvg(sx, sy);
    if (!isClick) {
      setHoverPt([gx, gy]);
    } else if (onGridClick) {
      onGridClick(gx, gy);
    }
  };

  const mainPath = showMainCurve ? buildQuadraticPath(a, b, c) : '';
  const ghostPath = showGhostParent ? buildQuadraticPath(1, 0, 0) : '';
  const targetPath = targetCurve ? buildQuadraticPath(targetCurve.a, targetCurve.b, targetCurve.c) : '';

  return (
    <div className="svg-graph-card">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="svg-graph"
        style={{ cursor: onGridClick ? 'crosshair' : 'default' }}
        onMouseMove={onGridClick ? (e) => handleSvgEvent(e, false) : undefined}
        onMouseLeave={onGridClick ? () => setHoverPt(null) : undefined}
        onClick={onGridClick ? (e) => handleSvgEvent(e, true) : undefined}
        role="img"
        aria-label="Cartesian coordinate plane showing quadratic function graph"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={pad} y={pad} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Subtle grid background */}
        <rect x={pad} y={pad} width={plotW} height={plotH} fill="#FCFBF9" stroke="#E5E2DC" />

        {/* Grid lines */}
        <g stroke="#ECE8E0" strokeWidth="1">
          {gridXs.map((x) => (
            <line key={`gx-${x}`} x1={toSvgX(x)} y1={pad} x2={toSvgX(x)} y2={height - pad} />
          ))}
          {gridYs.map((y) => (
            <line key={`gy-${y}`} x1={pad} y1={toSvgY(y)} x2={width - pad} y2={toSvgY(y)} />
          ))}
        </g>

        {/* Axes */}
        {yMin <= 0 && yMax >= 0 && (
          <line
            x1={pad}
            y1={toSvgY(0)}
            x2={width - pad}
            y2={toSvgY(0)}
            stroke="#475569"
            strokeWidth="1.6"
          />
        )}
        {xMin <= 0 && xMax >= 0 && (
          <line
            x1={toSvgX(0)}
            y1={pad}
            x2={toSvgX(0)}
            y2={height - pad}
            stroke="#475569"
            strokeWidth="1.6"
          />
        )}

        {/* Axis labels */}
        <text
          x={width - pad + 10}
          y={axisOriginY + 4}
          fontSize="12"
          fontWeight="700"
          fill="#334155"
        >
          x
        </text>
        <text
          x={axisOriginX + 8}
          y={pad - 10}
          fontSize="12"
          fontWeight="700"
          fill="#334155"
        >
          y
        </text>

        {/* Tick labels */}
        <g fontSize="10" fill="#64748B" textAnchor="middle">
          {xTicks.map((x) => (
            <text
              key={`tx-${x}`}
              x={toSvgX(x)}
              y={Math.min(height - pad + 14, axisOriginY + 14)}
            >
              {x}
            </text>
          ))}
        </g>
        <g fontSize="10" fill="#64748B" textAnchor="end">
          {yTicks.map((y) => (
            <text
              key={`ty-${y}`}
              x={Math.max(pad - 6, axisOriginX - 6)}
              y={toSvgY(y) + 3}
            >
              {y}
            </text>
          ))}
        </g>

        {/* Clipped curves & overlays */}
        <g clipPath={`url(#${clipId})`}>
          {showGhostParent && ghostPath && (
            <path
              d={ghostPath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.8"
              strokeDasharray="5 5"
            />
          )}

          {targetPath && (
            <path
              d={targetPath}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.4"
              strokeDasharray="7 5"
            />
          )}

          {linearOverlay && (
            <line
              x1={toSvgX(xMin)}
              y1={toSvgY(linearOverlay.m * xMin + linearOverlay.q)}
              x2={toSvgX(xMax)}
              y2={toSvgY(linearOverlay.m * xMax + linearOverlay.q)}
              stroke="#0D9488"
              strokeWidth="2.3"
              strokeDasharray="6 4"
            />
          )}

          {showAxisOfSymmetry && tp && (
            <line
              x1={toSvgX(tp.h)}
              y1={pad}
              x2={toSvgX(tp.h)}
              y2={height - pad}
              stroke={MATH_COLORS.h}
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
          )}

          {showMainCurve && mainPath && (
            <path
              d={mainPath}
              fill="none"
              stroke={mainCurveColor}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          )}
        </g>

        {/* Feature markers */}
        {highlightYIntercept && yInt >= yMin && yInt <= yMax && xMin <= 0 && xMax >= 0 && (
          <g>
            <circle cx={toSvgX(0)} cy={toSvgY(yInt)} r="5.5" fill={MATH_COLORS.c} stroke="#fff" strokeWidth="1.8" />
            <text
              x={toSvgX(0) + 8}
              y={toSvgY(yInt) - 8}
              fontSize="11"
              fontWeight="700"
              fill={MATH_COLORS.c}
              stroke="#ffffff"
              strokeWidth="3"
              paintOrder="stroke"
            >
              (0, {formatNumber(yInt)})
            </text>
          </g>
        )}

        {highlightXIntercepts &&
          roots.map((rx, idx) =>
            rx >= xMin && rx <= xMax ? (
              <g key={`xint-${idx}`}>
                <circle cx={toSvgX(rx)} cy={toSvgY(0)} r="5.5" fill={MATH_COLORS.x} stroke="#fff" strokeWidth="1.8" />
                <text
                  x={toSvgX(rx)}
                  y={toSvgY(0) - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={MATH_COLORS.x}
                  stroke="#ffffff"
                  strokeWidth="3"
                  paintOrder="stroke"
                >
                  ({formatNumber(rx)}, 0)
                </text>
              </g>
            ) : null
          )}

        {highlightVertex && tp && tp.h >= xMin && tp.h <= xMax && tp.k >= yMin && tp.k <= yMax && (
          <g>
            <circle cx={toSvgX(tp.h)} cy={toSvgY(tp.k)} r="6" fill={MATH_COLORS.k} stroke="#fff" strokeWidth="2" />
            <text
              x={toSvgX(tp.h)}
              y={a >= 0 ? toSvgY(tp.k) + 17 : toSvgY(tp.k) - 11}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill={MATH_COLORS.k}
              stroke="#ffffff"
              strokeWidth="3.5"
              paintOrder="stroke"
            >
              TP {formatCoordinate(tp.h, tp.k)}
            </text>
          </g>
        )}

        {/* Extra plotted points */}
        {extraPoints.map((pt, idx) => {
          if (pt.x < xMin - 0.5 || pt.x > xMax + 0.5 || pt.y < yMin - 0.5 || pt.y > yMax + 0.5) {
            return null;
          }
          const color = pt.color ?? '#0D9488';
          return (
            <g key={`ep-${idx}`}>
              <circle
                cx={toSvgX(pt.x)}
                cy={toSvgY(pt.y)}
                r={pt.kind === 'offCurve' ? 6 : 5.5}
                fill={color}
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />
              {pt.label && (
                <text
                  x={toSvgX(pt.x) + 8}
                  y={toSvgY(pt.y) - 8}
                  fontSize="11"
                  fontWeight="700"
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="3"
                  paintOrder="stroke"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Hover preview crosshair when interactive */}
        {onGridClick && hoverPt && (
          <g pointerEvents="none">
            <circle
              cx={toSvgX(hoverPt[0])}
              cy={toSvgY(hoverPt[1])}
              r="5"
              fill="rgba(29, 78, 216, 0.25)"
              stroke="#1D4ED8"
              strokeWidth="1.5"
            />
            <text
              x={toSvgX(hoverPt[0]) + 8}
              y={toSvgY(hoverPt[1]) - 8}
              fontSize="11"
              fontWeight="700"
              fill="#1D4ED8"
              stroke="#ffffff"
              strokeWidth="3"
              paintOrder="stroke"
            >
              ({hoverPt[0]}, {hoverPt[1]})
            </text>
          </g>
        )}

        {/* Ghost legend */}
        {showGhostParent && (
          <text x={pad + 8} y={pad + 15} fontSize="10.5" fill="#64748B" fontWeight="600">
            --- y = x² (reference)
          </text>
        )}
        {targetCurve && (
          <text x={pad + 8} y={pad + (showGhostParent ? 30 : 15)} fontSize="10.5" fill="#D97706" fontWeight="700">
            --- {targetCurve.label ?? 'Target parabola'}
          </text>
        )}
      </svg>
      {caption && <p className="svg-caption">{caption}</p>}
    </div>
  );
};
