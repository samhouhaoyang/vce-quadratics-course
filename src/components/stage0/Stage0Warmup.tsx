import React, { useState } from 'react';
import { ArrowRight, BookOpenCheck, CheckCircle2, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { WARMUP_CHECKS } from '../../data/warmupData';
import { checkAnswer } from '../../math/answerParser';
import { AnswerCheckResult } from '../../types/course';
import { MathInputBar } from '../common/MathInputBar';
import { MathDisplay, MathInline, RichMathText } from '../common/MathText';

interface Stage0WarmupProps {
  completedMap: Record<string, boolean>;
  onMarkDone: (id: string) => void;
  onRecordAttempt?: (id: string, isCorrect: boolean, refresherOpened?: boolean) => void;
  onGoToStage1: () => void;
}

export const Stage0Warmup: React.FC<Stage0WarmupProps> = ({
  completedMap,
  onMarkDone,
  onRecordAttempt,
  onGoToStage1,
}) => {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, AnswerCheckResult>>({});
  const [openRefresher, setOpenRefresher] = useState<Record<string, boolean>>({});

  const completedCount = WARMUP_CHECKS.filter((w) => completedMap[w.id]).length;
  const pct = Math.round((completedCount / WARMUP_CHECKS.length) * 100);

  const handleCheck = (id: string, customInput?: string) => {
    const item = WARMUP_CHECKS.find((w) => w.id === id);
    if (!item) return;
    const val = customInput ?? inputs[id] ?? '';
    const res = checkAnswer(val, item.answerSpec);
    setResults((prev) => ({ ...prev, [id]: res }));
    onRecordAttempt?.(id, res.isCorrect, false);
    if (res.isCorrect) {
      onMarkDone(id);
    } else {
      // Automatically open the zero-jump refresher when a student slips
      setOpenRefresher((prev) => ({ ...prev, [id]: true }));
    }
  };

  return (
    <div>
      <section className="hero-banner">
        <span className="hero-eyebrow">Stage 0 • Foundations Safety Net</span>
        <h1 className="hero-title">Check Your Algebra Toolkit Before Quadratics</h1>
        <p className="hero-desc">
          Most struggles with quadratics do not come from quadratics themselves — they come from
          tiny negative-sign, fraction, or bracket slips. Try these{' '}
          <strong>{WARMUP_CHECKS.length} quick checks</strong>. If any feel rusty, an instant
          zero-jump refresher opens right underneath with worked examples.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
          {WARMUP_CHECKS.map((w) => {
            const done = !!completedMap[w.id];
            return (
              <button
                key={w.id}
                type="button"
                className="symbol-chip"
                style={{
                  background: done ? 'var(--success-bg)' : '#fff',
                  color: done ? 'var(--success-ink)' : 'var(--ink-primary)',
                  borderColor: done ? 'var(--success-border)' : 'var(--border-subtle)',
                  fontSize: '12px',
                }}
                onClick={() => {
                  document
                    .getElementById(`warmup-check-${w.number}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {done ? `✓ ${w.number}` : w.number}
              </button>
            );
          })}
        </div>

        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: '220px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                fontWeight: 700,
                marginBottom: '6px',
              }}
            >
              <span>Warm-Up Readiness</span>
              <span>
                {completedCount} / {WARMUP_CHECKS.length} cleared ({pct}%)
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <button
            type="button"
            className={completedCount >= 4 ? 'btn-primary' : 'btn-secondary'}
            onClick={onGoToStage1}
          >
            Continue to Stage 1: Build Intuition
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {WARMUP_CHECKS.map((item) => {
          const isDone = !!completedMap[item.id];
          const res = results[item.id];
          const isRefresherOpen = !!openRefresher[item.id];

          return (
            <article
              id={`warmup-check-${item.number}`}
              key={item.id}
              className="card"
              style={{
                borderColor: isDone ? 'var(--success-border)' : 'var(--border-subtle)',
                scrollMarginTop: '108px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '10px',
                  flexWrap: 'wrap',
                  marginBottom: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span className="badge badge-blue">Check {item.number}</span>
                  <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 700 }}>{item.title}</h3>
                  <span className="badge" style={{ background: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
                    {item.skillTag}
                  </span>
                </div>
                {isDone && (
                  <span className="badge badge-green">
                    <CheckCircle2 size={14} /> Passed
                  </span>
                )}
              </div>

              <div className="card-subtle" style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 500 }}>
                  <RichMathText text={item.questionPrompt} />
                </div>
                {item.questionMath && <MathDisplay math={item.questionMath} />}
              </div>

              {item.choices ? (
                <div className="choice-grid" style={{ marginBottom: '10px' }}>
                  {item.choices.map((ch) => {
                    const selected = inputs[item.id] === ch;
                    return (
                      <button
                        key={ch}
                        type="button"
                        className={`choice-btn ${selected ? 'selected' : ''}`}
                        onClick={() => {
                          setInputs((prev) => ({ ...prev, [item.id]: ch }));
                          handleCheck(item.id, ch);
                        }}
                      >
                        <MathInline math={ch} />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <MathInputBar
                  value={inputs[item.id] ?? ''}
                  onChange={(val) => setInputs((prev) => ({ ...prev, [item.id]: val }))}
                  onSubmit={() => handleCheck(item.id)}
                  placeholder={item.placeholder}
                  inputMode={item.answerSpec.type === 'roots' ? 'roots' : 'number'}
                />
              )}

              {res && (
                <div className={`feedback-box ${res.tone}`}>
                  <RichMathText text={res.feedback} />
                </div>
              )}

              <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    const willOpen = !openRefresher[item.id];
                    setOpenRefresher((prev) => ({ ...prev, [item.id]: willOpen }));
                    if (willOpen) onRecordAttempt?.(item.id, false, true);
                  }}
                >
                  <BookOpenCheck size={14} />
                  {isRefresherOpen ? 'Hide Step-by-Step Refresher' : 'Open Step-by-Step Refresher'}
                  {isRefresherOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>

              {isRefresherOpen && (
                <div
                  style={{
                    marginTop: '12px',
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <h4 style={{ margin: '0 0 4px', fontSize: '15px' }}>
                    <RichMathText text={item.refresherTitle} />
                  </h4>
                  <p style={{ margin: '0 0 10px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                    <RichMathText text={item.refresherSummary} />
                  </p>

                  <div className="drawer-box trap" style={{ marginBottom: '12px', marginTop: 0 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
                      <ShieldAlert size={14} /> Common Trap:
                    </span>{' '}
                    <RichMathText text={item.trapAlert} />
                  </div>

                  <div className="grid-2">
                    {item.miniExamples.map((ex, eIdx) => (
                      <div key={eIdx} className="card" style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 700, fontSize: '13.5px', marginBottom: '6px' }}>
                          <RichMathText text={ex.label} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', color: 'var(--ink-secondary)' }}>
                          {ex.steps.map((st, sIdx) => (
                            <div key={sIdx}>
                              <RichMathText text={st} />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: '20px', textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 6px' }}>Ready to see what quadratic algebra actually looks like?</h3>
        <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', fontSize: '14px' }}>
          In Stage 1, you will connect function rules, single points, dense dots, and real parabola curves interactively.
        </p>
        <button type="button" className="btn-primary" onClick={onGoToStage1}>
          Start Stage 1: Build Intuition <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
