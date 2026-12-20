import { SpotMistakeItem } from '../types/course';

export const SPOT_MISTAKE_ITEMS: SpotMistakeItem[] = [
  {
    id: 'sm1',
    title: 'Spot the Mistake #1: Evaluating at x = -3',
    topic: 'Substitution & Brackets',
    problemMath: '\\text{Find } y \\text{ when } x = -3 \\text{ for } y = 2x^2 - x + 1',
    lines: [
      { lineNumber: 1, math: 'y = 2(-3)^2 - (-3) + 1' },
      { lineNumber: 2, math: 'y = 2(-9) + 3 + 1' },
      { lineNumber: 3, math: 'y = -18 + 4 = -14' },
    ],
    buggyLineNumber: 2,
    trapName: 'Negative-Squaring Trap',
    whyWrong:
      'In Line 2, $(-3)^2$ was evaluated as $-9$ instead of $+9$. Because the negative sign is inside the brackets, $(-3) \\times (-3) = +9$.',
    correctedSteps: [
      {
        id: 'sm1-c1',
        title: 'Square (-3) correctly inside brackets',
        math: 'y = 2(+9) + 3 + 1 = 18 + 4 = 22',
        explanation: 'Always wrap negative inputs in brackets: $(-3)^2 = +9$, and $-(-3) = +3$.',
      },
    ],
    finalAnswerMath: 'y = 22',
  },
  {
    id: 'sm2',
    title: 'Spot the Mistake #2: Solving When RHS ≠ 0',
    topic: 'Null Factor Law',
    problemMath: '\\text{Solve } (x - 1)(x - 2) = 6',
    lines: [
      { lineNumber: 1, math: 'x - 1 = 6 \\quad \\text{or} \\quad x - 2 = 6' },
      { lineNumber: 2, math: 'x = 7 \\quad \\text{or} \\quad x = 8' },
    ],
    buggyLineNumber: 1,
    trapName: 'Misapplying Null Factor Law',
    whyWrong:
      'Null Factor Law ONLY works when the product equals $0$! Two numbers multiplying to $6$ do NOT mean one of them must equal $6$ (for instance $2 \\times 3 = 6$).',
    correctedSteps: [
      {
        id: 'sm2-c1',
        title: 'Expand first and move 6 across so RHS = 0',
        math: 'x^2 - 3x + 2 = 6 \\implies x^2 - 3x - 4 = 0',
        explanation: 'Subtract $6$ from both sides after expanding the left side.',
      },
      {
        id: 'sm2-c2',
        title: 'Factorise and apply Null Factor Law cleanly',
        math: '(x - 4)(x + 1) = 0 \\implies x = 4 \\text{ or } x = -1',
        explanation: 'Verify: $(4 - 1)(4 - 2) = 3 \\times 2 = 6$, and $(-1 - 1)(-1 - 2) = (-2)(-3) = 6$!',
      },
    ],
    finalAnswerMath: 'x = -1,\\; x = 4',
  },
  {
    id: 'sm3',
    title: 'Spot the Mistake #3: Dividing Away the Variable',
    topic: 'Common Factor Solving',
    problemMath: '\\text{Solve } x^2 - 5x = 0',
    lines: [
      { lineNumber: 1, math: 'x^2 = 5x' },
      { lineNumber: 2, math: '\\frac{x^2}{x} = \\frac{5x}{x}' },
      { lineNumber: 3, math: 'x = 5 \\text{ (only solution)}' },
    ],
    buggyLineNumber: 2,
    trapName: 'Dividing by x Loses x = 0',
    whyWrong:
      'In Line 2, dividing both sides by $x$ silently assumes $x \\neq 0$, which deletes the valid solution $x = 0$!',
    correctedSteps: [
      {
        id: 'sm3-c1',
        title: 'Factor out x instead of dividing',
        math: 'x(x - 5) = 0 \\implies x = 0 \\text{ or } x - 5 = 0',
        explanation: 'Null Factor Law preserves BOTH solutions.',
      },
    ],
    finalAnswerMath: 'x = 0,\\; x = 5',
  },
  {
    id: 'sm4',
    title: 'Spot the Mistake #4: Reading Turning Point Signs',
    topic: 'Turning Point Form',
    problemMath: '\\text{State the turning point of } y = 2(x + 4)^2 - 7',
    lines: [
      { lineNumber: 1, math: '\\text{Compare with } y = a(x - h)^2 + k' },
      { lineNumber: 2, math: 'h = 4,\\; k = -7' },
      { lineNumber: 3, math: '\\text{Turning point } = (4, -7)' },
    ],
    buggyLineNumber: 2,
    trapName: 'Horizontal Shift Sign Flip',
    whyWrong:
      'In Line 2, $+4$ inside $(x + 4)^2$ was copied straight as $h = +4$. Because $(x + 4) = (x - (-4))$, setting $(x + 4) = 0$ gives $h = -4$!',
    correctedSteps: [
      {
        id: 'sm4-c1',
        title: 'Set the bracket equal to 0 for h',
        math: 'x + 4 = 0 \\implies h = -4,\\quad k = -7 \\implies \\text{TP } (-4, -7)',
        explanation: 'A $+4$ inside the bracket shifts the parabola $4$ units LEFT.',
      },
    ],
    finalAnswerMath: '\\text{Turning point } (-4, -7)',
  },
  {
    id: 'sm5',
    title: 'Spot the Mistake #5: Missing ± When Taking a Square Root',
    topic: 'Exact Equations',
    problemMath: '\\text{Solve } (x - 3)^2 = 16',
    lines: [
      { lineNumber: 1, math: 'x - 3 = \\sqrt{16}' },
      { lineNumber: 2, math: 'x - 3 = 4' },
      { lineNumber: 3, math: 'x = 7' },
    ],
    buggyLineNumber: 1,
    trapName: 'Forgetting ± Square Root',
    whyWrong:
      'In Line 1, taking a square root to solve a squared equation requires BOTH $+4$ and $-4$, because $(-4)^2$ also equals $16$.',
    correctedSteps: [
      {
        id: 'sm5-c1',
        title: 'Include ± when taking square root',
        math: 'x - 3 = \\pm 4 \\implies x = 3 + 4 = 7 \\text{ or } x = 3 - 4 = -1',
        explanation: 'Check: $(-1 - 3)^2 = (-4)^2 = 16$ works too!',
      },
    ],
    finalAnswerMath: 'x = -1,\\; x = 7',
  },
  {
    id: 'sm6',
    title: 'Spot the Mistake #6: Unbalanced Completing the Square',
    topic: 'Completing the Square',
    problemMath: '\\text{Rewrite in turning point form: } y = x^2 - 6x + 2',
    lines: [
      { lineNumber: 1, math: 'y = (x^2 - 6x + 9) + 2' },
      { lineNumber: 2, math: 'y = (x - 3)^2 + 2' },
    ],
    buggyLineNumber: 1,
    trapName: 'Adding 9 Without Subtracting 9',
    whyWrong:
      'In Line 1, $+9$ was added to complete the square, changing the entire function by $+9$! You must subtract $9$ as well to keep the expression equal.',
    correctedSteps: [
      {
        id: 'sm6-c1',
        title: 'Add AND subtract 9',
        math: 'y = (x^2 - 6x + 9) - 9 + 2 = (x - 3)^2 - 7',
        explanation: 'Check by expanding: $(x - 3)^2 - 7 = x^2 - 6x + 9 - 7 = x^2 - 6x + 2$.',
      },
    ],
    finalAnswerMath: 'y = (x - 3)^2 - 7',
  },
  {
    id: 'sm7',
    title: 'Spot the Mistake #7: Partial Fraction Cancellation',
    topic: 'Quadratic Formula Simplification',
    problemMath: '\\text{Simplify } x = \\frac{6 \\pm 2\\sqrt{5}}{2}',
    lines: [
      { lineNumber: 1, math: 'x = \\frac{\\cancel{6}^3 \\pm 2\\sqrt{5}}{\\cancel{2}^1}' },
      { lineNumber: 2, math: 'x = 3 \\pm 2\\sqrt{5}' },
    ],
    buggyLineNumber: 1,
    trapName: 'Cancelling Only Half the Numerator',
    whyWrong:
      'In Line 1, $6$ was divided by $2$, but the $2\\sqrt{5}$ term was NOT divided by $2$. A denominator divides EVERY term in the numerator.',
    correctedSteps: [
      {
        id: 'sm7-c1',
        title: 'Factor out 2 from the whole numerator first',
        math: 'x = \\frac{2(3 \\pm \\sqrt{5})}{2} = 3 \\pm \\sqrt{5}',
        explanation: 'Dividing both $6$ and $2\\sqrt{5}$ by $2$ gives $3 \\pm \\sqrt{5}$.',
      },
    ],
    finalAnswerMath: 'x = 3 \\pm \\sqrt{5}',
  },
  {
    id: 'sm8',
    title: 'Spot the Mistake #8: Discriminant Sign Error',
    topic: 'Discriminant Δ = b² - 4ac',
    problemMath: '\\text{Find } \\Delta \\text{ for } y = 2x^2 - 3x - 5',
    lines: [
      { lineNumber: 1, math: 'a = 2,\\; b = -3,\\; c = -5' },
      { lineNumber: 2, math: '\\Delta = (-3)^2 - 4(2)(-5)' },
      { lineNumber: 3, math: '\\Delta = 9 - 40 = -31' },
    ],
    buggyLineNumber: 3,
    trapName: 'Double Negative Inside -4ac',
    whyWrong:
      'In Line 3, $-4(2)(-5)$ was calculated as $-40$ instead of $+40$. Multiplying two negatives ($-4$ and $-5$) gives $+40$!',
    correctedSteps: [
      {
        id: 'sm8-c1',
        title: 'Multiply signs carefully',
        math: '\\Delta = 9 + 40 = 49 \\;(\\text{two distinct rational roots!})',
        explanation: 'Because $-4 \\times 2 \\times (-5) = +40$, $\\Delta = 49 > 0$.',
      },
    ],
    finalAnswerMath: '\\Delta = 49',
  },
  {
    id: 'sm9',
    title: 'Spot the Mistake #9: Squaring a Bracket ("Freshman\'s Dream")',
    topic: 'Expanding Brackets',
    problemMath: '\\text{Expand } (x - 3)^2',
    lines: [
      { lineNumber: 1, math: '(x - 3)^2 = x^2 - 3^2' },
      { lineNumber: 2, math: '= x^2 - 9' },
    ],
    buggyLineNumber: 1,
    trapName: 'Missing Middle Term (-2ab)',
    whyWrong:
      'In Line 1, the square was distributed directly onto $x$ and $3$, skipping the middle cross-terms! Squaring a bracket means multiplying $(x - 3)(x - 3)$ using FOIL.',
    correctedSteps: [
      {
        id: 'sm9-c1',
        title: 'Write out both brackets and expand all 4 pairs',
        math: '(x - 3)(x - 3) = x^2 - 3x - 3x + 9 = x^2 - 6x + 9',
        explanation: 'Both outer and inner terms give $-3x$, combining to $-6x$, and $(-3)(-3) = +9$.',
      },
    ],
    finalAnswerMath: 'x^2 - 6x + 9',
  },
  {
    id: 'sm10',
    title: 'Spot the Mistake #10: Distributing a in Non-Monic Completing the Square',
    topic: 'Completing the Square',
    problemMath: '\\text{Write } y = 2x^2 - 8x + 1 \\text{ in turning point form}',
    lines: [
      { lineNumber: 1, math: 'y = 2(x^2 - 4x) + 1' },
      { lineNumber: 2, math: 'y = 2(x^2 - 4x + 4 - 4) + 1' },
      { lineNumber: 3, math: 'y = 2(x - 2)^2 - 4 + 1 = 2(x - 2)^2 - 3' },
    ],
    buggyLineNumber: 3,
    trapName: 'Forgetting to Multiply -4 by a = 2',
    whyWrong:
      'In Line 3, the $-4$ was pulled outside the bracket without multiplying by the leading $2$! Everything inside the brackets is multiplied by $2$, so $2 \\times (-4) = -8$.',
    correctedSteps: [
      {
        id: 'sm10-c1',
        title: 'Distribute 2 across the subtracted constant',
        math: 'y = 2\\big((x - 2)^2 - 4\\big) + 1 = 2(x - 2)^2 - 8 + 1 = 2(x - 2)^2 - 7',
        explanation: 'Quick check at $x = 0$: $2(-2)^2 - 7 = 8 - 7 = 1$, matching $c = 1$!',
      },
    ],
    finalAnswerMath: 'y = 2(x - 2)^2 - 7',
  },
  {
    id: 'sm11',
    title: 'Spot the Mistake #11: Confusing +k With the y-Intercept',
    topic: 'Turning Point Form',
    problemMath: '\\text{Find the } y\\text{-intercept of } y = (x - 2)^2 + 3',
    lines: [
      { lineNumber: 1, math: '\\text{Read the constant at the end: } +3' },
      { lineNumber: 2, math: 'y\\text{-intercept } = (0, 3)' },
    ],
    buggyLineNumber: 2,
    trapName: 'Mistaking k for the y-Intercept',
    whyWrong:
      'The $+k$ value is the turning point\'s $y$-coordinate, NOT the $y$-intercept (unless $h = 0$). To find the $y$-intercept you must ALWAYS substitute $x = 0$.',
    correctedSteps: [
      {
        id: 'sm11-c1',
        title: 'Substitute x = 0 carefully',
        math: 'y = (0 - 2)^2 + 3 = (-2)^2 + 3 = 4 + 3 = 7',
        explanation: 'So the true $y$-intercept is $(0, 7)$, while $(2, 3)$ is the turning point.',
      },
    ],
    finalAnswerMath: 'y\\text{-intercept } (0, 7)',
  },
];
