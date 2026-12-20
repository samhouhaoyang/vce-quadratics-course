import { cleanZero, discriminant, gcd, simplifyFraction, simplifySurd } from './algebra';

export const MATH_COLORS = {
  a: '#BE123C',
  b: '#9A4806',
  c: '#046C4E',
  h: '#1D4ED8',
  k: '#7E22CE',
  x: '#0F766E',
  y: '#3730A3',
} as const;

export function colorTex(hex: string, expr: string): string {
  return `\\textcolor{${hex}}{${expr}}`;
}

export function formatNumber(n: number): string {
  const v = cleanZero(n);
  if (Number.isInteger(v)) {
    return String(v);
  }
  return String(Number(v.toFixed(4)));
}

export function formatFractionLatex(num: number, den: number): string {
  const frac = simplifyFraction(num, den);
  if (frac.num === 0) return '0';
  if (frac.den === 1) return String(frac.num);
  if (frac.num < 0) {
    return `-\\frac{${Math.abs(frac.num)}}{${frac.den}}`;
  }
  return `\\frac{${frac.num}}{${frac.den}}`;
}

export function formatSignedTerm(
  coeff: number,
  variable: string,
  isFirst: boolean,
  colorHex?: string
): string {
  const c = cleanZero(coeff);
  if (c === 0) return '';

  const absVal = Math.abs(c);
  const magStr = variable && absVal === 1 ? '' : formatNumber(absVal);

  if (isFirst) {
    if (c < 0) {
      const signed = colorHex ? colorTex(colorHex, `-${magStr}`) : `-${magStr}`;
      return `${signed}${variable}`;
    }
    const coloredMag = colorHex && magStr ? colorTex(colorHex, magStr) : magStr;
    return `${coloredMag}${variable}`;
  }

  const coloredMag = colorHex && magStr ? colorTex(colorHex, magStr) : magStr;
  return c < 0 ? ` - ${coloredMag}${variable}` : ` + ${coloredMag}${variable}`;
}

export interface FormatQuadraticOptions {
  colorCoded?: boolean;
  lhs?: string;
  rhs?: string;
  variable?: string;
}

export function formatQuadraticExpanded(
  a: number,
  b: number,
  c: number,
  opts: FormatQuadraticOptions = {}
): string {
  const { colorCoded = false, lhs = 'y =', rhs, variable = 'x' } = opts;
  const aCol = colorCoded ? MATH_COLORS.a : undefined;
  const bCol = colorCoded ? MATH_COLORS.b : undefined;
  const cCol = colorCoded ? MATH_COLORS.c : undefined;

  const parts: string[] = [];

  if (cleanZero(a) !== 0) {
    parts.push(formatSignedTerm(a, `${variable}^2`, true, aCol));
  }
  if (cleanZero(b) !== 0) {
    parts.push(formatSignedTerm(b, variable, parts.length === 0, bCol));
  }
  if (cleanZero(c) !== 0 || parts.length === 0) {
    const cVal = cleanZero(c);
    if (parts.length === 0) {
      const cText = formatNumber(cVal);
      parts.push(cCol ? colorTex(cCol, cText) : cText);
    } else {
      const absC = formatNumber(Math.abs(cVal));
      const cText = cCol ? colorTex(cCol, absC) : absC;
      parts.push(cVal < 0 ? ` - ${cText}` : ` + ${cText}`);
    }
  }

  const expr = parts.join('');
  if (rhs !== undefined) {
    return `${expr} = ${rhs}`;
  }
  return lhs ? `${lhs} ${expr}` : expr;
}

