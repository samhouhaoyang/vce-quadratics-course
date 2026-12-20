import { AnswerCheckResult, AnswerSpec } from '../types/course';

export const NO_SOLUTION_REGEX =
  /^(no|none|no\s*(real\s*)?(solutions?|roots?|x-?intercepts?)|dne|empty|na|n\/a|∅|Ø)$/i;

/**
 * Normalises student input: strips optional variable prefixes, unifies unicode signs.
 * Does NOT rewrite `+-` to `±` globally so arithmetic like `2+-3` remains `-1`.
 */
function normalizeBase(raw: string): string {
  return raw
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/[÷⁄]/g, '/')
    .replace(/\*\*/g, '^')
    .replace(/√/g, 'sqrt')
    .replace(/²/g, '^2')
    .replace(/½/g, '(1/2)')
    .replace(/¼/g, '(1/4)')
    .replace(/¾/g, '(3/4)')
    .replace(/^(x|y|t|h|a|r|delta|Δ)\s*=\s*/i, '')
    .trim();
}

function stripNumericDecorators(raw: string): string {
  return raw
    .trim()
    .replace(/^(?:AUD|\$)\s*/i, '')
    .replace(/\s*(?:m\^2|m²|m|seconds?|sec|s)$/i, '')
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .trim();
}

interface Token {
  type: 'num' | 'op' | 'lparen' | 'rparen' | 'sqrt';
  value: string;
}

