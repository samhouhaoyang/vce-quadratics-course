import { describe, expect, it } from 'vitest';
import {
  discriminant,
  evalQuadratic,
  exactRoots,
  gcd,
  simplifyFraction,
  simplifySurd,
  turningPoint,
} from '../algebra';
import { checkAnswer, parseCoordinate, parseNumberExpr, parseRootList } from '../answerParser';
import {
  formatCoordinate,
  formatExactQuadRootsCanonical,
  formatExactQuadRootsLatex,
  formatFactorisedForm,
  formatLinear,
  formatQuadraticExpanded,
  formatTurningPointForm,
} from '../format';
import {
  generateCompletingSquareQuestion,
  generateDiscriminantFormulaQuestion,
  generateFactorisingNFLQuestion,
  generateSketchingQuestion,
  generateSubstitutionQuestion,
} from '../generators';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function assertCleanLatex(latex: string) {
  expect(latex).not.toContain('+ -');
  expect(latex).not.toContain('- -');
  expect(latex).not.toContain('+ 0x');
  expect(latex).not.toContain('NaN');
  expect(latex).not.toContain('undefined');
}

describe('algebra helpers', () => {
  it('computes gcd and simplifies fractions with positive denominator', () => {
    expect(gcd(12, 18)).toBe(6);
    expect(simplifyFraction(-6, -8)).toEqual({ num: 3, den: 4 });
    expect(simplifyFraction(6, -8)).toEqual({ num: -3, den: 4 });
    expect(simplifyFraction(0, -5)).toEqual({ num: 0, den: 1 });
  });

  it('simplifies surds accurately', () => {
    expect(simplifySurd(12)).toEqual({ coeff: 2, radicand: 3 });
    expect(simplifySurd(72)).toEqual({ coeff: 6, radicand: 2 });
    expect(simplifySurd(25)).toEqual({ coeff: 5, radicand: 1 });
    expect(simplifySurd(13)).toEqual({ coeff: 1, radicand: 13 });
  });

  it('computes discriminant, turning point, and exact roots', () => {
    expect(discriminant(1, -4, -5)).toBe(36);
    expect(turningPoint(1, -4, -5)).toEqual({ h: 2, k: -9 });
    expect(exactRoots(1, -4, -5)).toEqual([-1, 5]);
    expect(exactRoots(1, -6, 9)).toEqual([3]);
    expect(exactRoots(1, 2, 5)).toEqual([]);
  });
});

describe('formatters produce clean LaTeX without sign artefacts', () => {
  it('formats expanded, turning point, factorised, and linear expressions cleanly', () => {
    const cases = [
      [1, 0, 0],
      [-1, -1, -1],
      [1, 1, 1],
      [-2, 0, 5],
      [2, -1, 0],
    ] as const;

    for (const [a, b, c] of cases) {
      assertCleanLatex(formatQuadraticExpanded(a, b, c));
      assertCleanLatex(formatQuadraticExpanded(a, b, c, { colorCoded: true }));
    }

    for (const a of [-2, -1, 1, 2]) {
      for (const h of [-3, 0, 3]) {
        for (const k of [-4, 0, 4]) {
          assertCleanLatex(formatTurningPointForm(a, h, k));
          assertCleanLatex(formatFactorisedForm(a, h, k));
        }
      }
    }

    assertCleanLatex(formatLinear(1, 0));
    assertCleanLatex(formatLinear(-1, -3));
    expect(formatLinear(1, 0)).toBe('y = x');
    expect(formatLinear(-1, -3)).toBe('y = -x - 3');
    expect(formatCoordinate(-0, 4)).toBe('(0, 4)');
  });

  it('cancels common factors across ALL terms in exact quadratic roots', () => {
    // x^2 - 4x - 1 = 0 -> 2 ± sqrt5
    expect(formatExactQuadRootsLatex(1, -4, -1)).toBe('x = 2 \\pm \\sqrt{5}');
    expect(formatExactQuadRootsCanonical(1, -4, -1)).toBe('2 ± √5');

    // 2x^2 - 4x - 3 = 0 -> (4 ± 2sqrt10)/4 = (2 ± sqrt10)/2
    expect(formatExactQuadRootsLatex(2, -4, -3)).toBe('x = \\frac{2 \\pm \\sqrt{10}}{2}');
    expect(formatExactQuadRootsCanonical(2, -4, -3)).toBe('(2 ± √10)/2');
  });
});

