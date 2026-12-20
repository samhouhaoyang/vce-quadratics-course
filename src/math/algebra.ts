export interface Fraction {
  num: number;
  den: number;
}

export interface SimplifiedSurd {
  coeff: number;
  radicand: number;
}

export function cleanZero(n: number): number {
  return Math.abs(n) < 1e-12 ? 0 : n;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0 ? 1 : x;
}

export function simplifyFraction(num: number, den: number): Fraction {
  if (den === 0) {
    throw new Error('Denominator cannot be zero');
  }
  const n0 = cleanZero(num);
  if (n0 === 0) {
    return { num: 0, den: 1 };
  }
  const sign = den < 0 ? -1 : 1;
  const n = Math.round(n0 * sign);
  const d = Math.round(Math.abs(den));
  const g = gcd(n, d);
  return { num: cleanZero(n / g), den: d / g };
}

export function simplifySurd(n: number): SimplifiedSurd {
  const n0 = cleanZero(n);
  if (n0 < 0) {
    throw new Error('Cannot take real square root of a negative integer');
  }
  if (n0 === 0) {
    return { coeff: 0, radicand: 1 };
  }
  let coeff = 1;
  let radicand = Math.round(n0);
  for (let factor = 2; factor * factor <= radicand; factor++) {
    while (radicand % (factor * factor) === 0) {
      coeff *= factor;
      radicand /= factor * factor;
    }
  }
  return { coeff, radicand };
}

export function evalQuadratic(a: number, b: number, c: number, x: number): number {
  return cleanZero(a * x * x + b * x + c);
}

export function discriminant(a: number, b: number, c: number): number {
  return cleanZero(b * b - 4 * a * c);
}

export function turningPoint(a: number, b: number, c: number): { h: number; k: number } {
  if (Math.abs(a) < 1e-12) {
    throw new Error('Quadratic coefficient a cannot be zero for turningPoint');
  }
  const h = cleanZero(-b / (2 * a));
  const k = cleanZero(evalQuadratic(a, b, c, h));
  return { h, k };
}

export function exactRoots(a: number, b: number, c: number): number[] {
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) return [];
    return [cleanZero(-c / b)];
  }
  const d = discriminant(a, b, c);
  if (d < -1e-12) {
    return [];
  }
  if (Math.abs(d) < 1e-12) {
    return [cleanZero(-b / (2 * a))];
  }
  const sqrtD = Math.sqrt(d);
  const r1 = cleanZero((-b - sqrtD) / (2 * a));
  const r2 = cleanZero((-b + sqrtD) / (2 * a));
  return [r1, r2].sort((u, v) => u - v);
}

export function isPerfectSquare(n: number): boolean {
  if (n < 0) return false;
  const r = Math.round(Math.sqrt(n));
  return r * r === n;
}
