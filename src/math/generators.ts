import {
  cleanZero,
  discriminant,
  evalQuadratic,
  exactRoots,
  isPerfectSquare,
  simplifyFraction,
  simplifySurd,
} from './algebra';
import {
  colorTex,
  formatCoordinate,
  formatExactQuadRootsCanonical,
  formatExactQuadRootsLatex,
  formatFactorisedForm,
  formatQuadraticExpanded,
  formatTurningPointForm,
  MATH_COLORS,
} from './format';
import { GeneratedQuestion, PracticeSkillId, WorkedStep } from '../types/course';

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

let uidCounter = 1;

function makeUid(prefix: string, _rng?: () => number): string {
  return `${prefix}-${uidCounter++}`;
}

function fmtSumTerms(nums: number[]): string {
  const nonZero = nums.filter((n) => n !== 0);
  if (nonZero.length === 0) return '0';
  return nonZero
    .map((n, idx) => {
      if (idx === 0) return String(n);
      return n > 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
    })
    .join(' ');
}

function fmtLinearTerm(coeff: number, isFirst: boolean): string {
  if (coeff === 0) return '';
  const abs = Math.abs(coeff);
  const mag = abs === 1 ? 'x' : `${abs}x`;
  if (isFirst) return coeff < 0 ? `-${mag}` : mag;
  return coeff < 0 ? `- ${mag}` : `+ ${mag}`;
}

