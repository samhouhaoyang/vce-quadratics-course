export interface GlossaryTerm {
  term: string;
  vceNote?: string;
  meaning: string;
  example?: string;
}

export const THREE_FORMS_COMPARISON = [
  {
    name: 'Expanded Form',
    formula: 'y = ax^2 + bx + c',
    reveals: '$y$-intercept is immediately $(0, c)$',
    bestFor: 'Reading the $y$-intercept, finding $\\Delta = b^2 - 4ac$, or applying the Quadratic Formula.',
  },
  {
    name: 'Factorised Form',
    formula: 'y = a(x - m)(x - n)',
    reveals: '$x$-intercepts are immediately $(m, 0)$ and $(n, 0)$',
    bestFor: 'Solving $y = 0$ instantly via the Null Factor Law and finding the midpoint axis $x = \\frac{m+n}{2}$.',
  },
  {
    name: 'Turning Point Form',
    formula: 'y = a(x - h)^2 + k',
    reveals: 'Turning point is immediately $(h, k)$',
    bestFor: 'Sketching shifts from $y = x^2$, finding minimum/maximum values, and describing VCE transformations.',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Quadratic Function',
    meaning: 'A rule where the highest power of $x$ is $x^2$ (and $a \\neq 0$), written as $y = ax^2 + bx + c$. Its graph is always a parabola.',
  },
  {
    term: 'Parabola',
    meaning: 'The smooth, symmetric U-shaped (or upside-down $\\cap$-shaped) curve produced by plotting all $(x, y)$ pairs of a quadratic function.',
  },
  {
    term: 'Turning Point',
    vceNote: 'VCE Standard Term',
    meaning: 'The single highest (maximum) or lowest (minimum) point on a parabola, where the curve changes direction. Written as $(h, k)$.',
  },
  {
    term: 'Axis of Symmetry',
    meaning: 'The vertical mirror line passing straight through the turning point: $x = h$ (or $x = -\\frac{b}{2a}$).',
  },
  {
    term: 'Concave Up / Concave Down',
    meaning: 'Concave up ($a > 0$) opens upward like a cup ($\\cup$) with a minimum. Concave down ($a < 0$) opens downward like an arch ($\\cap$) with a maximum.',
  },
  {
    term: 'Intercept ($x$-intercept and $y$-intercept)',
    meaning: 'Where the graph meets (crosses or touches) an axis. For the $y$-intercept, set $x = 0$. For $x$-intercepts, set $y = 0$.',
  },
  {
    term: 'Coefficient & Constant Term',
    meaning: 'In $3x^2 - 5x + 7$, the numbers $3$ and $-5$ multiplying variables are coefficients; $+7$ with no $x$ is the constant term.',
  },
  {
    term: 'Monic vs Non-Monic Quadratic',
    meaning: 'Monic means the $x^2$ coefficient is $a = 1$ (e.g. $x^2 + 5x + 6$). Non-monic means $a \\neq 1$ (e.g. $2x^2 + 5x - 3$).',
  },
  {
    term: 'Factorise',
    vceNote: 'Australian Spelling',
    meaning: 'Rewrite a sum of terms as a product of brackets, such as turning $x^2 - 5x + 6$ into $(x - 2)(x - 3)$.',
  },
  {
    term: 'Null Factor Law (NFL)',
    vceNote: 'VCE Must-Know Name',
    meaning: 'If $A \\times B = 0$, then $A = 0$ or $B = 0$ (or both). Crucial: the right-hand side MUST be $0$ before you apply NFL.',
  },
  {
    term: 'Discriminant ($\\Delta$)',
    meaning: 'The value $\\Delta = b^2 - 4ac$ inside the square root of the Quadratic Formula. $\\Delta > 0$ gives 2 $x$-intercepts, $\\Delta = 0$ gives 1, $\\Delta < 0$ gives 0.',
  },
  {
    term: 'Surd & Exact Value',
    vceNote: 'VCE Exam 1 Default',
    meaning: 'A surd is a root (such as $\\sqrt{5}$ or $2\\sqrt{3}$) that cannot be simplified to a rational number (integer or fraction). VCE Exam 1 expects simplified exact values (e.g. $\\sqrt{12} = 2\\sqrt{3}$, $2 \\pm \\sqrt{5}$) rather than rounded decimals unless told otherwise.',
  },
  {
    term: 'Substitution',
    meaning: 'Replacing a variable letter (like $x$) with a specific number inside brackets, e.g. replacing $x$ with $(-3)$ in $x^2$ to get $(-3)^2 = 9$.',
  },
  {
    term: 'LHS and RHS',
    meaning: 'Left-Hand Side and Right-Hand Side of an equation. A point $(x, y)$ lies on the graph if substituting it makes $\\text{LHS} = \\text{RHS}$.',
  },
  {
    term: 'Dilation from the $x$-axis',
    vceNote: 'VCE Transformation Wording',
    meaning: 'Stretching or compressing the graph vertically by factor $|a|$. Larger $|a|$ makes the parabola narrower/steeper; $0 < |a| < 1$ makes it wider.',
  },
  {
    term: 'Reflection in the $x$-axis',
    vceNote: 'VCE Transformation Wording',
    meaning: 'Flipping the parabola upside down when $a < 0$. Every $y$-value changes sign.',
  },
  {
    term: 'Translation',
    vceNote: 'VCE Transformation Wording',
    meaning: 'Shifting the whole parabola horizontally ($h$ units right if $x - h$, left if $x + h$) or vertically ($k$ units up if $+k$, down if $-k$) without changing its shape.',
  },
  {
    term: 'Function Notation — f(x)',
    vceNote: 'VCE Standard Notation',
    meaning: 'A shorthand naming the rule $f$ and its input $x$. $f(3)$ means "substitute $x = 3$ into the rule" — it does NOT mean $f$ multiplied by $3$.',
  },
  {
    term: 'Domain and Range',
    vceNote: 'VCE Methods Essential',
    meaning: 'The **domain** is the set of all allowed input ($x$) values; the **range** is the set of resulting output ($y$) values. An unrestricted quadratic has domain $\\mathbb{R}$, and range $[k, \\infty)$ if $a > 0$ or $(-\\infty, k]$ if $a < 0$.',
  },
  {
    term: 'Root / Zero / Solution',
    meaning: 'Three names for the same idea when $y = 0$: the $x$-values that solve $ax^2 + bx + c = 0$, matching the $x$-coordinates of the parabola\'s $x$-intercepts.',
  },
  {
    term: 'Difference of Two Squares (DOTS)',
    meaning: 'The identity $a^2 - b^2 = (a - b)(a + b)$. Works with surds too: for example $x^2 - 5 = (x - \\sqrt{5})(x + \\sqrt{5})$.',
  },
  {
    term: 'Perfect Square Trinomial',
    meaning: 'A quadratic of the form $a^2 \\pm 2ab + b^2 = (a \\pm b)^2$, such as $x^2 - 6x + 9 = (x - 3)^2$. It always has $\\Delta = 0$ and touches the $x$-axis at one repeated root.',
  },
  {
    term: 'Quadratic Inequality',
    meaning: 'An inequality such as $x^2 - 2x - 8 < 0$ asking where the parabola sits below (or above) the $x$-axis. Always sketch the roots and concavity before reading the interval!',
  },
  {
    term: 'Tangent (Line–Parabola)',
    vceNote: 'VCE Discriminant Application',
    meaning: 'A straight line that touches a parabola at exactly **one** point without crossing through it. Equating the two rules produces a quadratic with $\\Delta = 0$.',
  },
];
