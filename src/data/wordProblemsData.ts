import { WordProblemItem } from '../types/course';
import { MATH_COLORS } from '../math/format';

export const WORD_PROBLEMS: WordProblemItem[] = [
  {
    id: 'wp-paddock',
    title: 'Problem 1: Fencing a Riverbank Paddock',
    contextTag: 'Maximising Area',
    story:
      'A Victorian farmer has $60\\text{ m}$ of fencing to build a rectangular paddock along a straight riverbank (so only 3 sides need fencing: two side widths of $x\\text{ m}$ and one long side of $(60 - 2x)\\text{ m}$).',
    equationMath: 'A(x) = x(60 - 2x) = -2x^2 + 60x',
    variableMeaning: '$x$ = width in metres ($0 \\le x \\le 30$), $A(x)$ = enclosed area in $\\text{m}^2$.',
    graph: {
      a: -2,
      b: 60,
      c: 0,
      xMin: -2,
      xMax: 32,
      yMin: -40,
      yMax: 500,
      highlightVertex: true,
      highlightXIntercepts: true,
      caption: 'Area starts at 0, peaks at the turning point (15, 450), and returns to 0 at x = 30.',
    },
    parts: [
      {
        id: 'wp1-a',
        prompt: 'What width $x$ (in metres) produces the **maximum** possible paddock area?',
        answerSpec: { type: 'number', canonical: '15', numberValue: 15 },
        placeholder: 'e.g. 15',
        hint: 'Find the x-coordinate of the turning point using h = -b/(2a), or take the midpoint between x = 0 and x = 30.',
        steps: [
          {
            id: 'wp1-a-1',
            title: 'Locate turning point x-coordinate',
            math: 'h = -\\frac{60}{2(-2)} = \\frac{-60}{-4} = 15\\text{ m}',
            explanation: 'Since $a = -2 < 0$, the turning point gives the maximum area at $x = 15\\text{ m}$.',
          },
        ],
        finalAnswerMath: 'x = 15\\text{ m}',
      },
      {
        id: 'wp1-b',
        prompt: 'What is that maximum area (in $\\text{m}^2$)?',
        answerSpec: { type: 'number', canonical: '450', numberValue: 450 },
        placeholder: 'e.g. 450',
        hint: 'Substitute x = 15 back into A(x) = x(60 - 2x).',
        steps: [
          {
            id: 'wp1-b-1',
            title: 'Substitute x = 15 into A(x)',
            math: 'A(15) = 15(60 - 2(15)) = 15 \\times 30 = 450\\text{ m}^2',
            explanation: 'Width is $15\\text{ m}$ and length is $30\\text{ m}$, giving $450\\text{ m}^2$.',
          },
        ],
        finalAnswerMath: '450\\text{ m}^2',
      },
    ],
  },
  {
    id: 'wp-ball',
    title: 'Problem 2: Ball Thrown From a Lookout Tower',
    contextTag: 'Projectile Motion',
    story:
      'A ball is thrown upward from a $15\\text{ m}$ lookout tower. Its height $h$ (metres above the ground) after $t$ seconds is modelled by:',
    equationMath: 'h(t) = -5t^2 + 10t + 15',
    variableMeaning: '$t$ = time in seconds ($t \\ge 0$), $h(t)$ = height in metres.',
    graph: {
      a: -5,
      b: 10,
      c: 15,
      xMin: -1.5,
      xMax: 4,
      yMin: -4,
      yMax: 24,
      highlightVertex: true,
      highlightYIntercept: true,
      extraPoints: [{ x: 3, y: 0, label: 'Lands (3, 0)', color: MATH_COLORS.x }],
      caption: 'Ball starts at (0, 15), peaks at (1, 20), and hits the ground at t = 3 s.',
    },
    parts: [
      {
        id: 'wp2-a',
        prompt: 'What is the **maximum height** (in metres) reached by the ball?',
        answerSpec: { type: 'number', canonical: '20', numberValue: 20 },
        placeholder: 'e.g. 20',
        hint: 'First find peak time t = -b/(2a) = -10 / (2 × -5), then substitute t back into h(t).',
        steps: [
          {
            id: 'wp2-a-1',
            title: 'Find time at peak and substitute',
            math: 't = -\\frac{10}{2(-5)} = 1\\text{ s} \\implies h(1) = -5(1)^2 + 10(1) + 15 = 20\\text{ m}',
            explanation: 'After $1$ second, the ball reaches its maximum height of $20\\text{ m}$.',
          },
        ],
        finalAnswerMath: '20\\text{ m}',
      },
      {
        id: 'wp2-b',
        prompt: 'After how many seconds ($t > 0$) does the ball hit the ground ($h = 0$)?',
        answerSpec: { type: 'number', canonical: '3', numberValue: 3 },
        placeholder: 'e.g. 3',
        hint: 'Set -5t² + 10t + 15 = 0, factor out -5 first to get -5(t² - 2t - 3) = 0, then solve and keep t > 0.',
        steps: [
          {
            id: 'wp2-b-1',
            title: 'Set h(t) = 0, factorise, and reject t < 0',
            math: '-5(t^2 - 2t - 3) = 0 \\implies -5(t - 3)(t + 1) = 0 \\implies t = 3\\text{ s (reject } t = -1)',
            explanation: 'Time cannot be negative in context, so the ball hits the ground at $t = 3\\text{ s}$.',
          },
        ],
        finalAnswerMath: 't = 3\\text{ seconds}',
      },
    ],
  },
  {
    id: 'wp-bridge',
    title: 'Problem 3: Parabolic Bridge Arch Clearance',
    contextTag: 'Symmetric Arch Geometry',
    story:
      'A symmetrical parabolic bridge arch crosses a creek. Measuring $x$ metres horizontally from the centre of the bridge, the arch height $y$ (metres above the water) is:',
    equationMath: 'y = -0.25x^2 + 9',
    variableMeaning: '$x = 0$ is the middle of the bridge; $y = 0$ is the water level.',
    graph: {
      a: -0.25,
      b: 0,
      c: 9,
      xMin: -8,
      xMax: 8,
      yMin: -2,
      yMax: 11,
      highlightVertex: true,
      highlightXIntercepts: true,
      extraPoints: [{ x: 4, y: 5, label: '(4, 5)', color: '#D97706' }],
      caption: 'Arch peaks at 9 m in the centre and meets the water at (-6, 0) and (6, 0).',
    },
    parts: [
      {
        id: 'wp3-a',
        prompt: 'How high is the arch $4\\text{ m}$ to the right of the centre (when $x = 4$)?',
        answerSpec: { type: 'number', canonical: '5', numberValue: 5 },
        placeholder: 'e.g. 5',
        hint: 'Substitute x = 4 into y = -0.25x² + 9 (note 0.25 = 1/4).',
        steps: [
          {
            id: 'wp3-a-1',
            title: 'Substitute x = 4',
            math: 'y = -0.25(4)^2 + 9 = -0.25(16) + 9 = -4 + 9 = 5\\text{ m}',
            explanation: 'At $4\\text{ m}$ from the centre, clearance is $5\\text{ m}$.',
          },
        ],
        finalAnswerMath: '5\\text{ m}',
      },
      {
        id: 'wp3-b',
        prompt: 'What is the **total width (span)** of the bridge arch from left bank to right bank at water level ($y = 0$)?',
        answerSpec: { type: 'number', canonical: '12', numberValue: 12 },
        placeholder: 'e.g. 12',
        hint: 'Solve -0.25x² + 9 = 0 to get x = -6 and x = 6, then find the distance between them!',
        steps: [
          {
            id: 'wp3-b-1',
            title: 'Find x-intercepts and total distance',
            math: '0.25x^2 = 9 \\implies x^2 = 36 \\implies x = \\pm 6 \\implies \\text{Span} = 6 - (-6) = 12\\text{ m}',
            explanation: 'The arch reaches $6\\text{ m}$ left and $6\\text{ m}$ right, so total span is $12\\text{ m}$.',
          },
        ],
        finalAnswerMath: '12\\text{ m}',
      },
    ],
  },
  {
    id: 'wp-tickets',
    title: 'Problem 4: School Concert Ticket Pricing',
    contextTag: 'Revenue Modelling',
    story:
      'A Melbourne high school sells concert tickets at AUD 16 each and expects 200 attendees. They estimate that every AUD 2 price increase reduces attendance by 10 people. Let $x$ be the number of AUD 2 price increases, so ticket price is $(16 + 2x)$ and revenue is:',
    equationMath: 'R(x) = (16 + 2x)(200 - 10x) = -20x^2 + 240x + 3200',
    variableMeaning: '$x$ = number of AUD 2 increases; $R(x)$ = total revenue in dollars.',
    graph: {
      a: -20,
      b: 240,
      c: 3200,
      xMin: -10,
      xMax: 22,
      yMin: -400,
      yMax: 4300,
      highlightVertex: true,
      highlightXIntercepts: true,
      caption: 'Revenue peaks after x = 6 price rises, at AUD 3920.',
    },
    parts: [
      {
        id: 'wp4-a',
        prompt: 'How many AUD 2 increases ($x$) maximise the concert revenue?',
        answerSpec: { type: 'number', canonical: '6', numberValue: 6 },
        placeholder: 'e.g. 6',
        hint: 'Use h = -b/(2a) = -240/(2 × -20), OR take the midpoint of x = -8 and x = 20!',
        steps: [
          {
            id: 'wp4-a-1',
            title: 'Find turning point x-coordinate',
            math: 'x = -\\frac{240}{2(-20)} = 6 \\quad \\left(\\text{or } \\frac{-8 + 20}{2} = 6\\right)',
            explanation: 'Six AUD 2 increases (making each ticket AUD 28) maximises revenue.',
          },
        ],
        finalAnswerMath: 'x = 6\\text{ (Ticket price AUD }28\\text{)}',
      },
      {
        id: 'wp4-b',
        prompt: 'What is the maximum ticket revenue (in AUD)?',
        answerSpec: { type: 'number', canonical: '3920', numberValue: 3920 },
        placeholder: 'e.g. 3920',
        hint: 'Substitute x = 6 into R(x) = (16 + 2x)(200 - 10x).',
        steps: [
          {
            id: 'wp4-b-1',
            title: 'Compute R(6)',
            math: 'R(6) = (16 + 12)(200 - 60) = 28 \\times 140 = 3920',
            explanation: 'Selling 140 tickets at AUD 28 brings in AUD 3920.',
          },
        ],
        finalAnswerMath: '\\text{AUD } 3920',
      },
    ],
  },
];