function parenSigned(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

export function generateSubstitutionQuestion(rng: () => number = Math.random): GeneratedQuestion {
  const mode = rng() < 0.55 ? 'evaluate' : 'pointCheck';
  const a = pick(rng, [1, 1, -1, 2, -2]);
  const b = randInt(rng, -4, 4);
  const c = randInt(rng, -5, 5);
  const x0 = pick(rng, [-3, -2, -1, 1, 2, 3]);
  const trueY = evalQuadratic(a, b, c, x0);
  const ruleMath = formatQuadraticExpanded(a, b, c, { colorCoded: true });

  if (mode === 'evaluate') {
    const aTermVal = a * x0 * x0;
    const bTermVal = b * x0;
    // Common negative-squaring trap: treating (-x)^2 as -(x^2)
    const trapA = x0 < 0 ? -a * x0 * x0 : undefined;
    const trapVal = trapA !== undefined ? cleanZero(trapA + bTermVal + c) : undefined;

    const subExprParts: string[] = [];
    const aMag = Math.abs(a) === 1 ? (a < 0 ? '-' : '') : `${a}`;
    subExprParts.push(`${aMag}(${x0})^2`);
    if (b !== 0) {
      subExprParts.push(b > 0 ? `+ ${b}(${x0})` : `- ${Math.abs(b)}(${x0})`);
    }
    if (c !== 0) {
      subExprParts.push(c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`);
    }

    const steps: WorkedStep[] = [
      {
        id: 'sub-1',
        title: 'Wrap the input value in brackets',
        math: `y = ${subExprParts.join(' ')}`,
        explanation: `Replace every x with (${x0}). Always wrap negative numbers in brackets before squaring.`,
        why: 'The rule f(x) tells you what happens to the input. Brackets make sure the minus sign belongs to x when you square it.',
        microSteps: [
          `Input value: x = ${x0}`,
          `Every x becomes (${x0}) so powers and signs apply correctly.`,
        ],
        trap:
          x0 < 0
            ? `(${x0})² means (${x0}) × (${x0}) = +${x0 * x0}, whereas -${Math.abs(x0)}² means -(${Math.abs(x0)}²) = -${x0 * x0}.`
            : undefined,
      },
      {
        id: 'sub-2',
        title: 'Evaluate powers first, then multiply',
        math: `y = ${a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `}${x0 * x0}${b !== 0 ? (bTermVal >= 0 ? ` + ${bTermVal}` : ` - ${Math.abs(bTermVal)}`) : ''}${c !== 0 ? (c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`) : ''}`,
        explanation: 'Follow BIDMAS: calculate the square first, then multiply each term.',
        microSteps: [
          `Square: (${x0})² = ${x0 * x0}`,
          `First term: ${a} × ${x0 * x0} = ${aTermVal}`,
          ...(b !== 0 ? [`Middle term: ${b} × (${x0}) = ${bTermVal}`] : []),
          `Combine: ${fmtSumTerms([aTermVal, ...(b !== 0 ? [bTermVal] : []), ...(c !== 0 ? [c] : [])])} = ${trueY}`,
        ],
      },
      {
        id: 'sub-3',
        title: 'State the output and its graph point',
        math: `y = ${trueY} \\quad \\Longrightarrow \\quad \\text{Point } (${x0}, ${trueY})`,
        explanation: `When x = ${x0}, the rule outputs y = ${trueY}. On the graph, this corresponds to the point (${x0}, ${trueY}).`,
        why: 'Every input-output pair (x, y) is literally one dot on the parabola.',
      },
    ];

    return {
      id: makeUid('sub-eval', rng),
      skillId: 'substitution',
      skillLabel: 'Substitution & Point Check',
      tag: x0 < 0 ? 'Negative Input Trap' : 'Function Output',
      prompt: `For the quadratic function below, find the y-value when x = ${x0}.`,
      promptMath: ruleMath,
      answerSpec: {
        type: 'number',
        canonical: String(trueY),
        numberValue: trueY,
        diagnostics:
          trapVal !== undefined && trapVal !== trueY
            ? { negativeSquaringMistake: trapVal }
            : undefined,
      },
      placeholder: 'e.g. 5',
      hint1: `Replace every x with (${x0}) — use brackets around negative numbers!`,
      hint2: `Start by computing (${x0})² = ${x0 * x0}, then multiply by ${a} to get ${aTermVal}.`,
      steps,
      finalAnswerMath: `y = ${trueY}`,
      graph: {
        a,
        b,
        c,
        xMin: -6,
        xMax: 6,
        yMin: Math.min(-8, trueY - 2),
        yMax: Math.max(8, trueY + 2),
        extraPoints: [
          {
            x: x0,
            y: trueY,
            label: `(${x0}, ${trueY})`,
            color: MATH_COLORS.x,
            kind: 'point',
          },
        ],
        caption: `The point (${x0}, ${trueY}) sits directly on the parabola.`,
      },
    };
  }

  // Point-on-curve membership check
  const onCurve = rng() < 0.5;
  const offset = onCurve ? 0 : pick(rng, [-3, -2, -1, 1, 2, 3]);
  const testY = trueY + offset;

  const steps: WorkedStep[] = [
    {
      id: 'pt-1',
      title: 'Identify LHS and RHS of the rule',
      math: `\\text{LHS} = y = ${testY}, \\qquad \\text{RHS} = ${formatQuadraticExpanded(a, b, c, { lhs: '' })}`,
      explanation: `A point (${x0}, ${testY}) lies on the graph if and only if substituting x = ${x0} and y = ${testY} makes LHS = RHS.`,
      why: 'The graph of a function is the set of ALL points (x, y) that satisfy the equation truthfully.',
    },
    {
      id: 'pt-2',
      title: `Substitute x = ${x0} into the RHS`,
      math: `\\text{RHS} = ${a === 1 ? '' : a === -1 ? '-' : a}(${x0})^2 ${b === 0 ? '' : b > 0 ? `+ ${b}(${x0})` : `- ${Math.abs(b)}(${x0})`} ${c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = ${trueY}`,
      explanation: `Computing the right-hand side carefully gives ${trueY}.`,
      microSteps: [
        `(${x0})² = ${x0 * x0}`,
        `${a} × ${x0 * x0} = ${a * x0 * x0}`,
        ...(b !== 0 ? [`${b} × (${x0}) = ${b * x0}`] : []),
        `Sum: ${fmtSumTerms([a * x0 * x0, b * x0, c])} = ${trueY}`,
      ],
    },
    {
      id: 'pt-3',
      title: 'Compare LHS and RHS',
      math: onCurve
        ? `\\text{LHS} = ${testY} = \\text{RHS} \\implies \\text{Yes, on the parabola}`
        : `\\text{LHS} = ${testY} \\neq ${trueY} = \\text{RHS} \\implies \\text{No, not on the parabola}`,
      explanation: onCurve
        ? `Since both sides equal ${testY}, (${x0}, ${testY}) is a valid point on the curve.`
        : `The curve passes through (${x0}, ${trueY}), not (${x0}, ${testY}).`,
    },
  ];

  return {
    id: makeUid('sub-pt', rng),
    skillId: 'substitution',
    skillLabel: 'Substitution & Point Check',
    tag: 'Function ↔ Graph Test',
    prompt: `Does the point (${x0}, ${testY}) lie on the parabola below? Answer Yes or No.`,
    promptMath: ruleMath,
    answerSpec: {
      type: 'yesno',
      canonical: onCurve ? 'Yes' : 'No',
      yesNoValue: onCurve,
    },
    placeholder: 'Yes or No',
    hint1: `Test whether LHS (y = ${testY}) equals RHS when you substitute x = ${x0}.`,
    hint2: `Substitute x = ${x0} into the right-hand side and compare the result with ${testY}.`,
    steps,
    finalAnswerMath: onCurve ? '\\text{Yes (LHS = RHS)}' : '\\text{No (LHS } \\neq \\text{ RHS)}',
    graph: {
      a,
      b,
      c,
      xMin: -6,
      xMax: 6,
      yMin: Math.min(-8, testY - 2, trueY - 2),
      yMax: Math.max(8, testY + 2, trueY + 2),
      extraPoints: [
        {
          x: x0,
          y: testY,
          label: `(${x0}, ${testY})`,
          color: onCurve ? '#059669' : '#DC2626',
          kind: onCurve ? 'point' : 'offCurve',
        },
      ],
      caption: onCurve
        ? `Green dot (${x0}, ${testY}) sits right on the parabola.`
        : `Red dot (${x0}, ${testY}) misses the curve (the curve is at y = ${trueY}).`,
    },
  };
}

export function generateFactorisingNFLQuestion(rng: () => number = Math.random): GeneratedQuestion {
  const variant = randInt(rng, 0, 6);

  if (variant === 0) {
    // Monic x^2 + bx + c = 0
    let r1 = randInt(rng, -6, 6);
    let r2 = randInt(rng, -6, 6);
    while (r1 === r2 || r1 === 0 || r2 === 0) {
      r1 = randInt(rng, -6, 6);
      r2 = randInt(rng, -6, 6);
    }
    const b = -(r1 + r2);
    const c = r1 * r2;
    const eqLatex = formatQuadraticExpanded(1, b, c, { lhs: '', rhs: '0' });
    const factLatex = formatFactorisedForm(1, r1, r2, { lhs: '', rhs: '0' });
    const rootsSorted = [r1, r2].sort((u, v) => u - v);

    return {
      id: makeUid('fac-monic', rng),
      skillId: 'factorising',
      skillLabel: 'Factorising & Null Factor Law',
      tag: 'Monic Quadratic',
      prompt: 'Solve for x by factorising and using the Null Factor Law.',
      promptMath: eqLatex,
      answerSpec: {
        type: 'roots',
        canonical: `${rootsSorted[0]}, ${rootsSorted[1]}`,
        rootsValues: rootsSorted,
        diagnostics: { wrongSignRoots: [-rootsSorted[0], -rootsSorted[1]] },
      },
      placeholder: 'e.g. -3, 4',
      hint1: `Find two numbers that multiply to ${c} and add to ${b}.`,
      hint2: `Try the numbers ${-r1} and ${-r2}. Remember to set each bracket equal to 0 at the end.`,
      steps: [
        {
          id: 'f-1',
          title: 'Find a pair of numbers that multiply to c and add to b',
          math: `p \\times q = ${c}, \\qquad p + q = ${b} \\implies p = ${-r1},\\; q = ${-r2}`,
          explanation: `We need two integers whose product is ${c} and whose sum is ${b}.`,
          why: 'Expanding (x + p)(x + q) gives x² + (p + q)x + pq.',
          microSteps: [
            `Check product: (${-r1}) × (${-r2}) = ${c}`,
            `Check sum: (${-r1}) + (${-r2}) = ${b}`,
          ],
        },
        {
          id: 'f-2',
          title: 'Write in factorised form',
          math: factLatex,
          explanation: 'Place the two numbers into the brackets.',
          trap: 'Do not stop here — brackets are factors, not the solutions yet!',
        },
        {
          id: 'f-3',
          title: 'Apply the Null Factor Law (NFL)',
          math: `${r1 === 0 ? 'x' : r1 > 0 ? `x - ${r1}` : `x + ${Math.abs(r1)}`} = 0 \\quad \\text{or} \\quad ${r2 === 0 ? 'x' : r2 > 0 ? `x - ${r2}` : `x + ${Math.abs(r2)}`} = 0`,
          explanation: 'If two things multiply to give 0, at least one of them must be 0.',
          microSteps: [
            `First bracket: x = ${r1}`,
            `Second bracket: x = ${r2}`,
          ],
          trap: 'Opposite signs! (x - 3) = 0 solves to x = +3, not -3.',
        },
      ],
      finalAnswerMath: `x = ${rootsSorted[0]},\\; x = ${rootsSorted[1]}`,
      graph: {
        a: 1,
        b,
        c,
        highlightXIntercepts: true,
        highlightVertex: true,
        caption: `The solutions x = ${rootsSorted[0]} and x = ${rootsSorted[1]} are the x-intercepts of y = ${formatQuadraticExpanded(1, b, c, { lhs: '' }).replace(/\^2/g, '²')}.`,
      },
    };
  }

  if (variant === 1) {
    // Difference of two squares: x^2 - k^2 = 0
    const k = randInt(rng, 2, 7);
    const eqLatex = `x^2 - ${k * k} = 0`;
    return {
      id: makeUid('fac-dots', rng),
      skillId: 'factorising',
      skillLabel: 'Factorising & Null Factor Law',
      tag: 'Difference of Two Squares',
      prompt: 'Solve for x using Difference of Two Squares (or taking ± square roots).',
      promptMath: eqLatex,
      answerSpec: {
        type: 'roots',
        canonical: `${-k}, ${k}`,
        rootsValues: [-k, k],
        diagnostics: {
          incompleteSingleRootNotice: `You only found one root! Remember both (${k})² and (-${k})² equal ${k * k}.`,
        },
      },
      placeholder: 'e.g. -5, 5',
      hint1: `Recognise a² - b² = (a - b)(a + b), where ${k * k} = ${k}².`,
      hint2: `Factorise into (x - ${k})(x + ${k}) = 0, then apply the Null Factor Law.`,
      steps: [
        {
          id: 'd-1',
          title: 'Rewrite as a difference of two squares',
          math: `x^2 - ${k}^2 = 0 \\implies (x - ${k})(x + ${k}) = 0`,
          explanation: `Since ${k * k} = ${k}², this matches a² - b² = (a - b)(a + b).`,
          why: 'Factorising guarantees you never lose the negative solution.',
        },
        {
          id: 'd-2',
          title: 'Apply Null Factor Law',
          math: `x - ${k} = 0 \\;\\text{or}\\; x + ${k} = 0 \\implies x = ${k},\\; x = -${k}`,
          explanation: 'Solve each linear factor separately.',
          trap: `Taking a square root directly gives ±${k}. Forgetting the minus sign is one of the most common VCE slips!`,
        },
      ],
      finalAnswerMath: `x = -${k},\\; x = ${k}`,
      graph: {
        a: 1,
        b: 0,
        c: -k * k,
        yMin: Math.min(-10, -k * k - 2),
        yMax: 10,
        highlightXIntercepts: true,
        caption: `Symmetric x-intercepts at (-${k}, 0) and (${k}, 0).`,
      },
    };
  }

  if (variant === 2) {
    // Common factor: ax^2 + bx = 0
    const a = pick(rng, [1, 2, 3]);
    const r = pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]);
    const b = -a * r;
    const eqLatex = formatQuadraticExpanded(a, b, 0, { lhs: '', rhs: '0' });
    const rootsSorted = [0, r].sort((u, v) => u - v);
    const factorInner = r > 0 ? `x - ${r}` : `x + ${Math.abs(r)}`;

    return {
      id: makeUid('fac-cf', rng),
      skillId: 'factorising',
      skillLabel: 'Factorising & Null Factor Law',
      tag: 'Common Factor (No Dividing by x!)',
      prompt: 'Solve for x by taking out the highest common factor.',
      promptMath: eqLatex,
      answerSpec: {
        type: 'roots',
        canonical: `${rootsSorted[0]}, ${rootsSorted[1]}`,
        rootsValues: rootsSorted,
        diagnostics: {
          incompleteSingleRootNotice:
            'Careful! Did you divide both sides by x? Dividing by x deletes the solution x = 0.',
        },
      },
      placeholder: 'e.g. 0, 4',
      hint1: `Do NOT divide both sides by x! Take ${a === 1 ? 'x' : `${a}x`} out as a common factor.`,
      hint2: `Rewrite as ${a === 1 ? 'x' : `${a}x`}(${factorInner}) = 0, then set BOTH factors to 0.`,
      steps: [
        {
          id: 'cf-1',
          title: 'Factor out the highest common factor',
          math: `${a === 1 ? 'x' : `${a}x`}(${factorInner}) = 0`,
          explanation: `Both terms contain x (and ${a > 1 ? `a factor of ${a}` : 'share x'}). Pull it out to the front.`,
          trap: 'Never divide both sides by x! Since x could equal 0, dividing by x loses the x = 0 solution.',
        },
        {
          id: 'cf-2',
          title: 'Apply Null Factor Law',
          math: `${a === 1 ? 'x' : `${a}x`} = 0 \\;\\text{or}\\; ${factorInner} = 0 \\implies x = 0,\\; x = ${r}`,
          explanation: 'Solve both equations for x.',
        },
      ],
      finalAnswerMath: `x = ${rootsSorted[0]},\\; x = ${rootsSorted[1]}`,
      graph: {
        a,
        b,
        c: 0,
        highlightXIntercepts: true,
        caption: `With constant term c = 0, the parabola passes through the origin (0, 0) and (${r}, 0).`,
      },
    };
  }

  if (variant === 3) {
    // Rearrange first: x^2 + bx = k -> x^2 + bx - k = 0
    let r1 = randInt(rng, -5, 5);
    let r2 = randInt(rng, -5, 5);
    while (r1 === r2 || r1 === 0 || r2 === 0) {
      r1 = randInt(rng, -5, 5);
      r2 = randInt(rng, -5, 5);
    }
    const b = -(r1 + r2);
    const c = r1 * r2;
    const rhsConst = -c;
    const lhsExpr = formatQuadraticExpanded(1, b, 0, { lhs: '' });
    const rootsSorted = [r1, r2].sort((u, v) => u - v);

    return {
      id: makeUid('fac-rearr', rng),
      skillId: 'factorising',
      skillLabel: 'Factorising & Null Factor Law',
      tag: 'Rearrange First',
      prompt: 'Solve for x. Remember to make the right-hand side equal 0 before factorising!',
      promptMath: `${lhsExpr} = ${rhsConst}`,
      answerSpec: {
        type: 'roots',
        canonical: `${rootsSorted[0]}, ${rootsSorted[1]}`,
        rootsValues: rootsSorted,
        diagnostics: { wrongSignRoots: [-rootsSorted[0], -rootsSorted[1]] },
      },
      placeholder: 'e.g. -2, 5',
      hint1: `Null Factor Law ONLY works when the right-hand side is 0. Move ${rhsConst} across first.`,
      hint2: `Rewrite as $${formatQuadraticExpanded(1, b, c, { lhs: '', rhs: '0' })}$, then factorise.`,
      steps: [
        {
          id: 're-1',
          title: 'Move all terms to one side so RHS = 0',
          math: formatQuadraticExpanded(1, b, c, { lhs: '', rhs: '0' }),
          explanation: `${rhsConst < 0 ? `Add ${Math.abs(rhsConst)} to` : `Subtract ${rhsConst} from`} both sides so the equation equals 0.`,
          why: 'Null Factor Law says if AB = 0 then A = 0 or B = 0. It does NOT work if AB = 6!',
        },
        {
          id: 're-2',
          title: 'Factorise the monic quadratic',
          math: formatFactorisedForm(1, r1, r2, { lhs: '', rhs: '0' }),
          explanation: `Find two numbers multiplying to ${c} and adding to ${b}: ${-r1} and ${-r2}.`,
        },
        {
          id: 're-3',
          title: 'Solve via Null Factor Law',
          math: `x = ${rootsSorted[0]},\\; x = ${rootsSorted[1]}`,
          explanation: 'Set each bracket to zero and solve.',
        },
      ],
      finalAnswerMath: `x = ${rootsSorted[0]},\\; x = ${rootsSorted[1]}`,
      graph: {
        a: 1,
        b,
        c,
        highlightXIntercepts: true,
        caption: `The solutions match the x-intercepts of y = ${formatQuadraticExpanded(1, b, c, { lhs: '' }).replace(/\^2/g, '²')}.`,
      },
    };
  }

  if (variant === 5) {
    // Perfect square trinomial: (x - r)^2 = 0
    let r = randInt(rng, -6, 6);
    while (r === 0) r = randInt(rng, -6, 6);
    const b = -2 * r;
    const c = r * r;
    const eqLatex = formatQuadraticExpanded(1, b, c, { lhs: '', rhs: '0' });
    const bracketInner = r > 0 ? `x - ${r}` : `x + ${Math.abs(r)}`;

    return {
      id: makeUid('fac-psq', rng),
      skillId: 'factorising',
      skillLabel: 'Factorising & Null Factor Law',
      tag: 'Perfect Square Trinomial',
      prompt: 'Solve for x by factorising this perfect square trinomial.',
      promptMath: eqLatex,
      answerSpec: {
        type: 'roots',
        canonical: `${r}`,
        rootsValues: [r],
      },
      placeholder: 'e.g. 3',
      hint1: `Check if c = ${c} is the square of half of b (${b / 2}).`,
      hint2: `Rewrite as $(${bracketInner})^2 = 0$, then solve via Null Factor Law.`,
      steps: [
        {
          id: 'psq-1',
          title: 'Recognise the perfect square pattern',
          math: `\\left(\\frac{${b}}{2}\\right)^2 = (${b / 2})^2 = ${c} \\implies (${bracketInner})^2 = 0`,
          explanation: `Both factors are identical because Δ = (${b})² - 4(1)(${c}) = 0.`,
        },
        {
          id: 'psq-2',
          title: 'Apply Null Factor Law',
          math: `${bracketInner} = 0 \\implies x = ${r}`,
          explanation: `There is one repeated solution x = ${r}, so the parabola touches the x-axis at (${r}, 0).`,
        },
      ],
      finalAnswerMath: `x = ${r}\\;(\\text{repeated root})`,
      graph: {
        a: 1,
        b,
        c,
        highlightXIntercepts: true,
        highlightVertex: true,
        caption: `Δ = 0: the turning point kisses the x-axis at (${r}, 0).`,
      },
    };
  }

  if (variant === 6) {
    // Non-monic Difference of Two Squares: 4x^2 - p^2 = 0
    const p = pick(rng, [1, 3, 5, 7]);
    const c = -p * p;
    const eqLatex = `4x^2 - ${p * p} = 0`;
    const rPos = p / 2;
    const rNeg = -p / 2;

    return {
      id: makeUid('fac-nmdots', rng),
      skillId: 'factorising',
      skillLabel: 'Factorising & Null Factor Law',
      tag: 'Non-Monic DOTS',
      prompt: 'Solve for x using Difference of Two Squares (exact fractions).',
      promptMath: eqLatex,
      answerSpec: {
        type: 'roots',
        canonical: `-${p}/2, ${p}/2`,
        rootsValues: [rNeg, rPos],
      },
      placeholder: 'e.g. -3/2, 3/2',
      hint1: `Spot two perfect squares: $4x^2 = (2x)^2$ and $${p * p} = ${p}^2$.`,
      hint2: `Factorise as $(2x - ${p})(2x + ${p}) = 0$, then solve both brackets.`,
      steps: [
        {
          id: 'nmd-1',
          title: 'Write as a Difference of Two Squares',
          math: `(2x)^2 - ${p}^2 = 0 \\implies (2x - ${p})(2x + ${p}) = 0`,
          explanation: `Apply a² - b² = (a - b)(a + b) with a = 2x and b = ${p}.`,
        },
        {
          id: 'nmd-2',
          title: 'Apply Null Factor Law',
          math: `2x - ${p} = 0 \\implies x = \\frac{${p}}{2}; \\qquad 2x + ${p} = 0 \\implies x = -\\frac{${p}}{2}`,
          explanation: 'Remember to include BOTH the positive and negative solutions!',
        },
      ],
      finalAnswerMath: `x = -\\frac{${p}}{2},\\; x = \\frac{${p}}{2}`,
      graph: {
        a: 4,
        b: 0,
        c,
        xMin: -5,
        xMax: 5,
        yMin: Math.min(-10, c - 3),
        yMax: 10,
        highlightXIntercepts: true,
        highlightVertex: true,
        caption: `Symmetric exact intercepts at (-${p}/2, 0) and (${p}/2, 0).`,
      },
    };
  }

  // Non-monic: (2x - p)(x - q) = 0, with p odd so factorised nicely
  const p = pick(rng, [-5, -3, -1, 1, 3, 5]);
  const q = pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
  const a = 2;
  const b = -(2 * q + p);
  const c = p * q;
  const r1Frac = simplifyFraction(p, 2);
  const r1Num = p / 2;
  const rootsSorted = [r1Num, q].sort((u, v) => u - v);
  const r1Str = `${r1Frac.num}/${r1Frac.den}`;
  const canonicalStr = rootsSorted[0] === r1Num ? `${r1Str}, ${q}` : `${q}, ${r1Str}`;

  const b1Sign = p > 0 ? `- ${p}` : `+ ${Math.abs(p)}`;
  const b2Sign = q > 0 ? `- ${q}` : `+ ${Math.abs(q)}`;
  const m1 = -p;
  const m2 = -2 * q;

  return {
    id: makeUid('fac-nonmonic', rng),
    skillId: 'factorising',
    skillLabel: 'Factorising & Null Factor Law',
    tag: 'Non-Monic Quadratic',
    prompt: 'Solve for x by factorising this non-monic quadratic.',
    promptMath: formatQuadraticExpanded(a, b, c, { lhs: '', rhs: '0' }),
    answerSpec: {
      type: 'roots',
      canonical: canonicalStr,
      rootsValues: rootsSorted,
      diagnostics: { wrongSignRoots: [-rootsSorted[0], -rootsSorted[1]] },
    },
    placeholder: 'e.g. -3/2, 4',
    hint1: `Multiply a × c = 2 × (${c}) = ${2 * c}. Find two numbers multiplying to ${2 * c} and adding to ${b}.`,
    hint2: `Split ${fmtLinearTerm(b, true)} into ${fmtLinearTerm(m1, true)} ${fmtLinearTerm(m2, false)}, then factorise by grouping in pairs.`,
    steps: [
      {
        id: 'nm-1',
        title: 'Find split numbers using a × c',
        math: `a \\times c = 2 \\times ${parenSigned(c)} = ${2 * c}; \\quad ${m1} \\times ${parenSigned(m2)} = ${2 * c},\\; ${m1} + ${parenSigned(m2)} = ${b}`,
        explanation: `Look for two integers that multiply to a × c = ${2 * c} and add to b = ${b}.`,
        why: 'When a ≠ 1, splitting the middle term turns a 3-term quadratic into 4 terms we can group in pairs.',
      },
      {
        id: 'nm-2',
        title: 'Split the middle term and factor by grouping',
        math: `2x^2 ${fmtLinearTerm(m2, false)} ${fmtLinearTerm(m1, false)} ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = 0`,
        explanation: 'Factor out 2x from the first pair and the constant from the second pair.',
        microSteps: [
          `First pair: 2x(${b2Sign.replace(/^\-\s*/, 'x - ').replace(/^\+\s*/, 'x + ')})`,
          `Second pair: ${m1 >= 0 ? `+ ${m1}` : `- ${Math.abs(m1)}`}(${b2Sign.replace(/^\-\s*/, 'x - ').replace(/^\+\s*/, 'x + ')})`,
          `Combined: (2x ${b1Sign})(x ${b2Sign}) = 0`,
        ],
      },
      {
        id: 'nm-3',
        title: 'Apply Null Factor Law',
        math: `2x ${b1Sign} = 0 \\implies x = \\frac{${p}}{2}, \\qquad x ${b2Sign} = 0 \\implies x = ${q}`,
        explanation: 'Set each bracket equal to 0 and solve for x.',
      },
    ],
    finalAnswerMath: `x = \\frac{${p}}{2},\\; x = ${q}`,
    graph: {
      a,
      b,
      c,
      highlightXIntercepts: true,
      highlightVertex: true,
      caption: `Exact intercepts at (${r1Str}, 0) and (${q}, 0).`,
    },
  };
}

export function generateCompletingSquareQuestion(
  rng: () => number = Math.random
): GeneratedQuestion {
  const roll = rng();

  // Branch C (~20%): Monic odd b with exact fractional turning point
  if (roll >= 0.8) {
    const b = pick(rng, [-5, -3, -1, 1, 3, 5]);
    const c = randInt(rng, -4, 4);
    const a = 1;
    const hFrac = simplifyFraction(-b, 2);
    const kFrac = simplifyFraction(4 * c - b * b, 4);
    const h = -b / 2;
    const k = (4 * c - b * b) / 4;
    const fmtFracTex = (f: { num: number; den: number }) =>
      f.den === 1
        ? String(f.num)
        : `${f.num < 0 ? '-' : ''}\\frac{${Math.abs(f.num)}}{${f.den}}`;
    const fmtFracPlain = (f: { num: number; den: number }) =>
      f.den === 1 ? String(f.num) : `${f.num}/${f.den}`;

    const halfBNum = b; // b/2
    const absHalfB = Math.abs(halfBNum);
    const sqNum = b * b; // (b/2)^2 = b^2/4
    const bracketOp = b > 0 ? '+' : '-';
    const kAbsTex = fmtFracTex({ num: Math.abs(kFrac.num), den: kFrac.den });
    const kPartTex = kFrac.num === 0 ? '' : kFrac.num > 0 ? ` + ${kAbsTex}` : ` - ${kAbsTex}`;
    const tpForm = `y = \\left(x ${bracketOp} \\frac{${absHalfB}}{2}\\right)^2${kPartTex}`;
    const cTail = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
    const expForm = formatQuadraticExpanded(a, b, c, { colorCoded: true });
    const canonical = `(${fmtFracPlain(hFrac)}, ${fmtFracPlain(kFrac)})`;
    const tpTex = `\\left(${fmtFracTex(hFrac)},\\; ${fmtFracTex(kFrac)}\\right)`;

    return {
      id: makeUid('csq-odd', rng),
      skillId: 'completingSquare',
      skillLabel: 'Completing the Square & Turning Point',
      tag: 'Odd b (Exact Fractions)',
      prompt: 'Complete the square to find the exact turning point (h, k) as fractions.',
      promptMath: expForm,
      answerSpec: {
        type: 'coordinate',
        canonical,
        coordinateValue: [h, k],
        diagnostics: {
          flippedVertexX: [-h, k],
          swappedVertexCoords: h !== k ? [k, h] : undefined,
        },
      },
      placeholder: 'e.g. (-3/2, -5/4)',
      hint1: `Half of ${b} is $\\frac{${b}}{2}$. Keep exact fractions — square top and bottom separately!`,
      hint2: `Add and subtract $\\left(\\frac{${b}}{2}\\right)^2 = \\frac{${sqNum}}{4}$, then combine with ${c} over denominator 4.`,
      steps: [
        {
          id: 'csq-odd-1',
          title: 'Halve b and square as an exact fraction',
          math: `\\left(\\frac{${b}}{2}\\right)^2 = \\frac{${sqNum}}{4}`,
          explanation: `Keep $\\frac{${b}}{2}$ exact rather than rounding decimals.`,
        },
        {
          id: 'csq-odd-2',
          title: 'Add and subtract b²/4 and combine constants over 4',
          math: `y = \\left(x^2 ${b > 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`} + \\frac{${sqNum}}{4}\\right) - \\frac{${sqNum}}{4}${cTail}`,
          explanation: `Rewrite ${c} as $\\frac{${4 * c}}{4}$ so both fractions share denominator 4.`,
          microSteps: [
            `Bracket becomes $\\left(x ${bracketOp} \\frac{${absHalfB}}{2}\\right)^2$.`,
            `Constant: $-\\frac{${sqNum}}{4} + \\frac{${4 * c}}{4} = \\frac{${4 * c - sqNum}}{4} = ${fmtFracTex(kFrac)}$.`,
          ],
        },
        {
          id: 'csq-odd-3',
          title: 'Read off exact turning point',
          math: `${tpForm} \\implies \\text{TP } ${tpTex}`,
          explanation: `Set the bracket equal to 0 to get $h = ${fmtFracTex(hFrac)}$; the outside constant is $k = ${fmtFracTex(kFrac)}$.`,
        },
      ],
      finalAnswerMath: `\\text{Turning point } ${tpTex}`,
      graph: {
        a,
        b,
        c,
        xMin: Math.min(-6, Math.floor(h) - 3),
        xMax: Math.max(6, Math.ceil(h) + 3),
        yMin: Math.min(-8, Math.floor(k) - 3),
        yMax: Math.max(8, Math.ceil(k) + 3),
        highlightVertex: true,
        showAxisOfSymmetry: true,
        caption: `Exact turning point at ${canonical}.`,
      },
    };
  }

  // Branch A (~55%: a = ±1) and Branch B (~25%: non-monic a = ±2)
  const a = roll < 0.55 ? (rng() < 0.28 ? -1 : 1) : rng() < 0.35 ? -2 : 2;
  const halfB = pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
  const bInner = 2 * halfB; // so x^2 + bInner x + ...
  const h = -halfB;
  const k = randInt(rng, -7, 7);
  // y = a(x - h)^2 + k = a(x + halfB)^2 + k = a(x^2 + bInner x + halfB^2) + k
  const b = a * bInner;
  const c = a * halfB * halfB + k;
  const sq = halfB * halfB;
  const aSq = a * sq;

  const tpForm = formatTurningPointForm(a, h, k, { colorCoded: true });
  const expForm = formatQuadraticExpanded(a, b, c, { colorCoded: true });
  const aPrefix = a === -1 ? '-' : `${a}`;

  const steps: WorkedStep[] = [
    ...(a !== 1
      ? [
          {
            id: 'cs-0',
            title: `Factor out ${a} from the x² and x terms`,
            math: `y = ${aPrefix}\\left(x^2 ${bInner >= 0 ? `+ ${bInner}x` : `- ${Math.abs(bInner)}x`}\\right) ${c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`}`,
            explanation: `Completing the square works directly on a monic x² inside brackets. Factor ${a} out of the first two terms first.`,
            trap:
              a < 0
                ? 'Flip the sign of the x-term inside the bracket when factoring out a negative!'
                : `Divide BOTH the x² and x coefficients by ${a}.`,
          },
        ]
      : []),
    {
      id: 'cs-1',
      title: 'Halve the x-coefficient and square it',
      math: `\\left(\\frac{${bInner}}{2}\\right)^2 = (${halfB})^2 = ${sq}`,
      explanation: `Half of ${bInner} is ${halfB}. Squaring it gives ${sq}.`,
      why: `Adding ${sq} turns x² ${bInner >= 0 ? `+ ${bInner}x` : `- ${Math.abs(bInner)}x`} into the perfect square (x ${halfB >= 0 ? `+ ${halfB}` : `- ${Math.abs(halfB)}`})².`,
    },
    {
      id: 'cs-2',
      title: 'Add and subtract that square to keep the expression balanced',
      math:
        a === 1
          ? `y = \\underbrace{(x^2 ${bInner >= 0 ? `+ ${bInner}x` : `- ${Math.abs(bInner)}x`} + ${sq})}_{\\text{perfect square}} - ${sq} ${c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`}`
          : `y = ${aPrefix}\\left[(x^2 ${bInner >= 0 ? `+ ${bInner}x` : `- ${Math.abs(bInner)}x`} + ${sq}) - ${sq}\\right] ${c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`}`,
      explanation: 'Adding and subtracting the same number changes nothing overall (it adds 0).',
      microSteps:
        a === 1
          ? [
              `Group first three terms: (x ${halfB >= 0 ? `+ ${halfB}` : `- ${Math.abs(halfB)}`})²`,
              `Combine constants: ${fmtSumTerms([-sq, c])} = ${k}`,
            ]
          : [
              `Group first three terms inside bracket: (x ${halfB >= 0 ? `+ ${halfB}` : `- ${Math.abs(halfB)}`})²`,
              `Multiply ${a} through -${sq}: ${a} × (-${sq}) = ${-aSq > 0 ? `+${-aSq}` : -aSq}`,
              `Combine constants: ${fmtSumTerms([-aSq, c])} = ${k}`,
            ],
      trap:
        a !== 1
          ? `Remember the ${a} outside the square brackets multiplies -${sq} to become ${-aSq > 0 ? `+${-aSq}` : -aSq}!`
          : undefined,
    },
    {
      id: 'cs-3',
      title: 'Read off turning point form y = a(x - h)² + k',
      math: `${tpForm} \\quad \\implies \\quad h = ${colorTex(MATH_COLORS.h, String(h))},\\; k = ${colorTex(MATH_COLORS.k, String(k))} \\implies \\text{TP } ${formatCoordinate(h, k)}`,
      explanation: `Set the bracket equal to 0 to find the x-coordinate h = ${h}; the outside constant is k = ${k}.`,
    },
  ];

  return {
    id: makeUid('csq', rng),
    skillId: 'completingSquare',
    skillLabel: 'Completing the Square & Turning Point',
    tag:
      a === 1
        ? 'Monic Completing the Square'
        : `Non-Monic (a = ${a})`,
    prompt: 'Complete the square to find the coordinates of the turning point (h, k).',
    promptMath: expForm,
    answerSpec: {
      type: 'coordinate',
      canonical: formatCoordinate(h, k),
      coordinateValue: [h, k],
      diagnostics: {
        flippedVertexX: h !== 0 ? [-h, k] : undefined,
        swappedVertexCoords: h !== k ? [k, h] : undefined,
      },
    },
    placeholder: 'e.g. (2, -5)',
    hint1:
      a === 1
        ? `Take half of the x-coefficient (${b}), square it, then add and subtract it.`
        : `Factor ${a} out of the first two terms first, then halve ${bInner}.`,
    hint2: `The turning point form becomes $${formatTurningPointForm(a, h, k)}$. Set the bracket to 0 for h!`,
    steps,
    finalAnswerMath: `\\text{Turning point } ${formatCoordinate(h, k)}`,
    graph: {
      a,
      b,
      c,
      xMin: Math.min(-6, h - 4),
      xMax: Math.max(6, h + 4),
      yMin: Math.min(-8, k - 3, c - 1),
      yMax: Math.max(8, k + 3, c + 1),
      highlightVertex: true,
      showAxisOfSymmetry: true,
      caption: `Turning point at ${formatCoordinate(h, k)} and axis of symmetry x = ${h}.`,
    },
  };
}

export function generateDiscriminantFormulaQuestion(
  rng: () => number = Math.random
): GeneratedQuestion {
  const askDiscriminantOnly = rng() < 0.38;

  if (askDiscriminantOnly) {
    const a = pick(rng, [1, 2, -1]);
    const b = randInt(rng, -6, 6);
    const c = randInt(rng, -5, 6);
    const d = discriminant(a, b, c);
    const wrongSignD = cleanZero(b * b + 4 * a * c);
    const eqMath = formatQuadraticExpanded(a, b, c, { colorCoded: true, lhs: 'y =' });
    const countText =
      d > 0 ? '2 x-intercepts' : d === 0 ? '1 x-intercept' : '0 x-intercepts';

    return {
      id: makeUid('disc', rng),
      skillId: 'discriminantFormula',
      skillLabel: 'Discriminant & Quadratic Formula',
      tag: 'Calculate Discriminant Δ',
      prompt: 'Calculate the value of the discriminant Δ = b² - 4ac for this quadratic.',
      promptMath: eqMath,
      answerSpec: {
        type: 'number',
        canonical: String(d),
        numberValue: d,
        diagnostics:
          wrongSignD !== d ? { wrongDiscriminantSignValue: wrongSignD } : undefined,
      },
      placeholder: 'e.g. 16 or -7',
      hint1: `List a = ${a}, b = ${b}, and c = ${c}, then substitute into Δ = b² - 4ac.`,
      hint2: `Compute (${b})² - 4(${a})(${c}) carefully — watch negative signs!`,
      steps: [
        {
          id: 'd-1',
          title: 'Identify a, b, and c (including signs)',
          math: `${colorTex(MATH_COLORS.a, `a = ${a}`)}, \\quad ${colorTex(MATH_COLORS.b, `b = ${b}`)}, \\quad ${colorTex(MATH_COLORS.c, `c = ${c}`)}`,
          explanation: 'Read the coefficient of x², the coefficient of x, and the constant term.',
        },
        {
          id: 'd-2',
          title: 'Substitute into Δ = b² - 4ac',
          math: `\\Delta = (${b})^2 - 4(${a})(${c}) = ${b * b} ${4 * a * c < 0 ? `+ ${Math.abs(4 * a * c)}` : `- ${4 * a * c}`} = ${d}`,
          explanation: 'Evaluate the square first, then subtract 4ac.',
          microSteps: [
            `b² = (${b})² = ${b * b}`,
            `4ac = 4 × (${a}) × (${c}) = ${4 * a * c}`,
            `Δ = ${b * b} ${4 * a * c < 0 ? `+ ${Math.abs(4 * a * c)}` : `- ${4 * a * c}`} = ${d}`,
          ],
          trap: 'Double negative alert: subtracting a negative 4ac becomes addition!',
        },
        {
          id: 'd-3',
          title: 'Graph meaning',
          math: `\\Delta = ${d} \\implies \\text{${countText}}`,
          explanation:
            d > 0
              ? 'Since Δ > 0, the parabola cuts the x-axis twice.'
              : d === 0
                ? 'Since Δ = 0, the turning point sits right on the x-axis (1 tangent intercept).'
                : 'Since Δ < 0, the parabola never crosses the x-axis.',
        },
      ],
      finalAnswerMath: `\\Delta = ${d}\\; (\\text{${countText}})`,
      graph: {
        a,
        b,
        c,
        highlightXIntercepts: true,
        highlightVertex: true,
        caption: `With Δ = ${d}, the parabola has ${countText}.`,
      },
    };
  }

  // Solve using quadratic formula — balanced 4-category procedural generation
  const cat = randInt(rng, 0, 3);
  let a = 1;
  let b = -4;
  let c = -1;

  if (cat === 0) {
    // Simplifiable surd (coeff > 1, radicand > 1)
    let found = false;
    for (let i = 0; i < 120; i++) {
      const ta = pick(rng, [1, 2, -1]);
      let tb = randInt(rng, -8, 8);
      if (tb === 0) tb = 2;
      const tc = randInt(rng, -8, 8);
      const td = discriminant(ta, tb, tc);
      if (td > 0 && td <= 80 && !isPerfectSquare(td) && simplifySurd(td).coeff > 1) {
        a = ta;
        b = tb;
        c = tc;
        found = true;
        break;
      }
    }
    if (!found) {
      a = 1;
      b = -4;
      c = -1;
    }
  } else if (cat === 1) {
    // Irreducible surd (coeff === 1, radicand > 1)
    let found = false;
    for (let i = 0; i < 120; i++) {
      const ta = pick(rng, [1, 2, -1]);
      let tb = randInt(rng, -8, 8);
      if (tb === 0) tb = 3;
      const tc = randInt(rng, -8, 8);
      const td = discriminant(ta, tb, tc);
      if (td > 0 && td <= 60 && !isPerfectSquare(td) && simplifySurd(td).coeff === 1) {
        a = ta;
        b = tb;
        c = tc;
        found = true;
        break;
      }
    }
    if (!found) {
      a = 1;
      b = 3;
      c = -1;
    }
  } else if (cat === 2) {
    // Repeated root (Δ = 0) constructed from s(mx - n)^2 = 0
    const m = pick(rng, [1, 2]);
    let n = randInt(rng, -5, 5);
    while (n === 0) n = randInt(rng, -5, 5);
    const s = pick(rng, [1, -1]);
    a = s * m * m;
    b = -2 * s * m * n;
    c = s * n * n;
  } else {
    // No real solutions (Δ < 0)
    let found = false;
    for (let i = 0; i < 120; i++) {
      const ta = pick(rng, [1, 2, -1]);
      const tb = randInt(rng, -6, 6);
      const tc = randInt(rng, -8, 8);
      const td = discriminant(ta, tb, tc);
      if (td < 0 && td >= -60) {
        a = ta;
        b = tb;
        c = tc;
        found = true;
        break;
      }
    }
    if (!found) {
      a = 1;
      b = 2;
      c = 5;
    }
  }

  const d = discriminant(a, b, c);
  const roots = exactRoots(a, b, c);
  const canonical = formatExactQuadRootsCanonical(a, b, c);
  const finalLatex = formatExactQuadRootsLatex(a, b, c);
  const surd = d > 0 ? simplifySurd(d) : { coeff: 0, radicand: 1 };

  const steps: WorkedStep[] = [
    {
      id: 'qf-1',
      title: 'Read a, b, c and calculate Δ = b² - 4ac',
      math: `a = ${a},\\; b = ${b},\\; c = ${c} \\implies \\Delta = (${b})^2 - 4(${a})(${c}) = ${b * b - 4 * a * c}`,
      explanation: 'Finding Δ first tells you right away whether real solutions exist.',
      microSteps: [
        `b² = (${b})² = ${b * b}`,
        `4ac = 4 × (${a}) × (${c}) = ${4 * a * c}`,
        `Δ = ${b * b} ${4 * a * c < 0 ? `+ ${Math.abs(4 * a * c)}` : `- ${4 * a * c}`} = ${d}`,
      ],
    },
    ...(d < 0
      ? [
          {
            id: 'qf-2',
            title: 'Interpret negative discriminant',
            math: `\\Delta = ${d} < 0 \\implies \\text{No real solutions}`,
            explanation:
              'Because you cannot take the real square root of a negative number, the equation has no real solutions.',
            why: 'Graphically, this parabola stays completely above (or below) the x-axis.',
          },
        ]
      : [
          {
            id: 'qf-2',
            title: 'Substitute into the Quadratic Formula',
            math: `x = \\frac{-(${b}) \\pm \\sqrt{${d}}}{2(${a})} = \\frac{${-b} \\pm \\sqrt{${d}}}{${2 * a}}`,
            explanation: 'Remember that -b means the opposite sign of b!',
            trap:
              b < 0
                ? `If b is negative (${b}), then -b becomes +${-b}.`
                : `Since b is positive (${b}), -b becomes ${-b}.`,
          },
          {
            id: 'qf-3',
            title: 'Simplify surds and cancel common factors cleanly',
            math: finalLatex,
            explanation:
              d === 0
                ? 'Since √0 = 0, both + and - give the single repeated root.'
                : surd.coeff > 1
                  ? `Simplify √${d} = ${surd.coeff}√${surd.radicand}, then divide EVERY term in the numerator and denominator by any common factor${a < 0 ? ' (and cancel any minus sign in the denominator cleanly)' : ''}.`
                  : `Express in simplest exact VCE form (keep the square root exact rather than rounding to decimals)${a < 0 ? ' — divide through by the negative sign in the denominator so it is positive' : ''}.`,
            trap:
              surd.coeff > 1
                ? 'Never cancel a factor with only ONE part of the numerator — you must divide BOTH the lead number and the surd coefficient!'
                : undefined,
          },
        ]),
  ];

  return {
    id: makeUid('qf', rng),
    skillId: 'discriminantFormula',
    skillLabel: 'Discriminant & Quadratic Formula',
    tag:
      d < 0
        ? 'No Real Solutions (Δ < 0)'
        : d === 0
          ? 'Repeated Root (Δ = 0)'
          : 'Exact Quadratic Formula',
    prompt:
      'Solve using the Quadratic Formula. Give exact values (or type "No real solutions").',
    promptMath: formatQuadraticExpanded(a, b, c, { colorCoded: true, lhs: '', rhs: '0' }),
    answerSpec: {
      type: 'roots',
      canonical,
      rootsValues: roots,
      noRealSolutions: d < 0,
      preferExactNotice:
        d > 0 && surd.radicand > 1
          ? `Leave roots in exact surd form (${canonical}) rather than rounded decimals for VCE Exam 1.`
          : undefined,
      diagnostics:
        roots.length === 2
          ? {
              incompleteSingleRootNotice:
                'Only one root entered! Remember the ± in the Quadratic Formula gives two solutions.',
            }
          : undefined,
    },
    placeholder: 'e.g. 2 ± √5  or  No real solutions',
    hint1: `First compute Δ = (${b})² - 4(${a})(${c}) = ${d}.`,
    hint2:
      d < 0
        ? 'Since Δ < 0, think about √(negative) — are there any real solutions?'
        : d === 0
          ? `Since Δ = 0, √0 = 0 so x = ${-b} / ${2 * a} gives one repeated solution.`
          : `Substitute into x = (${-b} ± √${d}) / ${2 * a} and simplify completely.`,
    steps,
    finalAnswerMath: finalLatex,
    graph: {
      a,
      b,
      c,
      highlightXIntercepts: true,
      highlightVertex: true,
      caption:
        d < 0
          ? 'No x-intercepts because Δ < 0.'
          : d === 0
            ? 'Δ = 0: the parabola touches the x-axis at the single repeated root.'
            : 'Parabola cuts the x-axis at the two exact solutions.',
    },
  };
}

export function generateSketchingQuestion(rng: () => number = Math.random): GeneratedQuestion {
  // Construct integer-grid-friendly parabola
  for (let attempt = 0; attempt < 50; attempt++) {
    const a = pick(rng, [1, -1, 1, -1, 2, -2]);
    const h = randInt(rng, -3, 3);
    const kind = pick(rng, ['two', 'two', 'one', 'none'] as const);
    let k: number;
    let xIntercepts: number[];

    if (kind === 'two') {
      const d = Math.abs(a) === 2 ? pick(rng, [1, 2]) : pick(rng, [1, 2, 3]);
      k = -a * d * d;
      xIntercepts = [h - d, h + d].sort((u, v) => u - v);
    } else if (kind === 'one') {
      k = 0;
      xIntercepts = [h];
    } else {
      k = a * pick(rng, [1, 2, 3, 4]);
      xIntercepts = [];
    }

    const b = -2 * a * h;
    const c = a * h * h + k; // y-intercept

    if (Math.abs(c) <= 9 && Math.abs(k) <= 9 && xIntercepts.every((x) => Math.abs(x) <= 6)) {
      const tp = formatCoordinate(h, k);
      const eqLatex = formatQuadraticExpanded(a, b, c, { colorCoded: true });
      const tpForm = formatTurningPointForm(a, h, k);

      const steps: WorkedStep[] = [
        {
          id: 'sk-1',
          title: 'Step 1: Determine orientation (concave up or down)',
          math: `a = ${a} ${a > 0 ? '> 0 \\implies \\text{Concave up (}\\cup\\text{)}' : '< 0 \\implies \\text{Concave down (}\\cap\\text{)}'}`,
          explanation:
            a > 0
              ? 'Positive a means the parabola opens upwards (minimum turning point).'
              : 'Negative a means the parabola opens downwards (maximum turning point).',
        },
        {
          id: 'sk-2',
          title: 'Step 2: Find the y-intercept (set x = 0)',
          math: `y = ${c} \\implies (0, ${c})`,
          explanation: 'Substituting x = 0 leaves just the constant term c.',
        },
        {
          id: 'sk-3',
          title: 'Step 3: Find the x-intercepts (set y = 0)',
          math:
            xIntercepts.length === 0
              ? `\\Delta = ${discriminant(a, b, c)} < 0 \\implies \\text{No x-intercepts}`
              : xIntercepts.length === 1
                ? `${formatFactorisedForm(a, xIntercepts[0], xIntercepts[0], { lhs: '', rhs: '0' })} \\implies (${xIntercepts[0]}, 0)`
                : `${formatFactorisedForm(a, xIntercepts[0], xIntercepts[1], { lhs: '', rhs: '0' })} \\implies (${xIntercepts[0]}, 0) \\text{ and } (${xIntercepts[1]}, 0)`,
          explanation:
            xIntercepts.length === 0
              ? `Since the discriminant is negative (or vertex opens away from the x-axis), the curve never touches the x-axis.${h !== 0 ? ` VCE tip: plot the mirror point (${2 * h}, ${c}) across x = ${h} to show symmetry clearly!` : ''}`
              : 'Factorise and use the Null Factor Law to find where y = 0.',
        },
        {
          id: 'sk-4',
          title: 'Step 4: Find the turning point',
          math: `${tpForm} \\implies \\text{Turning point } ${tp}`,
          explanation: `Either complete the square or use h = -b/(2a) = ${h} and substitute x = ${h} to get y = ${k}.`,
        },
      ];

      return {
        id: makeUid('sketch', rng),
        skillId: 'sketching',
        skillLabel: 'Interactive Parabola Sketching',
        tag: 'VCE 4-Step Sketch',
        prompt: 'Plot the key features on the grid: Turning Point, y-intercept, and any x-intercepts.',
        promptMath: eqLatex,
        answerSpec: {
          type: 'coordinate',
          canonical: tp,
          coordinateValue: [h, k],
        },
        hint1: `Start with orientation (a = ${a}), then read off the y-intercept at x = 0: (0, ${c}).`,
        hint2: `The axis of symmetry is x = -b/(2a) = ${h}. Substitute x = ${h} to find the turning point.`,
        steps,
        finalAnswerMath: `\\text{TP } ${tp},\\; y\\text{-int } (0, ${c})`,
        graph: {
          a,
          b,
          c,
          xMin: -7,
          xMax: 7,
          yMin: -10,
          yMax: 10,
          highlightVertex: true,
          highlightYIntercept: true,
          highlightXIntercepts: true,
          showAxisOfSymmetry: true,
        },
        sketchTruth: {
          a,
          b,
          c,
          h,
          k,
          yIntercept: c,
          xIntercepts,
        },
      };
    }
  }

  // Deterministic safe fallback (guaranteed reachable)
  return {
    id: makeUid('sketch-fb', rng),
    skillId: 'sketching',
    skillLabel: 'Interactive Parabola Sketching',
    tag: 'VCE 4-Step Sketch',
    prompt: 'Plot the key features on the grid: Turning Point, y-intercept, and any x-intercepts.',
    promptMath: formatQuadraticExpanded(1, -2, -3, { colorCoded: true }),
    answerSpec: {
      type: 'coordinate',
      canonical: '(1, -4)',
      coordinateValue: [1, -4],
    },
    hint1: 'Set x = 0 for the y-intercept (0, -3).',
    hint2: 'Factorise (x - 3)(x + 1) = 0 for x-intercepts (-1, 0) and (3, 0); turning point is halfway at x = 1.',
    steps: [
      {
        id: 'skf-1',
        title: 'Key features',
        math: '\\text{TP } (1, -4),\\; y\\text{-int } (0, -3),\\; x\\text{-ints } (-1, 0), (3, 0)',
        explanation: 'Use all 4 features to sketch a smooth symmetric parabola.',
      },
    ],
    finalAnswerMath: '\\text{TP } (1, -4)',
    graph: {
      a: 1,
      b: -2,
      c: -3,
      xMin: -7,
      xMax: 7,
      yMin: -10,
      yMax: 10,
      highlightVertex: true,
      highlightYIntercept: true,
      highlightXIntercepts: true,
      showAxisOfSymmetry: true,
    },
    sketchTruth: {
      a: 1,
      b: -2,
      c: -3,
      h: 1,
      k: -4,
      yIntercept: -3,
      xIntercepts: [-1, 3],
    },
  };
}

export function generateQuestionForSkill(
  skillId: PracticeSkillId,
  rng: () => number = Math.random
): GeneratedQuestion {
  switch (skillId) {
    case 'substitution':
      return generateSubstitutionQuestion(rng);
    case 'factorising':
      return generateFactorisingNFLQuestion(rng);
    case 'completingSquare':
      return generateCompletingSquareQuestion(rng);
    case 'discriminantFormula':
      return generateDiscriminantFormulaQuestion(rng);
    case 'sketching':
      return generateSketchingQuestion(rng);
  }
}
