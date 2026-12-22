import React, { useId, useRef, useState } from 'react';
import { evalQuadratic, exactRoots, turningPoint } from '../../math/algebra';
import { formatCoordinate, formatNumber, MATH_COLORS } from '../../math/format';
import { GraphMarker } from '../../types/course';

interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function overlapArea(a: Box, b: Box): number {
  const ox = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const oy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  return ox * oy;
}

function renderMarkerShape(
  kind: GraphMarker['kind'],
  cx: number,
  cy: number,
  color: string
): React.ReactNode {
  if (kind === 'turningPoint') {
    const r = 7;
    return (
      <polygon
        points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="1.8"
      />
    );
  }
  if (kind === 'xIntercept') {
    return (
      <circle
        cx={cx}
        cy={cy}
        r="5.5"
        fill="#FFFFFF"
        stroke={color}
        strokeWidth="2.8"
      />
    );
  }
  if (kind === 'offCurve') {
    return (
      <g>
        <circle cx={cx} cy={cy} r="6.5" fill={color} stroke="#FFFFFF" strokeWidth="1.8" />
        <path
          d={`M ${cx - 2.6} ${cy - 2.6} L ${cx + 2.6} ${cy + 2.6} M ${cx + 2.6} ${cy - 2.6} L ${cx - 2.6} ${cy + 2.6}`}
          stroke="#FFFFFF"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
    );
  }
  return <circle cx={cx} cy={cy} r="5.5" fill={color} stroke="#FFFFFF" strokeWidth="1.8" />;
}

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
  previewCurve?: { a: number; b: number; c: number; label?: string };
  linearOverlay?: { m: number; q: number; label?: string };
  xAxisLabel?: string;
  yAxisLabel?: string;
  domainClip?: [number, number];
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
  previewCurve,
  linearOverlay,
  xAxisLabel = 'x',
  yAxisLabel = 'y',
  domainClip,
  onGridClick,
  snapToInt = true,
  caption,
  mainCurveColor = '#4338CA',
  width = 440,
  height = 340,
}) => {
  const clipId = useId();
  const [hoverPt, setHoverPt] = useState<[number, number] | null>(null);
  const pointerDownRef = useRef(false);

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

  const buildQuadraticPath = (
    ca: number,
    cb: number,
    cc: number,
    clipRange?: [number, number]
  ): string => {
    const startX = clipRange ? Math.max(xMin, clipRange[0]) : xMin;
    const endX = clipRange ? Math.min(xMax, clipRange[1]) : xMax;
    if (endX <= startX) return '';
    const steps = 220;
    const cmds: string[] = [];
    const yMargin = (yMax - yMin) * 1.5;
    let penDown = false;
    for (let i = 0; i <= steps; i++) {
      const x = startX + ((endX - startX) * i) / steps;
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

  const getGridCoords = (e: React.PointerEvent<SVGSVGElement>): [number, number] | null => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const sx = ((e.clientX - rect.left) / rect.width) * width;
    const sy = ((e.clientY - rect.top) / rect.height) * height;
    if (sx < pad - 6 || sx > width - pad + 6 || sy < pad - 6 || sy > height - pad + 6) {
      return null;
    }
    return fromSvg(sx, sy);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onGridClick || e.button !== 0) return;
    pointerDownRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }
    const pt = getGridCoords(e);
    setHoverPt(pt);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onGridClick) return;
    if (e.pointerType === 'touch' && !pointerDownRef.current) return;
    setHoverPt(getGridCoords(e));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onGridClick) return;
    const wasDown = pointerDownRef.current;
    pointerDownRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const pt = getGridCoords(e);
    if (wasDown && pt) {
      onGridClick(pt[0], pt[1]);
    }
    if (e.pointerType === 'touch') {
      setHoverPt(null);
    }
  };

  const mainPath = showMainCurve ? buildQuadraticPath(a, b, c, domainClip) : '';
  const ghostPath = showGhostParent ? buildQuadraticPath(1, 0, 0) : '';
  const targetPath = targetCurve ? buildQuadraticPath(targetCurve.a, targetCurve.b, targetCurve.c) : '';
  const previewPath = previewCurve ? buildQuadraticPath(previewCurve.a, previewCurve.b, previewCurve.c) : '';

  // Deduplicate & build combined markers list for collision-free label placement
  const combinedMarkers: (GraphMarker & { preferred?: 'below' | 'above' | 'right' })[] = [];
  const near = (x1: number, y1: number, x2: number, y2: number) =>
    Math.abs(x1 - x2) < 1e-4 && Math.abs(y1 - y2) < 1e-4;

  const hasVertexAt = (x: number, y: number) =>
    highlightVertex && !!tp && near(tp.h, tp.k, x, y);

  if (highlightYIntercept && yInt >= yMin && yInt <= yMax && xMin <= 0 && xMax >= 0) {
    const dupOrigin =
      hasVertexAt(0, yInt) ||
      (highlightXIntercepts && Math.abs(yInt) < 1e-4 && roots.some((r) => Math.abs(r) < 1e-4));
    combinedMarkers.push({
      x: 0,
      y: yInt,
      label: dupOrigin ? undefined : `(0, ${formatNumber(yInt)})`,
      color: MATH_COLORS.c,
      kind: 'yIntercept',
      preferred: 'right',
    });
  }

  if (highlightXIntercepts) {
    roots.forEach((rx) => {
      if (rx >= xMin && rx <= xMax) {
        const suppressLabel = hasVertexAt(rx, 0);
        combinedMarkers.push({
          x: rx,
          y: 0,
          label: suppressLabel ? undefined : `(${formatNumber(rx)}, 0)`,
          color: MATH_COLORS.x,
          kind: 'xIntercept',
          preferred: 'above',
        });
      }
    });
  }

  if (highlightVertex && tp && tp.h >= xMin && tp.h <= xMax && tp.k >= yMin && tp.k <= yMax) {
    combinedMarkers.push({
      x: tp.h,
      y: tp.k,
      label: `TP ${formatCoordinate(tp.h, tp.k)}`,
      color: MATH_COLORS.k,
      kind: 'turningPoint',
      preferred: a >= 0 ? 'below' : 'above',
    });
  }

  extraPoints.forEach((pt) => {
    if (pt.x < xMin - 0.5 || pt.x > xMax + 0.5 || pt.y < yMin - 0.5 || pt.y > yMax + 0.5) {
      return;
    }
    combinedMarkers.push({
      ...pt,
      color: pt.color ?? MATH_COLORS.x,
      kind: pt.kind ?? 'point',
      preferred: 'right',
    });
  });

  // Collision-aware label placement seeded with tick labels & marker dots
  const placedBoxes: Box[] = [];
  xTicks.forEach((x) => {
    const sx = toSvgX(x);
    const sy = Math.min(height - pad + 14, axisOriginY + 14);
    placedBoxes.push({ x1: sx - 9, y1: sy - 9, x2: sx + 9, y2: sy + 3 });
  });
  yTicks.forEach((y) => {
    const sx = Math.max(pad - 6, axisOriginX - 6);
    const sy = toSvgY(y) + 3;
    placedBoxes.push({ x1: sx - 20, y1: sy - 9, x2: sx + 2, y2: sy + 3 });
  });
  combinedMarkers.forEach((m) => {
    const cx = toSvgX(m.x);
    const cy = toSvgY(m.y);
    placedBoxes.push({ x1: cx - 7, y1: cy - 7, x2: cx + 7, y2: cy + 7 });
  });

  const labelPlacements = combinedMarkers.map((m) => {
    if (!m.label) return null;
    const cx = toSvgX(m.x);
    const cy = toSvgY(m.y);
    const w = m.label.length * 6.3 + 6;
    const h = 13;

    const candidates: { lx: number; ly: number; anchor: 'start' | 'middle' | 'end' }[] =
      m.preferred === 'below'
        ? [
            { lx: cx, ly: cy + 18, anchor: 'middle' },
            { lx: cx, ly: cy - 12, anchor: 'middle' },
            { lx: cx + 10, ly: cy + 14, anchor: 'start' },
            { lx: cx - 10, ly: cy + 14, anchor: 'end' },
            { lx: cx + 10, ly: cy - 10, anchor: 'start' },
            { lx: cx - 10, ly: cy - 10, anchor: 'end' },
          ]
        : m.preferred === 'above'
          ? [
              { lx: cx, ly: cy - 12, anchor: 'middle' },
              { lx: cx, ly: cy + 18, anchor: 'middle' },
              { lx: cx + 10, ly: cy - 10, anchor: 'start' },
              { lx: cx - 10, ly: cy - 10, anchor: 'end' },
              { lx: cx + 10, ly: cy + 16, anchor: 'start' },
              { lx: cx - 10, ly: cy + 16, anchor: 'end' },
            ]
          : [
              { lx: cx + 10, ly: cy - 9, anchor: 'start' },
              { lx: cx + 10, ly: cy + 16, anchor: 'start' },
              { lx: cx - 10, ly: cy - 9, anchor: 'end' },
              { lx: cx - 10, ly: cy + 16, anchor: 'end' },
              { lx: cx, ly: cy - 12, anchor: 'middle' },
              { lx: cx, ly: cy + 18, anchor: 'middle' },
            ];

    let best = { lx: candidates[0].lx, ly: candidates[0].ly, anchor: candidates[0].anchor, box: { x1: 0, y1: 0, x2: 0, y2: 0 }, score: Infinity };

    for (const cnd of candidates) {
      let lx = cnd.lx;
      let ly = cnd.ly;
      let x1 = cnd.anchor === 'start' ? lx : cnd.anchor === 'end' ? lx - w : lx - w / 2;
      let x2 = x1 + w;
      if (x2 > width - 4) {
        const shift = x2 - (width - 4);
        lx -= shift;
        x1 -= shift;
        x2 -= shift;
      }
      if (x1 < 4) {
        const shift = 4 - x1;
        lx += shift;
        x1 += shift;
        x2 += shift;
      }
      if (ly < 14) ly = 14;
      if (ly > height - 4) ly = height - 4;
      const box: Box = { x1, y1: ly - h, x2, y2: ly + 2 };
      const overlap = placedBoxes.reduce((sum, b) => sum + overlapArea(box, b), 0);
      if (overlap < best.score) {
        best = { lx, ly, anchor: cnd.anchor, box, score: overlap };
        if (overlap === 0) break;
      }
    }

    placedBoxes.push(best.box);
    return { lx: best.lx, ly: best.ly, anchor: best.anchor };
  });

  const hasLegend = !!(showGhostParent || targetCurve || previewCurve || linearOverlay || domainClip);

  return (
    <div className="svg-graph-card">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="svg-graph"
        style={{
          cursor: onGridClick ? 'crosshair' : 'default',
          touchAction: onGridClick ? 'none' : 'manipulation',
        }}
        onPointerDown={onGridClick ? handlePointerDown : undefined}
        onPointerMove={onGridClick ? handlePointerMove : undefined}
        onPointerUp={onGridClick ? handlePointerUp : undefined}
        onPointerLeave={
          onGridClick
            ? () => {
                if (!pointerDownRef.current) setHoverPt(null);
              }
            : undefined
        }
        role="img"
        aria-label={`Cartesian coordinate graph${tp ? `, turning point ${formatCoordinate(tp.h, tp.k)}` : ''}, y-intercept (0, ${formatNumber(yInt)})`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={pad} y={pad} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Subtle grid background */}
        <rect x={pad} y={pad} width={plotW} height={plotH} fill="#FAFCFF" stroke="#D7E2F0" rx="6" />

        {/* Grid lines */}
        <g stroke="#E7EEF8" strokeWidth="1">
          {gridXs.map((x) => (
            <line key={`gx-${x}`} x1={toSvgX(x)} y1={pad} x2={toSvgX(x)} y2={height - pad} />
          ))}
          {gridYs.map((y) => (
            <line key={`gy-${y}`} x1={pad} y1={toSvgY(y)} x2={width - pad} y2={toSvgY(y)} />
          ))}
        </g>

        {/* Axes */}
        {yMin <= 0 && yMax >= 0 && (
          <>
            <line
              x1={pad}
              y1={toSvgY(0)}
              x2={width - pad}
              y2={toSvgY(0)}
              stroke="#475569"
              strokeWidth="1.6"
            />
            <polygon
              points={`${width - pad + 1},${toSvgY(0)} ${width - pad - 5},${toSvgY(0) - 3.5} ${width - pad - 5},${toSvgY(0) + 3.5}`}
              fill="#475569"
            />
          </>
        )}
        {xMin <= 0 && xMax >= 0 && (
          <>
            <line
              x1={toSvgX(0)}
              y1={pad}
              x2={toSvgX(0)}
              y2={height - pad}
              stroke="#475569"
              strokeWidth="1.6"
            />
            <polygon
              points={`${toSvgX(0)},${pad - 1} ${toSvgX(0) - 3.5},${pad + 5} ${toSvgX(0) + 3.5},${pad + 5}`}
              fill="#475569"
            />
          </>
        )}

        {/* Axis labels */}
        <text
          x={xAxisLabel.length > 2 ? width - 4 : width - pad + 10}
          y={xAxisLabel.length > 2 ? axisOriginY - 8 : axisOriginY + 4}
          textAnchor={xAxisLabel.length > 2 ? 'end' : 'start'}
          fontSize="11.5"
          fontWeight="700"
          fill="#334155"
        >
          {xAxisLabel}
        </text>
        <text
          x={axisOriginX + 8}
          y={pad - 10}
          fontSize="11.5"
          fontWeight="700"
          fill="#334155"
        >
          {yAxisLabel}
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
              stroke="#64748B"
              strokeWidth="1.9"
              strokeDasharray="5 5"
            />
          )}

          {targetPath && (
            <path
              d={targetPath}
              fill="none"
              stroke="#B45309"
              strokeWidth="2.5"
              strokeDasharray="7 5"
            />
          )}

          {previewPath && (
            <path
              d={previewPath}
              fill="none"
              stroke={MATH_COLORS.x}
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
          )}

          {linearOverlay && (
            <line
              x1={toSvgX(xMin)}
              y1={toSvgY(linearOverlay.m * xMin + linearOverlay.q)}
              x2={toSvgX(xMax)}
              y2={toSvgY(linearOverlay.m * xMax + linearOverlay.q)}
              stroke={MATH_COLORS.x}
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
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}

          {showMainCurve &&
            domainClip &&
            domainClip.map((dx, i) => {
              const dy = evalQuadratic(a, b, c, dx);
              if (dx < xMin || dx > xMax || dy < yMin || dy > yMax) return null;
              return (
                <circle
                  key={`dom-end-${i}`}
                  cx={toSvgX(dx)}
                  cy={toSvgY(dy)}
                  r="4"
                  fill={mainCurveColor}
                  stroke="#FFFFFF"
                  strokeWidth="1.4"
                />
              );
            })}
        </g>

        {/* Combined distinct-shape feature & extra markers with collision-free labels */}
        {combinedMarkers.map((m, idx) => {
          const cx = toSvgX(m.x);
          const cy = toSvgY(m.y);
          const color = m.color ?? MATH_COLORS.x;
          const lp = labelPlacements[idx];
          return (
            <g key={`mk-${idx}`}>
              {renderMarkerShape(m.kind, cx, cy, color)}
              {m.label && lp && (
                <text
                  x={lp.lx}
                  y={lp.ly}
                  textAnchor={lp.anchor}
                  fontSize="11"
                  fontWeight="700"
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  paintOrder="stroke"
                >
                  {m.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Live pointer preview crosshair when interactive */}
        {onGridClick && hoverPt && (
          <g pointerEvents="none">
            <circle
              cx={toSvgX(hoverPt[0])}
              cy={toSvgY(hoverPt[1])}
              r="5"
              fill="rgba(67, 56, 202, 0.22)"
              stroke="#4338CA"
              strokeWidth="1.5"
            />
            <text
              x={hoverPt[0] > xMax - 2 ? toSvgX(hoverPt[0]) - 8 : toSvgX(hoverPt[0]) + 8}
              y={hoverPt[1] > yMax - 1 ? toSvgY(hoverPt[1]) + 15 : toSvgY(hoverPt[1]) - 8}
              textAnchor={hoverPt[0] > xMax - 2 ? 'end' : 'start'}
              fontSize="11"
              fontWeight="700"
              fill="#4338CA"
              stroke="#ffffff"
              strokeWidth="3"
              paintOrder="stroke"
            >
              ({hoverPt[0]}, {hoverPt[1]})
            </text>
          </g>
        )}
      </svg>

      {hasLegend && (
        <div className="graph-legend-bar">
          {showGhostParent && (
            <span className="graph-legend-item" style={{ color: '#526075' }}>
              <span className="swatch-line" /> y = x² (reference)
            </span>
          )}
          {targetCurve && (
            <span className="graph-legend-item" style={{ color: '#B45309' }}>
              <span className="swatch-line" /> {targetCurve.label ?? 'Target parabola'}
            </span>
          )}
          {previewCurve && (
            <span className="graph-legend-item" style={{ color: MATH_COLORS.x }}>
              <span className="swatch-line" /> {previewCurve.label ?? 'Your preview curve'}
            </span>
          )}
          {linearOverlay && (
            <span className="graph-legend-item" style={{ color: MATH_COLORS.x }}>
              <span className="swatch-line" /> {linearOverlay.label ?? 'Line overlay'}
            </span>
          )}
          {domainClip && (
            <span className="graph-legend-item" style={{ color: mainCurveColor }}>
              <span
                className="swatch-shape swatch-circle"
                style={{ background: mainCurveColor, width: 8, height: 8 }}
              />{' '}
              Domain: [{formatNumber(domainClip[0])}, {formatNumber(domainClip[1])}]
            </span>
          )}
        </div>
      )}

      {caption && <p className="svg-caption">{caption}</p>}
    </div>
  );
};
