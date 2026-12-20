import React, { useRef } from 'react';
import { NO_SOLUTION_REGEX } from '../../math/answerParser';
import { MathInline } from './MathText';

interface MathInputBarProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  showNoSolutionChip?: boolean;
  submitLabel?: string;
  disabled?: boolean;
  inputMode?: 'number' | 'coordinate' | 'roots';
}

const SYMBOL_CHIPS = [
  { label: '±', insert: ' ± ', title: 'Insert plus/minus (±)' },
  { label: '√', insert: '√', title: 'Insert square root (√)' },
  { label: '²', insert: '^2', title: 'Insert squared (^2)' },
  { label: '/', insert: '/', title: 'Insert fraction slash (/)' },
  { label: ',', insert: ', ', title: 'Insert comma (,)' },
  { label: '(', insert: '(', title: 'Insert opening bracket' },
  { label: ')', insert: ')', title: 'Insert closing bracket' },
  { label: '-', insert: '-', title: 'Insert minus sign (-)' },
];

const CHIPS_BY_MODE: Record<'number' | 'coordinate' | 'roots', string[]> = {
  number: ['-', '/'],
  coordinate: ['(', ')', ',', '-', '/'],
  roots: ['±', '√', '²', '/', ',', '(', ')', '-'],
};

function toLiveKatexPreview(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (NO_SOLUTION_REGEX.test(s)) {
    return '\\text{No real solutions}';
  }
  let p = s
    .replace(/[−–]/g, '-')
    .replace(/[×·]/g, '\\times ')
    .replace(/[÷⁄]/g, '/')
    .replace(/\*\*/g, '^')
    .replace(/²/g, '^2')
    .replace(/\+\/-/g, '±')
    .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
    .replace(/sqrt\(([^)]+)\)/gi, '\\sqrt{$1}')
    .replace(/√(\d+(?:\.\d+)?)/g, '\\sqrt{$1}')
    .replace(/sqrt(\d+(?:\.\d+)?)/gi, '\\sqrt{$1}')
    .replace(/±/g, '\\pm ')
    .replace(/\^(-?\d+(?:\.\d+)?|\([^)]+\))/g, '^{$1}');

  // Format simple outer parenthesised fraction like (3 \pm \sqrt{7})/2
  p = p.replace(/\(([^()]+)\)\s*\/\s*(-?\d+(?:\.\d+)?)/g, '\\frac{$1}{$2}');
  // Format standalone numeric fractions like -3/2 (avoiding \frac already built)
  p = p.replace(/(?<!\\frac\{[^{}]*)(-?\d+)\s*\/\s*(\d+)/g, '\\frac{$1}{$2}');
  return p;
}

export const MathInputBar: React.FC<MathInputBarProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Type your answer...',
  showNoSolutionChip = false,
  submitLabel = 'Check Answer',
  disabled = false,
  inputMode = 'roots',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const allowedLabels = CHIPS_BY_MODE[inputMode];
  const visibleChips = SYMBOL_CHIPS.filter((c) => allowedLabels.includes(c.label));

  const insertText = (snippet: string) => {
    if (disabled) return;
    const el = inputRef.current;
    if (!el) {
      onChange(value + snippet);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + snippet + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const previewLatex = toLiveKatexPreview(value);

  return (
    <div className="math-input-wrap">
      <div className="math-input-row">
        <input
          ref={inputRef}
          type="text"
          className="math-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !disabled) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          aria-label="Mathematical answer input"
        />
        <button
          type="button"
          className="btn-primary"
          onClick={onSubmit}
          disabled={disabled}
        >
          {submitLabel}
        </button>
      </div>

      <div className="symbol-chips">
        {visibleChips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            className="symbol-chip"
            disabled={disabled}
            onClick={() => insertText(chip.insert)}
            title={chip.title}
          >
            {chip.label}
          </button>
        ))}
        {showNoSolutionChip && (
          <button
            type="button"
            className="symbol-chip"
            disabled={disabled}
            onClick={() => onChange('No real solutions')}
          >
            No real solutions
          </button>
        )}
      </div>

      {previewLatex && (
        <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>
          Preview: <MathInline math={previewLatex} />
        </div>
      )}
    </div>
  );
};
