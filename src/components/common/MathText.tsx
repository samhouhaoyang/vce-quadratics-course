import React from 'react';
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
  const html = renderKatexHtml(math, false);
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

export const MathDisplay: React.FC<{ math: string; className?: string }> = ({
  math,
  className = '',
}) => {
  const html = renderKatexHtml(math, true);
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

/**
 * Renders plain prose mixed with $$...$$ display math and $...$ inline math.
 * Supports \$ for literal dollar signs.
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
        return <React.Fragment key={idx}>{part.replaceAll(ESC, '$')}</React.Fragment>;
      })}
    </span>
  );
};
