import React, { useMemo } from 'react';
import katex from 'katex';

function renderKatexHtml(latex: string, displayMode: boolean): string {
  return katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    strict: false,
    trust: false,
  });
}

export const MathInline: React.FC<{ math: string; className?: string }> = ({
  math,
  className = '',
}) => {
  const html = useMemo(() => renderKatexHtml(math, false), [math]);
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

export const MathDisplay: React.FC<{ math: string; className?: string }> = ({
  math,
  className = '',
}) => {
  const html = useMemo(() => renderKatexHtml(math, true), [math]);
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

function renderInlineMarkdown(text: string, keyPrefix: number): React.ReactNode[] {
  const segments = text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g);
  return segments.map((seg, i) => {
    const key = `${keyPrefix}-${i}`;
    if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
      return <strong key={key}>{seg.slice(2, -2)}</strong>;
    }
    if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
      return (
        <code key={key} className="inline-code">
          {seg.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={key}>{seg}</React.Fragment>;
  });
}

/**
 * Renders plain prose mixed with $$...$$ display math, $...$ inline math,
 * **bold**, and `code`. Supports \$ for literal dollar signs.
 */
export const RichMathText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  // Replace escaped \$ temporarily
  const ESC = '__DOLLAR_ESC__';
  const safe = text.replace(/\\\$/g, ESC);
  const parts = safe.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
          const expr = part.slice(2, -2).replaceAll(ESC, '$');
          return <MathDisplay key={idx} math={expr} />;
        }
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          const expr = part.slice(1, -1).replaceAll(ESC, '$');
          return <MathInline key={idx} math={expr} />;
        }
        return (
          <React.Fragment key={idx}>
            {renderInlineMarkdown(part.replaceAll(ESC, '$'), idx)}
          </React.Fragment>
        );
      })}
    </span>
  );
};
