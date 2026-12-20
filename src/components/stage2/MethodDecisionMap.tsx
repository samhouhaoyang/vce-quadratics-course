import React, { useState } from 'react';
import { GitBranch } from 'lucide-react';
import { RichMathText } from '../common/MathText';

interface DecisionNode {
  id: string;
  label: string;
  question: string;
  bestMethod: string;
  example: string;
  why: string;
}

const CASES: DecisionNode[] = [
  {
    id: 'no-x',
    label: 'Missing x term (e.g. x² - 9 = 0 or 2(x - 1)² = 8)',
    question: 'Only one squared term and numbers — no middle bx term.',
    bestMethod: 'Isolate the square and take ±√  (or Difference of Two Squares)',
    example: '$x^2 - 16 = 0 \\implies x = \\pm 4$; or $(x - 3)^2 = 7 \\implies x = 3 \\pm \\sqrt{7}$',
    why: 'Fastest possible path — 2 lines and no Quadratic Formula needed!',
  },
  {
    id: 'no-c',
    label: 'Missing constant c (e.g. 3x² - 12x = 0)',
    question: 'Both terms contain x (c = 0).',
    bestMethod: 'Take out x (and common number) as a Common Factor + Null Factor Law',
    example: '$3x^2 - 12x = 0 \\implies 3x(x - 4) = 0 \\implies x = 0, 4$',
    why: 'Instant — just remember NEVER to divide away x.',
  },
  {
    id: 'clean-factors',
    label: 'Clean integer factor pair jumps out (e.g. x² - 5x + 6 = 0)',
    question: 'Can you spot two numbers multiplying to ac and adding to b within 10 seconds?',
    bestMethod: 'Factorise + Null Factor Law',
    example: '$x^2 - 5x + 6 = 0 \\implies (x - 2)(x - 3) = 0 \\implies x = 2, 3$',
    why: 'Cleanest VCE Exam 1 technique with very low arithmetic error risk.',
  },
  {
    id: 'need-tp',
    label: 'Question asks for Turning Point or Maximum/Minimum',
    question: 'Need coordinates (h, k) or turning point form a(x - h)² + k.',
    bestMethod: 'Complete the Square (or h = -b/(2a) then substitute)',
    example: '$y = x^2 - 6x + 5 = (x - 3)^2 - 4 \\implies \\text{TP } (3, -4)$',
    why: 'Directly exposes the turning point and transformations.',
  },
  {
    id: 'ugly-or-count',
    label: 'Factors do not work, messy decimals, or "how many solutions?"',
    question: 'Factor pairs fail or question mentions "exact surd values" / "no real solutions".',
    bestMethod: 'Discriminant Δ = b² - 4ac + Quadratic Formula',
    example: '$2x^2 - 4x - 3 = 0 \\implies \\Delta = 40 \\implies x = \\frac{2 \\pm \\sqrt{10}}{2}$',
    why: 'Works on EVERY quadratic 100% of the time and tells you instantly if Δ < 0.',
  },
];

export const MethodDecisionMap: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('clean-factors');
  const active = CASES.find((c) => c.id === selectedId) ?? CASES[0];

  return (
    <div className="card" style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
        <GitBranch size={18} color="var(--accent-primary)" />
        <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800 }}>
          Which Method Should I Choose? (Interactive Decision Map)
        </h3>
      </div>
      <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--ink-secondary)' }}>
        Click the clue you notice in a problem to see the quickest, safest VCE strategy:
      </p>

      <div
        className="feedback-box warning"
        style={{ marginBottom: '14px', fontSize: '13.5px' }}
      >
        <strong>Step 0 (Always Check First):</strong> Rearrange the equation so{' '}
        <strong>RHS = 0</strong> before factorising or applying the Quadratic Formula — the{' '}
        <em>only</em> shortcut exception is isolating a single square like{' '}
        <RichMathText text="$(x - 3)^2 = 7$" />.
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
        {CASES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`choice-btn ${c.id === selectedId ? 'selected' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => setSelectedId(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="drawer-box why" style={{ marginTop: 0 }}>
        <div style={{ fontSize: '12.5px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
          Recommended Strategy
        </div>
        <div style={{ fontSize: '15.5px', fontWeight: 800, marginBottom: '6px' }}>
          {active.bestMethod}
        </div>
        <div style={{ fontSize: '13.5px', marginBottom: '6px' }}>
          <strong>Why?</strong> {active.why}
        </div>
        <div style={{ fontSize: '13.5px' }}>
          <strong>Quick example:</strong>{' '}
          <RichMathText text={active.example} />
        </div>
      </div>
    </div>
  );
};