describe('answerParser & smart diagnostics', () => {
  it('parses numbers, fractions, surds, root lists, and coordinates safely', () => {
    expect(parseNumberExpr('-3/2')).toBeCloseTo(-1.5);
    expect(parseNumberExpr('2 + √5')).toBeCloseTo(2 + Math.sqrt(5));
    expect(parseNumberExpr('(3 - sqrt(7))/2')).toBeCloseTo((3 - Math.sqrt(7)) / 2);
    expect(parseCoordinate(' ( -2 , 7/2 ) ')).toEqual([-2, 3.5]);

    const roots = parseRootList('x = 3 or x = -2');
    expect(roots.values).toEqual([-2, 3]);

    const pmRoots = parseRootList('2 ± √5');
    expect(pmRoots.values?.length).toBe(2);
    expect(pmRoots.values?.[0]).toBeCloseTo(2 - Math.sqrt(5));
    expect(pmRoots.values?.[1]).toBeCloseTo(2 + Math.sqrt(5));
  });

  it('triggers specific diagnostics for flipped signs and missing ±', () => {
    const res1 = checkAnswer('3, -2', {
      type: 'roots',
      canonical: '-3, 2',
      rootsValues: [-3, 2],
      diagnostics: { wrongSignRoots: [3, -2] },
    });
    expect(res1.isCorrect).toBe(false);
    expect(res1.tone).toBe('warning');
    expect(res1.feedback).toContain('flipped the signs');

    const res2 = checkAnswer('2 + √5', {
      type: 'roots',
      canonical: '2 ± √5',
      rootsValues: [2 - Math.sqrt(5), 2 + Math.sqrt(5)],
    });
    expect(res2.isCorrect).toBe(false);
    expect(res2.feedback).toContain('±');

    const res3 = checkAnswer('(-2, -5)', {
      type: 'coordinate',
      canonical: '(2, -5)',
      coordinateValue: [2, -5],
      diagnostics: { flippedVertexX: [-2, -5] },
    });
    expect(res3.isCorrect).toBe(false);
    expect(res3.feedback).toContain('flipped the x-coordinate sign');
  });
});

describe('procedural generators maintain invariants over 200 runs each', () => {
  it('substitution questions are valid and self-consistent', () => {
    const rng = makeSeededRng(101);
    for (let i = 0; i < 200; i++) {
      const q = generateSubstitutionQuestion(rng);
      assertCleanLatex(q.promptMath);
      assertCleanLatex(q.finalAnswerMath);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
    }
  });

  it('factorising & NFL questions satisfy ax^2 + bx + c = 0 and pass checkAnswer', () => {
    const rng = makeSeededRng(202);
    for (let i = 0; i < 200; i++) {
      const q = generateFactorisingNFLQuestion(rng);
      assertCleanLatex(q.promptMath);
      assertCleanLatex(q.finalAnswerMath);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
      const { a, b, c } = q.graph!;
      for (const r of q.answerSpec.rootsValues ?? []) {
        expect(evalQuadratic(a, b, c, r)).toBeCloseTo(0, 6);
      }
    }
  });

  it('completing the square questions yield exact turning points and pass checkAnswer', () => {
    const rng = makeSeededRng(303);
    for (let i = 0; i < 200; i++) {
      const q = generateCompletingSquareQuestion(rng);
      assertCleanLatex(q.promptMath);
      assertCleanLatex(q.finalAnswerMath);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
      const { a, b, c } = q.graph!;
      const tp = turningPoint(a, b, c);
      expect(q.answerSpec.coordinateValue).toEqual([tp.h, tp.k]);
    }
  });

  it('discriminant & quadratic formula questions pass checkAnswer and match exact roots', () => {
    const rng = makeSeededRng(404);
    for (let i = 0; i < 200; i++) {
      const q = generateDiscriminantFormulaQuestion(rng);
      assertCleanLatex(q.promptMath);
      assertCleanLatex(q.finalAnswerMath);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
      const { a, b, c } = q.graph!;
      if (q.answerSpec.type === 'roots') {
        for (const r of q.answerSpec.rootsValues ?? []) {
          expect(evalQuadratic(a, b, c, r)).toBeCloseTo(0, 5);
        }
      }
    }
  });

  it('sketching questions stay on integer grid bounds and match algebraic truth', () => {
    const rng = makeSeededRng(505);
    for (let i = 0; i < 200; i++) {
      const q = generateSketchingQuestion(rng);
      assertCleanLatex(q.promptMath);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
      const t = q.sketchTruth!;
      expect(Math.abs(t.h)).toBeLessThanOrEqual(6);
      expect(Math.abs(t.k)).toBeLessThanOrEqual(9);
      expect(Math.abs(t.yIntercept)).toBeLessThanOrEqual(9);
      expect(evalQuadratic(t.a, t.b, t.c, 0)).toBe(t.yIntercept);
      expect(evalQuadratic(t.a, t.b, t.c, t.h)).toBe(t.k);
      for (const xi of t.xIntercepts) {
        expect(Number.isInteger(xi)).toBe(true);
        expect(Math.abs(xi)).toBeLessThanOrEqual(6);
        expect(evalQuadratic(t.a, t.b, t.c, xi)).toBe(0);
      }
    }
  });
});