export function latexToPlainMath(latex: string): string {
  let s = latex;
  // Unwrap nested \textcolor{...}{...}, \text{...}, and \underbrace{...}_{...}
  for (let i = 0; i < 4; i++) {
    s = s
      .replace(/\\textcolor\{[^}]*\}\{([^{}]*)\}/g, '$1')
      .replace(/\\text\{([^{}]*)\}/g, '$1')
      .replace(/\\underbrace\{([^{}]*)\}_\{[^{}]*\}/g, '$1')
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_m, n: string, d: string) => {
        const nWrap = /[+\-\s]/.test(n.trim()) ? `(${n.trim()})` : n.trim();
        const dWrap = /[+\-\s]/.test(d.trim()) ? `(${d.trim()})` : d.trim();
        return `${nWrap}/${dWrap}`;
      })
      .replace(/\\sqrt\{([^{}]*)\}/g, '√$1');
  }
  return s
    .replace(/\\left|\\right/g, '')
    .replace(/\\pm/g, '±')
    .replace(/\\times|\\cdot/g, '×')
    .replace(/\\Longrightarrow|\\implies/g, '→')
    .replace(/\\neq/g, '≠')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\quad|\\qquad|\\;|\\,|\\!/g, ' ')
    .replace(/\^2\b/g, '²')
    .replace(/\\\\/g, '; ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatTurningPointForm(
  a: number,
  h: number,
  k: number,
  opts: { colorCoded?: boolean; lhs?: string } = {}
): string {
  const { colorCoded = false, lhs = 'y =' } = opts;
  const aClean = cleanZero(a);
  const hClean = cleanZero(h);
  const kClean = cleanZero(k);

  if (aClean === 0) {
    const kStr = formatNumber(kClean);
    const kText = colorCoded ? colorTex(MATH_COLORS.k, kStr) : kStr;
    return lhs ? `${lhs} ${kText}` : kText;
  }

  let aPrefix = '';
  if (aClean === -1) {
    aPrefix = colorCoded ? colorTex(MATH_COLORS.a, '-') : '-';
  } else if (aClean !== 1) {
    const aStr = formatNumber(aClean);
    aPrefix = colorCoded ? colorTex(MATH_COLORS.a, aStr) : aStr;
  }

  let squaredPart: string;
  if (hClean === 0) {
    squaredPart = 'x^2';
  } else {
    const absH = formatNumber(Math.abs(hClean));
    const hText = colorCoded ? colorTex(MATH_COLORS.h, absH) : absH;
    const op = hClean > 0 ? '-' : '+';
    squaredPart = `(x ${op} ${hText})^2`;
  }

  let kPart = '';
  if (kClean !== 0) {
    const absK = formatNumber(Math.abs(kClean));
    const kText = colorCoded ? colorTex(MATH_COLORS.k, absK) : absK;
    kPart = kClean > 0 ? ` + ${kText}` : ` - ${kText}`;
  }

  const body = `${aPrefix}${squaredPart}${kPart}`;
  return lhs ? `${lhs} ${body}` : body;
}

export function formatFactorisedForm(
  a: number,
  r1: number,
  r2: number,
  opts: { colorCoded?: boolean; lhs?: string; rhs?: string } = {}
): string {
  const { colorCoded = false, lhs = 'y =', rhs } = opts;
  const aClean = cleanZero(a);
  const r1Clean = cleanZero(r1);
  const r2Clean = cleanZero(r2);

  if (aClean === 0) {
    const zeroText = colorCoded ? colorTex(MATH_COLORS.a, '0') : '0';
    if (rhs !== undefined) return `${zeroText} = ${rhs}`;
    return lhs ? `${lhs} ${zeroText}` : zeroText;
  }

  let aPrefix = '';
  if (aClean === -1) {
    aPrefix = colorCoded ? colorTex(MATH_COLORS.a, '-') : '-';
  } else if (aClean !== 1) {
    const aStr = formatNumber(aClean);
    aPrefix = colorCoded ? colorTex(MATH_COLORS.a, aStr) : aStr;
  }

  const formatFactor = (r: number): string => {
    if (r === 0) return 'x';
    const op = r > 0 ? '-' : '+';
    const mag = formatNumber(Math.abs(r));
    const magText = colorCoded ? colorTex(MATH_COLORS.x, mag) : mag;
    return `(x ${op} ${magText})`;
  };

  let body: string;
  if (r1Clean === 0 && r2Clean === 0) {
    body = `${aPrefix}x^2`;
  } else if (r1Clean === 0) {
    body = `${aPrefix}x${formatFactor(r2Clean)}`;
  } else if (r2Clean === 0) {
    body = `${aPrefix}x${formatFactor(r1Clean)}`;
  } else if (r1Clean === r2Clean) {
    body = `${aPrefix}${formatFactor(r1Clean)}^2`;
  } else {
    body = `${aPrefix}${formatFactor(r1Clean)}${formatFactor(r2Clean)}`;
  }

  if (rhs !== undefined) {
    return `${body} = ${rhs}`;
  }
  return lhs ? `${lhs} ${body}` : body;
}

export function formatLinear(m: number, q: number, lhs = 'y ='): string {
  const parts: string[] = [];
  if (cleanZero(m) !== 0) {
    parts.push(formatSignedTerm(m, 'x', true));
  }
  if (cleanZero(q) !== 0 || parts.length === 0) {
    const qClean = cleanZero(q);
    if (parts.length === 0) {
      parts.push(formatNumber(qClean));
    } else {
      parts.push(qClean < 0 ? ` - ${formatNumber(Math.abs(qClean))}` : ` + ${formatNumber(qClean)}`);
    }
  }
  return lhs ? `${lhs} ${parts.join('')}` : parts.join('');
}

