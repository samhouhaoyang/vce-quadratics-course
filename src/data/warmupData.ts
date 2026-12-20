import { WarmupCheckItem } from '../types/course';

export const WARMUP_CHECKS: WarmupCheckItem[] = [
  {
    id: 'w1-neg-square',
    number: 1,
    title: 'Squaring Negative Numbers',
    skillTag: 'Brackets & Signs',
    questionPrompt: 'Evaluate the expression below carefully (brackets vs no brackets):',
    questionMath: '(-3)^2 - 2^2',
    answerSpec: {
      type: 'number',
      canonical: '5',
      numberValue: 5,
      diagnostics: {
        negativeSquaringMistake: -13,
      },
    },
    placeholder: 'Enter a single number',
    trapAlert:
      '$(-3)^2 = (-3) \\times (-3) = +9$, whereas $-3^2 = -(3 \\times 3) = -9$. Brackets decide whether the minus sign gets squared!',
    refresherTitle: 'Refresher: (-x)² vs -x²',
    refresherSummary:
      'An exponent only acts on what sits directly to its left. Brackets include the negative sign; without brackets, only the number is squared.',
    miniExamples: [
      {
        label: 'Example A: Evaluate $(-4)^2$',
        steps: [
          '1. The exponent $2$ is outside the brackets, so multiply the whole bracket by itself.',
          '2. $(-4)^2 = (-4) \\times (-4)$',
          '3. Negative $\\times$ Negative $=$ Positive: $+16$.',
        ],
      },
      {
        label: 'Example B: Evaluate $-4^2 + 5$',
        steps: [
          '1. There are NO brackets around $-4$, so square $4$ first: $4^2 = 16$.',
          '2. Apply the minus sign in front: $-4^2 = -16$.',
          '3. Add $5$: $-16 + 5 = -11$.',
        ],
      },
    ],
  },
  {
    id: 'w2-substitution',
    number: 2,
    title: 'Order of Operations & Substitution',
    skillTag: 'Substitution',
    questionPrompt: 'Find the value of $y$ when $x = -2$ for:',
    questionMath: 'y = 2x^2 - 3x + 1',
    answerSpec: {
      type: 'number',
      canonical: '15',
      numberValue: 15,
      diagnostics: {
        negativeSquaringMistake: -1,
      },
    },
    placeholder: 'e.g. 15',
    trapAlert:
      'Watch BOTH negative traps: $2(-2)^2 = 2(4) = 8$, and $-3(-2) = +6$ (not $-6$)!',
    refresherTitle: 'Refresher: Substituting Negative Values Safely',
    refresherSummary:
      'Whenever you substitute a number (especially a negative one), wrap it in brackets first, then follow BIDMAS (Brackets, Indices, Multiply/Divide, Add/Subtract).',
    miniExamples: [
      {
        label: 'Example A: Substitute $x = -3$ into $y = x^2 + 4x - 2$',
        steps: [
          '1. Wrap $-3$ in brackets: $y = (-3)^2 + 4(-3) - 2$',
          '2. Indices first: $(-3)^2 = 9$',
          '3. Multiply next: $4(-3) = -12$',
          '4. Add/subtract left to right: $9 - 12 - 2 = -5$',
        ],
      },
      {
        label: 'Example B: Substitute $x = -1$ into $y = -2x^2 - 5x$',
        steps: [
          '1. Wrap $-1$ in brackets: $y = -2(-1)^2 - 5(-1)$',
          '2. Square first: $(-1)^2 = +1$, so $-2(1) = -2$',
          '3. Negative $\\times$ Negative: $-5(-1) = +5$',
          '4. Combine: $-2 + 5 = 3$',
        ],
      },
    ],
  },
  {
    id: 'w3-coordinates',
    number: 3,
    title: 'Coordinates & Axis Intercepts',
    skillTag: 'Graphing Foundations',
    questionPrompt:
      'A point lies on the $y$-axis, 4 units below the origin. Which coordinate pair describes this point?',
    choices: ['(0, -4)', '(-4, 0)', '(4, 0)', '(0, 4)'],
    answerSpec: {
      type: 'choice',
      canonical: '(0, -4)',
      choiceValue: '(0, -4)',
    },
    trapAlert:
      'Every point on the $y$-axis has $x = 0$ (zero horizontal movement). Every point on the $x$-axis has $y = 0$.',
    refresherTitle: 'Refresher: Reading $(x, y)$ & Intercepts',
    refresherSummary:
      'Coordinates are always written alphabetical: $(x, y)$ = (across, up/down). Crossing the $y$-axis means $x = 0$; crossing the $x$-axis means $y = 0$.',
    miniExamples: [
      {
        label: 'Example A: Plotting $(3, -5)$',
        steps: [
          '1. Start at the origin $(0, 0)$.',
          '2. Move $3$ units right along the $x$-axis ($x = 3$).',
          '3. Move $5$ units down parallel to the $y$-axis ($y = -5$).',
        ],
      },
      {
        label: 'Example B: Why is a $y$-intercept found by setting $x = 0$?',
        steps: [
          '1. The $y$-axis is the vertical line where $x$ has not moved left or right ($x = 0$).',
          '2. So any point on the $y$-axis looks like $(0, c)$.',
        ],
      },
    ],
  },
  {
    id: 'w4-single-bracket',
    number: 4,
    title: 'Expanding Single Brackets',
    skillTag: 'Algebra Expansion',
    questionPrompt: 'Expand the brackets completely:',
    questionMath: '-3(2x - 4)',
    choices: ['-6x + 12', '-6x - 12', '-6x - 4', '6x - 12'],
    answerSpec: {
      type: 'choice',
      canonical: '-6x + 12',
      choiceValue: '-6x + 12',
    },
    trapAlert:
      'Distribute $-3$ to BOTH terms inside: $-3 \\times 2x = -6x$, AND $-3 \\times (-4) = +12$.',
    refresherTitle: 'Refresher: Distributive Law with Negatives',
    refresherSummary:
      'Multiply the outside term (with its sign!) by every single term inside the bracket one at a time.',
    miniExamples: [
      {
        label: 'Example A: Expand $-2(x - 5)$',
        steps: [
          '1. First arrow: $(-2) \\times x = -2x$',
          '2. Second arrow: $(-2) \\times (-5) = +10$',
          '3. Result: $-2x + 10$',
        ],
      },
      {
        label: 'Example B: Expand $2x(3x + 1)$',
        steps: [
          '1. First arrow: $2x \\times 3x = 6x^2$',
          '2. Second arrow: $2x \\times 1 = +2x$',
          '3. Result: $6x^2 + 2x$',
        ],
      },
    ],
  },
  {
    id: 'w5-double-bracket',
    number: 5,
    title: 'Expanding Double Brackets',
    skillTag: 'Algebra Expansion',
    questionPrompt: 'Expand and collect like terms:',
    questionMath: '(x - 3)(x + 5)',
    choices: ['x^2 + 2x - 15', 'x^2 - 15', 'x^2 - 2x - 15', 'x^2 + 8x - 15'],
    answerSpec: {
      type: 'choice',
      canonical: 'x^2 + 2x - 15',
      choiceValue: 'x^2 + 2x - 15',
    },
    trapAlert:
      'Do NOT just square the ends to get $x^2 - 15$! Every term in the first bracket multiplies every term in the second (FOIL / Area grid).',
    refresherTitle: 'Refresher: Expanding $(x + p)(x + q)$',
    refresherSummary:
      'Multiply First, Outside, Inside, Last (4 multiplications), then combine the two middle $x$-terms.',
    miniExamples: [
      {
        label: 'Example A: Expand $(x + 2)(x + 4)$',
        steps: [
          '1. $x \\times x = x^2$ (First)',
          '2. $x \\times 4 = +4x$ (Outside)',
          '3. $2 \\times x = +2x$ (Inside)',
          '4. $2 \\times 4 = +8$ (Last)',
          '5. Combine middle terms: $x^2 + (4x + 2x) + 8 = x^2 + 6x + 8$',
        ],
      },
      {
        label: 'Example B: Expand $(x - 4)^2$',
        steps: [
          '1. Rewrite as two brackets: $(x - 4)(x - 4)$ (never just $x^2 + 16$!).',
          '2. Multiply: $x^2 - 4x - 4x + 16$',
          '3. Combine: $x^2 - 8x + 16$',
        ],
      },
    ],
  },
  {
    id: 'w6-linear-eq',
    number: 6,
    title: 'Solving Linear Equations',
    skillTag: 'Equation Solving',
    questionPrompt: 'Solve for $x$ (this exact skill appears inside the Null Factor Law!):',
    questionMath: '2x + 7 = 1',
    answerSpec: {
      type: 'number',
      canonical: '-3',
      numberValue: -3,
    },
    placeholder: 'e.g. -3',
    trapAlert:
      'Undo operations in reverse order: first subtract $7$ from both sides ($2x = -6$), then divide both sides by $2$.',
    refresherTitle: 'Refresher: Two-Step Linear Equations',
    refresherSummary:
      'Whatever operation you do to one side of the $=$ sign, do the exact same operation to the other side to isolate $x$.',
    miniExamples: [
      {
        label: 'Example A: Solve $3x - 6 = 0$',
        steps: [
          '1. Add $6$ to both sides: $3x = 6$',
          '2. Divide both sides by $3$: $x = \\frac{6}{3} = 2$',
        ],
      },
      {
        label: 'Example B: Solve $2x + 5 = 0$',
        steps: [
          '1. Subtract $5$ from both sides: $2x = -5$',
          '2. Divide both sides by $2$: $x = -\\frac{5}{2}$ (keep as an exact fraction!).',
        ],
      },
    ],
  },
  {
    id: 'w7-factor-pairs',
    number: 7,
    title: 'Signed Factor Pairs',
    skillTag: 'Factorising Prep',
    questionPrompt:
      'Find two integers that multiply to $-12$ AND add to $-1$. Enter the two numbers separated by a comma:',
    answerSpec: {
      type: 'roots',
      canonical: '-4, 3',
      rootsValues: [-4, 3],
      diagnostics: { wrongSignRoots: [4, -3] },
    },
    placeholder: 'e.g. -4, 3',
    trapAlert:
      'Since the product ($-12$) is negative, one number must be positive and one negative. Since the sum ($-1$) is negative, the bigger magnitude gets the minus sign.',
    refresherTitle: 'Refresher: Finding Product-Sum Pairs',
    refresherSummary:
      'List factor pairs of the product ignoring signs first, then assign signs based on whether the product and sum are positive or negative.',
    miniExamples: [
      {
        label: 'Example A: Multiply to $+12$, add to $-7$',
        steps: [
          '1. Positive product + negative sum $\\implies$ BOTH numbers are negative.',
          '2. Factor pairs of $12$: $(1, 12), (2, 6), (3, 4)$.',
          '3. Check $(-3) + (-4) = -7$ and $(-3) \\times (-4) = +12$. Pair: $-3, -4$.',
        ],
      },
      {
        label: 'Example B: Multiply to $-10$, add to $+3$',
        steps: [
          '1. Negative product $\\implies$ one $+$, one $-$. Positive sum $\\implies$ larger magnitude is $+$.',
          '2. Try $+5$ and $-2$: $5 \\times (-2) = -10$, $5 + (-2) = +3$. Pair: $5, -2$.',
        ],
      },
    ],
  },
  {
    id: 'w8-surds-pm',
    number: 8,
    title: 'Square Roots, ± & Surds',
    skillTag: 'Exact VCE Values',
    questionPrompt: 'Solve $x^2 = 16$ for ALL real values of $x$:',
    questionMath: 'x^2 = 16',
    answerSpec: {
      type: 'roots',
      canonical: '-4, 4',
      rootsValues: [-4, 4],
      diagnostics: {
        incompleteSingleRootNotice:
          'You only wrote one solution! Both $4^2 = 16$ AND $(-4)^2 = 16$, so write both $-4, 4$ (or $\\pm 4$).',
      },
    },
    placeholder: 'e.g. -4, 4 or ±4',
    trapAlert:
      'Whenever YOU take a square root to solve $x^2 = k$, you must write $\\pm$ to catch both the positive and negative solution.',
    refresherTitle: 'Refresher: Taking $\\pm\\sqrt{\\;}$ & Simplifying Surds',
    refresherSummary:
      'Every positive number has two square roots ($\\pm$). For non-square numbers like $\\sqrt{12}$, pull out the largest square factor ($4 \\times 3 \\implies 2\\sqrt{3}$).',
    miniExamples: [
      {
        label: 'Example A: Solve $(x - 2)^2 = 9$',
        steps: [
          '1. Take square roots on both sides with $\\pm$: $x - 2 = \\pm 3$',
          '2. Case 1: $x - 2 = +3 \\implies x = 5$',
          '3. Case 2: $x - 2 = -3 \\implies x = -1$',
        ],
      },
      {
        label: 'Example B: Simplify $\\sqrt{20}$ in exact VCE form',
        steps: [
          '1. Split $20$ into (largest square factor) $\\times$ (leftover): $20 = 4 \\times 5$',
          '2. Split the root: $\\sqrt{4 \\times 5} = \\sqrt{4} \\times \\sqrt{5} = 2\\sqrt{5}$',
        ],
      },
    ],
  },
];