function tokenize(expr: string): Token[] | null {
  const s = expr.replace(/\s+/g, '');
  if (!s) return null;
  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/[0-9.]/.test(ch)) {
      let j = i;
      let dots = 0;
      while (j < s.length && /[0-9.]/.test(s[j])) {
        if (s[j] === '.') dots++;
        j++;
      }
      if (dots > 1) return null;
      const numStr = s.slice(i, j);
      if (numStr === '.') return null;
      tokens.push({ type: 'num', value: numStr });
      i = j;
      continue;
    }

    if (s.slice(i).toLowerCase().startsWith('sqrt')) {
      tokens.push({ type: 'sqrt', value: 'sqrt' });
      i += 4;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i++;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    // Unknown character
    return null;
  }

  // Insert implicit multiplication: num sqrt, num (, ) (, ) num, ) sqrt
  const out: Token[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    if (out.length > 0) {
      const prev = out[out.length - 1];
      const prevEndsAtom = prev.type === 'num' || prev.type === 'rparen';
      const curStartsAtom = cur.type === 'lparen' || cur.type === 'sqrt' || cur.type === 'num';
      if (prevEndsAtom && curStartsAtom) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

/**
 * Deterministic recursive-descent parser for arithmetic + fractions + sqrt expressions (NO eval).
 */
export function parseNumberExpr(raw: string): number | null {
  let cleaned = stripNumericDecorators(normalizeBase(raw));
  if (!cleaned) return null;

  // Handle mixed fractions like "1 1/2" or "-2 3/4" BEFORE stripping whitespace
  const mixedMatch = cleaned.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedMatch) {
    const [, sign, whole, num, den] = mixedMatch;
    if (Number(den) === 0) return null;
    cleaned = `${sign}(${whole} + ${num}/${den})`;
  } else if (/\d\s+\d/.test(cleaned)) {
    // Reject separated numbers like "2 3" instead of merging to "23"
    return null;
  }

  const compact = cleaned.replace(/\s+/g, '');
  if (/\d\.(?!\d)/.test(compact)) return null;
  if (/\+\+|\/\+|\*\+/.test(compact)) return null;

  const tokens = tokenize(cleaned);
  if (!tokens || tokens.length === 0) return null;

  let pos = 0;

  function peek(): Token | undefined {
    return tokens?.[pos];
  }

  function consume(): Token {
    const t = tokens![pos];
    pos++;
    return t;
  }

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (peek()?.type === 'op' && (peek()?.value === '+' || peek()?.value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parseUnary();
    if (left === null) return null;
    while (peek()?.type === 'op' && (peek()?.value === '*' || peek()?.value === '/')) {
      const op = consume().value;
      const right = parseUnary();
      if (right === null) return null;
      if (op === '/') {
        if (Math.abs(right) < 1e-12) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseUnary(): number | null {
    const t = peek();
    if (!t) return null;
    if (t.type === 'op' && (t.value === '+' || t.value === '-')) {
      consume();
      const inner = parseUnary();
      if (inner === null) return null;
      return t.value === '-' ? -inner : inner;
    }
    return parsePower();
  }

  function parsePower(): number | null {
    const base = parsePrimary();
    if (base === null) return null;
    if (peek()?.type === 'op' && peek()?.value === '^') {
      consume();
      const exp = parseUnary();
      if (exp === null) return null;
      const res = Math.pow(base, exp);
      return Number.isFinite(res) ? res : null;
    }
    return base;
  }

  function parsePrimary(): number | null {
    const t = peek();
    if (!t) return null;
    if (t.type === 'sqrt') {
      consume();
      let inner: number | null = null;
      if (peek()?.type === 'lparen') {
        consume();
        inner = parseExpression();
        if (inner === null || peek()?.type !== 'rparen') return null;
        consume();
      } else {
        inner = parsePrimary();
      }
      if (inner === null || inner < -1e-12) return null;
      return Math.sqrt(Math.max(0, inner));
    }
    if (t.type === 'num') {
      consume();
      const val = Number(t.value);
      return Number.isFinite(val) ? val : null;
    }
    if (t.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (val === null || peek()?.type !== 'rparen') return null;
      consume();
      return val;
    }
    return null;
  }

  const result = parseExpression();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) {
    return null;
  }
  return result;
}

function expandPlusMinus(str: string): string[] {
  const norm = normalizeBase(str).replace(/\+\/-/g, '±');
  if (!norm.includes('±')) {
    return [norm];
  }
  const idx = norm.indexOf('±');
  const before = norm.slice(0, idx);
  const after = norm.slice(idx + 1);
  // Handle both "2 ± sqrt5" and "±sqrt5" and "(3 ± sqrt7)/2"
  return [`${before}+${after}`, `${before}-${after}`];
}

function hasWrappingPair(s: string, open: string, close: string): boolean {
  if (!s.startsWith(open) || !s.endsWith(close)) return false;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === open) depth++;
    else if (s[i] === close) depth--;
    if (depth === 0 && i < s.length - 1) {
      return false;
    }
  }
  return depth === 0;
}

export function parseRootList(
  raw: string
): { isNoSolution: boolean; values: number[] | null; wrappedInParens?: boolean } {
  let base = normalizeBase(raw);
  if (!base) {
    return { isNoSolution: false, values: null };
  }
  if (NO_SOLUTION_REGEX.test(base)) {
    return { isNoSolution: true, values: [] };
  }

  let wrappedInParens = false;
  if (hasWrappingPair(base, '{', '}')) {
    base = base.slice(1, -1).trim();
  } else if (hasWrappingPair(base, '(', ')') && base.includes(',')) {
    base = base.slice(1, -1).trim();
    wrappedInParens = true;
  }

  if (!base) {
    return { isNoSolution: false, values: null };
  }

  const rawParts = base
    .replace(/\b(or|and)\b/gi, ',')
    .replace(/;\s*/g, ',')
    .split(',')
    .map((p) => p.replace(/^(x|t)\s*=\s*/i, '').trim());

  // Reject empty segments such as "2, ," or ", 2" or "2 or "
  if (rawParts.length === 0 || rawParts.some((p) => p.length === 0)) {
    return { isNoSolution: false, values: null };
  }

  const nums: number[] = [];
  for (const part of rawParts) {
    // Reject missing-comma negative root pairs like "3 -2" (digit, space, unary -digit)
    if (!part.includes('±') && !part.includes('(') && /^[+-]?\d+(?:\.\d+)?\s+-\d/.test(part)) {
      return { isNoSolution: false, values: null };
    }
    const expanded = expandPlusMinus(part);
    for (const candidate of expanded) {
      const val = parseNumberExpr(candidate);
      if (val === null) {
        return { isNoSolution: false, values: null };
      }
      nums.push(val);
    }
  }

  // Deduplicate within tolerance
  const unique: number[] = [];
  for (const v of nums.sort((a, b) => a - b)) {
    if (unique.length === 0 || Math.abs(v - unique[unique.length - 1]) > 1e-6) {
      unique.push(v);
    }
  }
  return { isNoSolution: false, values: unique, wrappedInParens };
}

export function parseCoordinate(raw: string): [number, number] | null {
  let s = normalizeBase(raw);
  if (s.startsWith('(') && s.endsWith(')')) {
    s = s.slice(1, -1).trim();
  }
  const parts = s.split(',').map((p) => p.trim());
  if (parts.length !== 2) return null;
  const x = parseNumberExpr(parts[0]);
  const y = parseNumberExpr(parts[1]);
  if (x === null || y === null) return null;
  return [x, y];
}

function approxEqual(a: number, b: number, tol = 1e-4): boolean {
  return Math.abs(a - b) <= tol;
}

function setsMatch(actual: number[], expected: number[]): boolean {
  if (actual.length !== expected.length) return false;
  const aSorted = [...actual].sort((u, v) => u - v);
  const eSorted = [...expected].sort((u, v) => u - v);
  return aSorted.every((val, idx) => approxEqual(val, eSorted[idx]));
}

export function checkAnswer(rawInput: string, spec: AnswerSpec): AnswerCheckResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      isCorrect: false,
      feedback: 'Type an answer first before checking.',
      tone: 'warning',
    };
  }

  if (spec.type === 'choice') {
    const match = trimmed.toLowerCase() === (spec.choiceValue ?? '').toLowerCase();
    return match
      ? { isCorrect: true, feedback: 'Spot on! Correct choice.', tone: 'success' }
      : {
          isCorrect: false,
          feedback: 'Not quite — check the sign or definition and try again.',
          tone: 'error',
        };
  }

  if (spec.type === 'yesno') {
    const lower = trimmed.toLowerCase();
    let parsed: boolean | null = null;
    if (/^(y|yes|true|on|lies on|on the curve)$/.test(lower)) parsed = true;
    if (/^(n|no|false|off|not on|not on the curve)$/.test(lower)) parsed = false;
    if (parsed === null) {
      return {
        isCorrect: false,
        feedback: 'Please enter Yes or No.',
        tone: 'warning',
      };
    }
    if (parsed === spec.yesNoValue) {
      return {
        isCorrect: true,
        feedback: spec.yesNoValue
          ? 'Correct! LHS equals RHS, so the point lies on the parabola.'
          : 'Correct! LHS does not equal RHS, so the point is not on the parabola.',
        tone: 'success',
      };
    }
    return {
      isCorrect: false,
      feedback:
        'Check LHS vs RHS carefully — substitute the x-value into the right-hand side and watch negative signs inside brackets.',
      tone: 'error',
    };
  }

  if (spec.type === 'number') {
    const val = parseNumberExpr(trimmed);
    if (val === null) {
      return {
        isCorrect: false,
        feedback: 'Could not read that number. Try an integer, decimal, or fraction like -3/2.',
        tone: 'warning',
        errorTag: 'format_parse',
      };
    }
    const target = spec.numberValue ?? 0;
    if (approxEqual(val, target, 1e-3)) {
      if (
        spec.preferExactNotice &&
        trimmed.includes('.') &&
        !Number.isInteger(target)
      ) {
        return {
          isCorrect: true,
          feedback: `Correct numerically! VCE tip: ${spec.preferExactNotice}`,
          tone: 'success',
        };
      }
      return { isCorrect: true, feedback: 'Correct! Nice work.', tone: 'success' };
    }

    if (
      spec.diagnostics?.negativeSquaringMistake !== undefined &&
      approxEqual(val, spec.diagnostics.negativeSquaringMistake)
    ) {
      return {
        isCorrect: false,
        feedback:
          'Watch the negative-squaring trap! When substituting a negative number into x², wrap it in brackets: (-x)² is positive.',
        tone: 'warning',
        errorTag: 'negative_squaring',
      };
    }

    if (
      spec.diagnostics?.wrongDiscriminantSignValue !== undefined &&
      approxEqual(val, spec.diagnostics.wrongDiscriminantSignValue)
    ) {
      return {
        isCorrect: false,
        feedback:
          'Check your discriminant formula! It is Δ = b² - 4ac (subtract 4ac, not add) — and watch negative signs on a or c.',
        tone: 'warning',
        errorTag: 'discriminant_sign',
      };
    }

    return {
      isCorrect: false,
      feedback: 'Close — check each sign and bracket carefully, or open the hint/refresher below.',
      tone: 'error',
      errorTag: 'other',
    };
  }

  if (spec.type === 'coordinate') {
    const coord = parseCoordinate(trimmed);
    if (!coord) {
      return {
        isCorrect: false,
        feedback: 'Enter a coordinate pair like (3, -4) or 3, -4.',
        tone: 'warning',
        errorTag: 'format_parse',
      };
    }
    const target = spec.coordinateValue ?? [0, 0];
    if (approxEqual(coord[0], target[0]) && approxEqual(coord[1], target[1])) {
      return {
        isCorrect: true,
        feedback: 'Correct coordinate! Both x and y match.',
        tone: 'success',
      };
    }

    if (
      spec.diagnostics?.flippedVertexX &&
      approxEqual(coord[0], spec.diagnostics.flippedVertexX[0]) &&
      approxEqual(coord[1], spec.diagnostics.flippedVertexX[1])
    ) {
      return {
        isCorrect: false,
        feedback:
          'Almost! You flipped the x-coordinate sign. In y = a(x - h)² + k, find h by setting the bracket (x - h) = 0.',
        tone: 'warning',
        errorTag: 'flipped_vertex_x',
      };
    }

    if (
      spec.diagnostics?.swappedVertexCoords &&
      approxEqual(coord[0], spec.diagnostics.swappedVertexCoords[0]) &&
      approxEqual(coord[1], spec.diagnostics.swappedVertexCoords[1])
    ) {
      return {
        isCorrect: false,
        feedback:
          'Close — check the order (x, y)! The bracket gives the x-coordinate h, and the outside constant gives the y-coordinate k.',
        tone: 'warning',
        errorTag: 'swapped_coords',
      };
    }

    return {
      isCorrect: false,
      feedback: 'Not quite right. Double-check the signs of h and k.',
      tone: 'error',
      errorTag: 'other',
    };
  }

  // spec.type === 'roots'
  const parsed = parseRootList(trimmed);
  if (parsed.values === null) {
    return {
      isCorrect: false,
      feedback:
        'Could not parse your roots. Examples: "3, -2", "2 ± √5", or "No real solutions".',
      tone: 'warning',
      errorTag: 'format_parse',
    };
  }

  if (spec.noRealSolutions) {
    if (parsed.isNoSolution) {
      return {
        isCorrect: true,
        feedback: 'Correct! Since the discriminant Δ < 0, there are no real solutions.',
        tone: 'success',
      };
    }
    return {
      isCorrect: false,
      feedback:
        'Look closely at the discriminant (b² - 4ac) or what is inside the square root — is it negative?',
      tone: 'error',
      errorTag: 'no_real_confusion',
    };
  }

  const expectedRoots = spec.rootsValues ?? [];
  if (parsed.isNoSolution && expectedRoots.length > 0) {
    return {
      isCorrect: false,
      feedback: 'There actually are real solutions here — recheck b² - 4ac carefully.',
      tone: 'error',
      errorTag: 'no_real_confusion',
    };
  }

  if (setsMatch(parsed.values, expectedRoots)) {
    const tips: string[] = [];
    if (parsed.wrappedInParens) {
      tips.push('Tip: list roots without brackets (e.g. -3, 3), since brackets usually mean an (x, y) point.');
    }
    if (spec.preferExactNotice && trimmed.includes('.')) {
      tips.push(`VCE tip: ${spec.preferExactNotice}`);
    }
    const baseMsg =
      expectedRoots.length === 1
        ? 'Correct! One repeated solution.'
        : 'Correct! Both solutions match.';
    return {
      isCorrect: true,
      feedback: tips.length > 0 ? `${baseMsg} ${tips.join(' ')}` : baseMsg,
      tone: 'success',
    };
  }

  if (
    spec.diagnostics?.wrongSignRoots &&
    setsMatch(parsed.values, spec.diagnostics.wrongSignRoots)
  ) {
    return {
      isCorrect: false,
      feedback:
        'Almost! You flipped the signs — remember Null Factor Law sets each bracket equal to 0 (e.g. x - 3 = 0 gives x = +3).',
      tone: 'warning',
      errorTag: 'wrong_sign_roots',
    };
  }

  if (
    expectedRoots.length === 2 &&
    parsed.values.length === 1 &&
    (approxEqual(parsed.values[0], expectedRoots[0]) ||
      approxEqual(parsed.values[0], expectedRoots[1]))
  ) {
    return {
      isCorrect: false,
      feedback:
        spec.diagnostics?.incompleteSingleRootNotice ??
        'You found one solution, which is half right! Did you forget ± (or the second factor/root)?',
      tone: 'warning',
      errorTag: 'missing_second_root',
    };
  }

  return {
    isCorrect: false,
    feedback: 'Not quite. Check your factoring, signs, or ± simplification and try again.',
    tone: 'error',
    errorTag: 'other',
  };
}
