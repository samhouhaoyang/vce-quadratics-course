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
  latexToPlainMath,
  MATH_COLORS,
} from '../format';
import {
  buildActionPlan,
  decodeReportSnapshot,
  encodeReportSnapshot,
  sanitizeProgress,
} from '../../hooks/useCourseProgress';
import { formatHashRoute, parseHashRoute } from '../../hooks/useHashRoute';
import { COURSE_TOTALS } from '../../data/courseTotals';
import { SPOT_MISTAKE_ITEMS } from '../../data/spotMistakeData';
import { STAGE2_MODULES } from '../../data/stage2Data';
import { WARMUP_CHECKS } from '../../data/warmupData';
import { WORD_PROBLEMS } from '../../data/wordProblemsData';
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
  expect(latex).not.toContain('+-');
  expect(latex).not.toContain('NaN');
  expect(latex).not.toContain('undefined');
}

function assertCleanQuestionText(q: {
  promptMath: string;
  finalAnswerMath: string;
  hint1: string;
  hint2: string;
  steps: { math: string; explanation: string; microSteps?: string[]; trap?: string }[];
  graph?: { caption?: string };
}) {
  assertCleanLatex(q.promptMath);
  assertCleanLatex(q.finalAnswerMath);
  assertCleanLatex(q.hint1);
  assertCleanLatex(q.hint2);
  if (q.graph?.caption) {
    assertCleanLatex(q.graph.caption);
    expect(q.graph.caption).not.toContain('\\textcolor');
  }
  for (const s of q.steps) {
    assertCleanLatex(s.math);
    expect(s.explanation).not.toMatch(/b is negative \([^-\)]/);
    if (s.trap) {
      assertCleanLatex(s.trap);
      expect(s.trap).not.toMatch(/b is negative \([^-\)]/);
    }
    for (const m of s.microSteps ?? []) {
      assertCleanLatex(m);
    }
  }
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

    // a < 0 rational roots sorted ascending
    expect(formatExactQuadRootsLatex(-1, 0, 4)).toBe('x = -2,\\; x = 2');
    expect(formatExactQuadRootsCanonical(-1, 0, 4)).toBe('-2, 2');
  });

  it('handles a = 0 gracefully and converts LaTeX to plain math cleanly', () => {
    expect(formatTurningPointForm(0, 2, -3)).toBe('y = -3');
    expect(formatFactorisedForm(0, -1, 3)).toBe('y = 0');
    expect(formatFactorisedForm(0, -1, 3, { lhs: '' })).toBe('0');
    expect(simplifySurd(-1e-15)).toEqual({ coeff: 0, radicand: 1 });
    expect(exactRoots(0, 2, -6)).toEqual([3]);
    expect(
      latexToPlainMath('y = \\textcolor{#E11D48}{2}x^2 - \\frac{3}{2}x + \\sqrt{5}')
    ).toBe('y = 2x² - 3/2x + √5');
  });
});

