import React, { useId, useRef, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { GLOSSARY_TERMS, THREE_FORMS_COMPARISON } from '../../data/glossaryData';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { MathDisplay, MathInline, RichMathText } from './MathText';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ open, onClose }) => {
  const [tab, setTab] = useState<'formulas' | 'transformations' | 'glossary'>('formulas');
  const [search, setSearch] = useState('');
  const panelRef = useRef<HTMLElement>(null);
  const titleId = useId();

  useDialogA11y(open, onClose, panelRef);

  if (!open) return null;

  const filteredTerms = GLOSSARY_TERMS.filter(
    (t) =>
      t.term.toLowerCase().includes(search.toLowerCase()) ||
      t.meaning.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <aside
        ref={panelRef}
        tabIndex={-1}
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="drawer-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen size={18} color="var(--accent-primary)" />
            <h2 id={titleId} style={{ margin: 0, fontSize: '17px', fontWeight: 800 }}>
              Formula Sheet & VCE Glossary
            </h2>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '12px 20px 0' }}>
          <div className="subtab-bar" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`subtab-btn ${tab === 'formulas' ? 'active' : ''}`}
              onClick={() => setTab('formulas')}
            >
              Formulas & 3 Forms
            </button>
            <button
              type="button"
              className={`subtab-btn ${tab === 'transformations' ? 'active' : ''}`}
              onClick={() => setTab('transformations')}
            >
              VCE Transformations
            </button>
            <button
              type="button"
              className={`subtab-btn ${tab === 'glossary' ? 'active' : ''}`}
              onClick={() => setTab('glossary')}
            >
              Plain-English Glossary
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {tab === 'formulas' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>Three Forms of a Quadratic</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {THREE_FORMS_COMPARISON.map((item) => (
                    <div key={item.name} className="card-subtle">
                      <div style={{ fontWeight: 700, fontSize: '14px' }}>{item.name}</div>
                      <MathDisplay math={item.formula} />
                      <div style={{ fontSize: '13px', marginBottom: '4px' }}>
                        <strong>Instant clue:</strong> <RichMathText text={item.reveals} />
                      </div>
                      <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                        <RichMathText text={item.bestFor} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-subtle">
                <h4 style={{ margin: '0 0 6px', fontSize: '14px' }}>Key Solving Laws</h4>
                <p style={{ margin: '0 0 6px', fontSize: '13px' }}>
                  <strong>Null Factor Law:</strong> If <MathInline math="AB = 0" />, then{' '}
                  <MathInline math="A = 0" /> or <MathInline math="B = 0" />.
                </p>
                <p style={{ margin: '0 0 6px', fontSize: '13px' }}>
                  <strong>Axis of Symmetry / Turning Point x:</strong>{' '}
                  <MathInline math="h = -\frac{b}{2a}" /> (also halfway between{' '}
                  <MathInline math="x" />-intercepts).
                </p>
                <p style={{ margin: '0 0 6px', fontSize: '13px' }}>
                  <strong>Discriminant:</strong> <MathInline math="\Delta = b^2 - 4ac" />
                </p>
                <ul style={{ margin: '4px 0 8px', paddingLeft: '18px', fontSize: '13px' }}>
                  <li>
                    <MathInline math="\Delta > 0" />: 2 distinct real solutions (2 <MathInline math="x" />-intercepts)
                  </li>
                  <li>
                    <MathInline math="\Delta = 0" />: 1 repeated solution (turning point sits on <MathInline math="x" />-axis)
                  </li>
                  <li>
                    <MathInline math="\Delta < 0" />: 0 real solutions (parabola never touches <MathInline math="x" />-axis)
                  </li>
                </ul>
                <div>
                  <strong>Quadratic Formula:</strong>
                  <MathDisplay math="x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}" />
                </div>
              </div>

              <div className="card-subtle">
                <h4 style={{ margin: '0 0 6px', fontSize: '14px' }}>VCE 4-Step Sketching Checklist</h4>
                <ol style={{ margin: 0, paddingLeft: '18px', fontSize: '13px' }}>
                  <li>Orientation: check sign of <MathInline math="a" /> (concave up vs down).</li>
                  <li><MathInline math="y" />-intercept: substitute <MathInline math="x = 0" />.</li>
                  <li><MathInline math="x" />-intercepts: set <MathInline math="y = 0" /> and solve (or check <MathInline math="\Delta" />).</li>
                  <li>Turning point: complete the square or find <MathInline math="h = -\frac{b}{2a}" />, then substitute for <MathInline math="k" />.</li>
                </ol>
              </div>
            </div>
          )}

          {tab === 'transformations' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                Starting from the basic parabola <MathInline math="y = x^2" />, every parabola in turning point form{' '}
                <MathInline math="y = a(x - h)^2 + k" /> is built by these VCE transformations:
              </p>

              <div className="card-subtle">
                <strong>1. Reflection in the <MathInline math="x" />-axis (if <MathInline math="a < 0" />)</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px' }}>
                  A minus sign in front flips the parabola upside down (concave down).
                </p>
              </div>

              <div className="card-subtle">
                <strong>2. Dilation by factor <MathInline math="|a|" /> from the <MathInline math="x" />-axis</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px' }}>
                  Every <MathInline math="y" />-value is multiplied by <MathInline math="|a|" />. If{' '}
                  <MathInline math="|a| > 1" />, the parabola looks narrower/steeper; if{' '}
                  <MathInline math="0 < |a| < 1" />, it looks wider/flatter.
                </p>
              </div>

              <div className="card-subtle">
                <strong>3. Horizontal translation of <MathInline math="|h|" /> units</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px' }}>
                  <MathInline math="(x - 3)^2" /> shifts <strong>3 units right</strong> (so turning point moves to{' '}
                  <MathInline math="x = +3" />). <MathInline math="(x + 3)^2" /> shifts <strong>3 units left</strong> (turning point at <MathInline math="x = -3" />).
                </p>
              </div>

              <div className="card-subtle">
                <strong>4. Vertical translation of <MathInline math="|k|" /> units</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px' }}>
                  <MathInline math="+ k" /> shifts <strong>up</strong> when <MathInline math="k > 0" /> and <strong>down</strong> when <MathInline math="k < 0" />.
                </p>
              </div>
            </div>
          )}

          {tab === 'glossary' && (
            <div>
              <div
                style={{
                  position: 'relative',
                  marginBottom: '14px',
                }}
              >
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '11px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                  }}
                />
                <input
                  type="text"
                  className="math-input"
                  style={{ width: '100%', paddingLeft: '34px', fontFamily: 'var(--font-sans)' }}
                  placeholder="Search VCE terms (e.g. discriminant, monic, surd)..."
                  aria-label="Search VCE glossary terms"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {filteredTerms.map((item) => (
                  <div key={item.term} className="card-subtle">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                        marginBottom: '4px',
                      }}
                    >
                      <strong style={{ fontSize: '14px' }}>
                        <RichMathText text={item.term} />
                      </strong>
                      {item.vceNote && <span className="badge badge-blue">{item.vceNote}</span>}
                    </div>
                    <div style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                      <RichMathText text={item.meaning} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
