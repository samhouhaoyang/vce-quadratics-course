import React, { useRef } from 'react';
import { MathInline } from './MathText';

interface MathInputBarProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  showNoSolutionChip?: boolean;
  submitLabel?: string;
  disabled?: boolean;
}

const SYMBOL_CHIPS = [
  { label: '±', insert: ' ± ' },
  { label: '√', insert: '√' },
  { label: 'x²', insert: '^2' },
  { label: '/', insert: '/' },
  { label: ',', insert: ', ' },
  { label: '(', insert: '(' },
  { label: ')', insert: ')' },
  { label: '-', insert: '-' },
];

function toLiveKatexPreview(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^no(\s+real)?(\s+solutions?)?$/i.test(s)) {
    return '\\text{No real solutions}';
  }
  return s
    .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
    .replace(/√(\d+)/g, '\\sqrt{$1}')
    .replace(/sqrt\(([^)]+)\)/gi, '\\sqrt{$1}')
    .replace(/sqrt(\d+)/gi, '\\sqrt{$1}')
    .replace(/±/g, '\\pm ');
}

export const MathInputBar: React.FC<MathInputBarProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Type your answer...',
  showNoSolutionChip = false,
  submitLabel = 'Check Answer',
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const insertText = (snippet: string) => {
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
        {SYMBOL_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            className="symbol-chip"
            onClick={() => insertText(chip.insert)}
            title={`Insert ${chip.label}`}
          >
            {chip.label}
          </button>
        ))}
        {showNoSolutionChip && (
          <button
            type="button"
            className="symbol-chip"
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