describe('answerParser & smart diagnostics', () => {
  it('parses numbers, fractions, surds, root lists, and coordinates safely', () => {
    expect(parseNumberExpr('-3/2')).toBeCloseTo(-1.5);
    expect(parseNumberExpr('2 + √5')).toBeCloseTo(2 + Math.sqrt(5));
    expect(parseNumberExpr('(3 - sqrt(7))/2')).toBeCloseTo((3 - Math.sqrt(7)) / 2);
    expect(parseCoordinate(' ( -2 , 7/2 ) ')).toEqual([-2, 3.5]);

    // Precedence & Wave 1 edge cases
    expect(parseNumberExpr('-2^2')).toBe(-4);
    expect(parseNumberExpr('(-2)^2')).toBe(4);
    expect(parseNumberExpr('-2^2 + 1')).toBe(-3);
    expect(parseNumberExpr('2^-3')).toBeCloseTo(0.125);
    expect(parseNumberExpr('sqrt(4)^2')).toBeCloseTo(4);
    expect(parseNumberExpr('-sqrt(4)^2')).toBeCloseTo(-4);
    expect(parseNumberExpr('2+-3')).toBe(-1);
    expect(parseNumberExpr('1 1/2')).toBeCloseTo(1.5);
    expect(parseNumberExpr('-1 1/2')).toBeCloseTo(-1.5);
    expect(parseNumberExpr('2 3')).toBeNull();
    expect(parseNumberExpr('2++2')).toBeNull();
    expect(parseNumberExpr('AUD 3,920')).toBe(3920);
    expect(parseNumberExpr('t = 3 s')).toBe(3);

    const roots = parseRootList('x = 3 or x = -2');
    expect(roots.values).toEqual([-2, 3]);
    expect(parseRootList('no solution').isNoSolution).toBe(true);
    expect(parseRootList('no roots').isNoSolution).toBe(true);
    expect(parseRootList('dne').isNoSolution).toBe(true);
    expect(parseRootList('{-3, 3}').values).toEqual([-3, 3]);
    expect(parseRootList('(-3, 3)')).toEqual({
      isNoSolution: false,
      values: [-3, 3],
      wrappedInParens: true,
    });
    expect(parseRootList('2, ,').values).toBeNull();
    expect(parseRootList('2 +/- 3').values).toEqual([-1, 5]);
    expect(parseRootList('2+-3').values).toEqual([-1]);
    expect(parseRootList('2 3').values).toBeNull();
    expect(parseRootList('3 -2').values).toBeNull();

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

  it('emits structured ErrorTag diagnostics across failure modes', () => {
    const negSq = checkAnswer('-9', {
      type: 'number',
      canonical: '9',
      numberValue: 9,
      diagnostics: { negativeSquaringMistake: -9 },
    });
    expect(negSq.errorTag).toBe('negative_squaring');

    const discSign = checkAnswer('25', {
      type: 'number',
      canonical: '-7',
      numberValue: -7,
      diagnostics: { wrongDiscriminantSignValue: 25 },
    });
    expect(discSign.errorTag).toBe('discriminant_sign');

    const flipH = checkAnswer('(-2, 5)', {
      type: 'coordinate',
      canonical: '(2, 5)',
      coordinateValue: [2, 5],
      diagnostics: { flippedVertexX: [-2, 5] },
    });
    expect(flipH.errorTag).toBe('flipped_vertex_x');

    const swapped = checkAnswer('(5, 2)', {
      type: 'coordinate',
      canonical: '(2, 5)',
      coordinateValue: [2, 5],
      diagnostics: { swappedVertexCoords: [5, 2] },
    });
    expect(swapped.errorTag).toBe('swapped_coords');

    const wrongRoots = checkAnswer('3, -2', {
      type: 'roots',
      canonical: '-3, 2',
      rootsValues: [-3, 2],
      diagnostics: { wrongSignRoots: [3, -2] },
    });
    expect(wrongRoots.errorTag).toBe('wrong_sign_roots');

    const missingSecond = checkAnswer('2 + √5', {
      type: 'roots',
      canonical: '2 ± √5',
      rootsValues: [2 - Math.sqrt(5), 2 + Math.sqrt(5)],
    });
    expect(missingSecond.errorTag).toBe('missing_second_root');

    const noReal = checkAnswer('1, -1', {
      type: 'roots',
      canonical: 'No real solutions',
      noRealSolutions: true,
    });
    expect(noReal.errorTag).toBe('no_real_confusion');

    const badFormat = checkAnswer('abc', {
      type: 'number',
      canonical: '3',
      numberValue: 3,
    });
    expect(badFormat.errorTag).toBe('format_parse');
  });
});

function hexToRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = hexToRelativeLuminance(fgHex);
  const l2 = hexToRelativeLuminance(bgHex);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

describe('Wave 2 analytics, routing, and WCAG AA accessibility', () => {
  it('sanitises malformed persisted progress safely', () => {
    for (const bad of [
      null,
      [],
      'corrupt',
      { warmupCompleted: null },
      { skillStats: { substitution: null } },
      { missedLog: [null, 42, { skillLabel: 'Ok', promptSummary: 'x', studentAnswer: '1', expectedAnswer: '2' }] },
    ]) {
      const cleaned = sanitizeProgress(bad);
      expect(cleaned.warmupCompleted).toBeTypeOf('object');
      expect(cleaned.skillStats.substitution.attempts).toBe(0);
      expect(Array.isArray(cleaned.missedLog)).toBe(true);
    }
  });

  it('orders buildActionPlan by warm-up gap, top error pattern, and weak skill', () => {
    const p = sanitizeProgress({
      warmupCompleted: {},
      errorCounts: { flipped_vertex_x: 4, wrong_sign_roots: 1 },
      skillStats: {
        substitution: { attempts: 4, correct: 1, hintsUsed: 2 },
        factorising: { attempts: 4, correct: 4, hintsUsed: 0 },
        completingSquare: { attempts: 0, correct: 0, hintsUsed: 0 },
        discriminantFormula: { attempts: 0, correct: 0, hintsUsed: 0 },
        sketching: { attempts: 0, correct: 0, hintsUsed: 0 },
      },
    });
    const plan = buildActionPlan(p);
    expect(plan.length).toBe(3);
    expect(plan[0].hash).toBe('#stage0');
    expect(plan[1].hash).toBe('#stage2/m3');
    expect(plan[2].hash).toBe('#stage2/m1');
  });

  it('ensures all 7 MATH_COLORS meet WCAG AA (>= 4.5:1) against #F2EFE9', () => {
    const bg = '#F2EFE9';
    for (const [, hex] of Object.entries(MATH_COLORS)) {
      expect(contrastRatio(hex, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('round-trips hash routes including Stage 2 aliases', () => {
    expect(parseHashRoute('#stage2/m3')).toEqual({
      stage: 'stage2',
      subtab: 'm3-completing-square',
    });
    expect(formatHashRoute({ stage: 'stage2', subtab: 'm3-completing-square' })).toBe(
      '#stage2/m3'
    );
    expect(parseHashRoute('#stage1/lab4')).toEqual({ stage: 'stage1', subtab: 'lab4' });
    expect(formatHashRoute({ stage: 'stage3', subtab: 'sketch' })).toBe('#stage3/sketch');
    expect(parseHashRoute('#unknown/foo')).toEqual({ stage: 'stage0', subtab: 'foo' });
  });
});

describe('procedural generators maintain invariants over 200 runs each', () => {
  it('substitution questions are valid and self-consistent', () => {
    const rng = makeSeededRng(101);
    for (let i = 0; i < 200; i++) {
      const q = generateSubstitutionQuestion(rng);
      assertCleanQuestionText(q);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
    }
  });

  it('factorising & NFL questions satisfy ax^2 + bx + c = 0 and pass checkAnswer', () => {
    const rng = makeSeededRng(202);
    for (let i = 0; i < 200; i++) {
      const q = generateFactorisingNFLQuestion(rng);
      assertCleanQuestionText(q);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
      const { a, b, c } = q.graph!;
      for (const r of q.answerSpec.rootsValues ?? []) {
        expect(evalQuadratic(a, b, c, r)).toBeCloseTo(0, 6);
      }
    }
  });

  it('completing the square questions yield exact turning points and pass checkAnswer', () => {
    const rng = makeSeededRng(303);
    let sawNonMonic2 = false;
    let sawOddB = false;
    for (let i = 0; i < 200; i++) {
      const q = generateCompletingSquareQuestion(rng);
      assertCleanQuestionText(q);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
      const { a, b, c } = q.graph!;
      const tp = turningPoint(a, b, c);
      expect(q.answerSpec.coordinateValue![0]).toBeCloseTo(tp.h, 8);
      expect(q.answerSpec.coordinateValue![1]).toBeCloseTo(tp.k, 8);
      if (Math.abs(a) === 2) sawNonMonic2 = true;
      if (Math.abs(b) % 2 === 1) sawOddB = true;
    }
    expect(sawNonMonic2).toBe(true);
    expect(sawOddB).toBe(true);
  });

  it('discriminant & quadratic formula questions pass checkAnswer and generate wide variety', () => {
    const rng = makeSeededRng(404);
    const uniqueEquations = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const q = generateDiscriminantFormulaQuestion(rng);
      assertCleanQuestionText(q);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
      if (q.skillId === 'discriminantFormula' && q.answerSpec.type === 'roots') {
        uniqueEquations.add(q.promptMath);
      }
      const { a, b, c } = q.graph!;
      if (q.answerSpec.type === 'roots') {
        for (const r of q.answerSpec.rootsValues ?? []) {
          expect(evalQuadratic(a, b, c, r)).toBeCloseTo(0, 5);
        }
      }
    }
    expect(uniqueEquations.size).toBeGreaterThan(12);
  });

  it('sketching questions stay on integer grid bounds, include a = ±2, and match algebraic truth', () => {
    const rng = makeSeededRng(505);
    let sawStretched = false;
    for (let i = 0; i < 200; i++) {
      const q = generateSketchingQuestion(rng);
      assertCleanQuestionText(q);
      expect(checkAnswer(q.answerSpec.canonical, q.answerSpec).isCorrect).toBe(true);
      const t = q.sketchTruth!;
      if (Math.abs(t.a) === 2) sawStretched = true;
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
    expect(sawStretched).toBe(true);
  });
});

describe('Wave 3 course totals & shareable snapshots', () => {
  it('keeps COURSE_TOTALS aligned with actual curriculum data', () => {
    expect(COURSE_TOTALS.warmupChecks).toBe(WARMUP_CHECKS.length);
    expect(COURSE_TOTALS.stage2Modules).toBe(STAGE2_MODULES.length);
    expect(COURSE_TOTALS.fadedExamples).toBe(STAGE2_MODULES.length);
    expect(COURSE_TOTALS.spotMistakes).toBe(SPOT_MISTAKE_ITEMS.length);
    expect(COURSE_TOTALS.wordProblems).toBe(WORD_PROBLEMS.length);
  });

  it('round-trips UTF-8 shareable report snapshots and rejects corrupt payloads', () => {
    const sample = sanitizeProgress({
      studentName: 'Alex 林 (Year 9)',
      warmupCompleted: { 'w1-neg-square': true },
      errorCounts: { negative_squaring: 2 },
      missedLog: [
        {
          id: 'm-1',
          timestamp: '20/12/2026',
          skillLabel: 'Factorising & NFL',
          promptSummary: 'x² - 4 = 0',
          studentAnswer: '2',
          expectedAnswer: '-2, 2',
          errorTag: 'missing_second_root',
        },
      ],
    });
    const encoded = encodeReportSnapshot(sample);
    const decoded = decodeReportSnapshot(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.studentName).toBe('Alex 林 (Year 9)');
    expect(decoded?.warmupCompleted['w1-neg-square']).toBe(true);
    expect(decoded?.missedLog[0].expectedAnswer).toBe('-2, 2');
    expect(decodeReportSnapshot('not-valid-base64!!!')).toBeNull();
    expect(decodeReportSnapshot(btoa('{}'))).toBeNull();
  });

  it('parses #report= and #stage2/m6 routes', () => {
    expect(parseHashRoute('#stage2/m6')).toEqual({
      stage: 'stage2',
      subtab: 'm6-vce-extension',
    });
    expect(formatHashRoute({ stage: 'stage2', subtab: 'm6-vce-extension' })).toBe('#stage2/m6');
    expect(parseHashRoute('#report=abc_123')).toEqual({
      stage: 'stage3',
      subtab: 'procedural',
      reportPayload: 'abc_123',
    });
  });
});