export function formatCoordinate(x: number, y: number): string {
  return `(${formatNumber(x)}, ${formatNumber(y)})`;
}

export function formatExactFractionOrInt(num: number, den: number): string {
  return formatFractionLatex(num, den);
}

/**
 * Formats exact real roots of integer-coefficient ax^2 + bx + c = 0 in simplest VCE form.
 */
export function formatExactQuadRootsLatex(a: number, b: number, c: number): string {
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) return '\\text{No real solutions}';
    return `x = ${formatFractionLatex(-c, b)}`;
  }
  const d = discriminant(a, b, c);
  if (d < 0) {
    return '\\text{No real solutions}';
  }
  if (d === 0) {
    return `x = ${formatFractionLatex(-b, 2 * a)}`;
  }

  const surd = simplifySurd(d);
  if (surd.radicand === 1) {
    // Rational roots sorted ascending
    const fracs = [
      simplifyFraction(-b - surd.coeff, 2 * a),
      simplifyFraction(-b + surd.coeff, 2 * a),
    ].sort((u, v) => u.num / u.den - v.num / v.den);
    const f1 = formatFractionLatex(fracs[0].num, fracs[0].den);
    const f2 = formatFractionLatex(fracs[1].num, fracs[1].den);
    return f1 === f2 ? `x = ${f1}` : `x = ${f1},\\; x = ${f2}`;
  }

  // Irrational roots: (-b ± surdCoeff * sqrt(radicand)) / (2a)
  let lead = -b;
  let surdCoeff = surd.coeff;
  let den = 2 * a;

  if (den < 0) {
    lead = -lead;
    den = -den;
  }

  const common = gcd(gcd(Math.abs(lead), surdCoeff), den);
  lead /= common;
  surdCoeff /= common;
  den /= common;

  const surdText =
    surdCoeff === 1
      ? `\\sqrt{${surd.radicand}}`
      : `${surdCoeff}\\sqrt{${surd.radicand}}`;

  if (den === 1) {
    if (lead === 0) {
      return `x = \\pm ${surdText}`;
    }
    return `x = ${lead} \\pm ${surdText}`;
  }

  if (lead === 0) {
    return `x = \\pm \\frac{${surdText}}{${den}}`;
  }
  return `x = \\frac{${lead} \\pm ${surdText}}{${den}}`;
}

/**
 * Formats canonical ASCII representation for a root list (used as AnswerSpec.canonical).
 */
export function formatExactQuadRootsCanonical(a: number, b: number, c: number): string {
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) return 'No real solutions';
    const f = simplifyFraction(-c, b);
    return f.den === 1 ? String(f.num) : `${f.num}/${f.den}`;
  }
  const d = discriminant(a, b, c);
  if (d < 0) {
    return 'No real solutions';
  }
  if (d === 0) {
    const f = simplifyFraction(-b, 2 * a);
    return f.den === 1 ? String(f.num) : `${f.num}/${f.den}`;
  }
  const surd = simplifySurd(d);
  if (surd.radicand === 1) {
    const fracs = [
      simplifyFraction(-b - surd.coeff, 2 * a),
      simplifyFraction(-b + surd.coeff, 2 * a),
    ].sort((u, v) => u.num / u.den - v.num / v.den);
    const s1 = fracs[0].den === 1 ? String(fracs[0].num) : `${fracs[0].num}/${fracs[0].den}`;
    const s2 = fracs[1].den === 1 ? String(fracs[1].num) : `${fracs[1].num}/${fracs[1].den}`;
    return `${s1}, ${s2}`;
  }

  let lead = -b;
  let surdCoeff = surd.coeff;
  let den = 2 * a;
  if (den < 0) {
    lead = -lead;
    den = -den;
  }
  const common = gcd(gcd(Math.abs(lead), surdCoeff), den);
  lead /= common;
  surdCoeff /= common;
  den /= common;

  const surdPart = surdCoeff === 1 ? `√${surd.radicand}` : `${surdCoeff}√${surd.radicand}`;
  if (den === 1) {
    return lead === 0 ? `±${surdPart}` : `${lead} ± ${surdPart}`;
  }
  return lead === 0 ? `±${surdPart}/${den}` : `(${lead} ± ${surdPart})/${den}`;
}
