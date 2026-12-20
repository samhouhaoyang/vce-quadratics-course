import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, Download, Trash2, X } from 'lucide-react';
import {
  buildActionPlan,
  ERROR_TAG_LABELS,
  SKILL_DISPLAY_NAMES,
} from '../../hooks/useCourseProgress';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { latexToPlainMath } from '../../math/format';
import { CourseProgressState, ErrorTag, PracticeSkillId } from '../../types/course';

interface ProgressReportModalProps {
  open: boolean;
  onClose: () => void;
  progress: CourseProgressState;
  onNavigateHash?: (hash: string) => void;
  buildTextReport: (studentName: string) => string;
  onDownloadHtml: (studentName: string) => void;
  onResetProgress: () => void;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({
  open,
  onClose,
  progress,
  onNavigateHash,
  buildTextReport,
  onDownloadHtml,
  onResetProgress,
}) => {
  const [studentName, setStudentName] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [confirmReset, setConfirmReset] = useState(false);
  const [showAllMissed, setShowAllMissed] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useDialogA11y(open, onClose, panelRef);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      setCopyState('idle');
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!open) return null;

  const textSummary = buildTextReport(studentName);

  const markCopiedTemporarily = () => {
    setCopyState('copied');
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2200);
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(textSummary);
        markCopiedTemporarily();
        return;
      }
    } catch {
      // Fall through to execCommand fallback
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = textSummary;
      ta.setAttribute('readonly', 'true');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) {
        markCopiedTemporarily();
        return;
      }
    } catch {
      // Fall through to manual copy UI
    }
    setCopyState('failed');
  };

  const warmupDone = Object.values(progress.warmupCompleted).filter(Boolean).length;
  const labsDone = Object.values(progress.stage1LabsVisited).filter(Boolean).length;
  const stars = Object.values(progress.matchChallengeStars).filter(Boolean).length;
  const modulesViewed = Object.values(progress.stage2ModulesViewed).filter(Boolean).length;
  const fadedDone = Object.values(progress.fadedExamplesPassed).filter(Boolean).length;
  const spotDone = Object.values(progress.spotMistakesSolved).filter(Boolean).length;
  const wordDone = Object.values(progress.wordProblemsSolved).filter(Boolean).length;

  const topErrors = (Object.entries(progress.errorCounts ?? {}) as [ErrorTag, number][])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);
  const actionPlan = buildActionPlan(progress);
  const visibleMissed = showAllMissed ? progress.missedLog : progress.missedLog.slice(0, 6);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={panelRef}
        tabIndex={-1}
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="drawer-head">
          <h2 id={titleId} style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>
            Student Progress Summary & Tutor Export
          </h2>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label
              htmlFor="report-student-name"
              style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}
            >
              Student Name (optional, included on exported report):
            </label>
            <input
              id="report-student-name"
              type="text"
              className="math-input"
              style={{ width: '100%', fontFamily: 'var(--font-sans)' }}
              placeholder="e.g. Alex (Year 9)"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="card-subtle">
              <strong>Stage 0 Warm-Up:</strong> {warmupDone} / 12 checks cleared
            </div>
            <div className="card-subtle">
              <strong>Stage 1 Intuition:</strong> {labsDone} / 6 labs • {stars} / 5 Target stars
            </div>
            <div className="card-subtle">
              <strong>Stage 2 Understanding:</strong> {modulesViewed} / 5 modules • {fadedDone} / 5 faded checks
            </div>
            <div className="card-subtle">
              <strong>Stage 3 Extras:</strong> {spotDone}/8 mistakes caught • {wordDone}/4 word problems
            </div>
          </div>

          {actionPlan.length > 0 && (
            <div>
              <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>Next Session Action Plan</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {actionPlan.map((item) => (
                  <div
                    key={item.title}
                    className="card-subtle"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ fontSize: '13px' }}>
                      <strong>{item.title}</strong>
                      <div style={{ color: 'var(--ink-secondary)' }}>{item.reason}</div>
                    </div>
                    {onNavigateHash && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '12.5px' }}
                        onClick={() => {
                          onNavigateHash(item.hash);
                          onClose();
                        }}
                      >
                        Go →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {topErrors.length > 0 && (
            <div>
              <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>Top Error Patterns</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {topErrors.slice(0, 6).map(([tag, count]) => (
                  <span key={tag} className="badge badge-purple">
                    {ERROR_TAG_LABELS[tag]}: {count}×
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>Practice Accuracy Breakdown</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Skill Area</th>
                  <th>Correct / Attempts</th>
                  <th>Accuracy</th>
                  <th>Hints (H1/H2/Sol)</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[]).map((sid) => {
                  const st = progress.skillStats[sid];
                  const acc =
                    st.attempts > 0 ? `${Math.round((st.correct / st.attempts) * 100)}%` : '—';
                  const hb = st.hintBreakdown;
                  const hintLabel = hb
                    ? `${st.hintsUsed} (${hb.h1}/${hb.h2}/${hb.h3})`
                    : `${st.hintsUsed}`;
                  return (
                    <tr key={sid}>
                      <td>{SKILL_DISPLAY_NAMES[sid]}</td>
                      <td>
                        {st.correct} / {st.attempts}
                      </td>
                      <td>{acc}</td>
                      <td>{hintLabel}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {progress.missedLog.length > 0 && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px',
                }}
              >
                <h3 style={{ margin: 0, fontSize: '15px' }}>
                  Recent Tricky Questions (Showing {visibleMissed.length} of{' '}
                  {progress.missedLog.length})
                </h3>
                {progress.missedLog.length > 6 && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ fontSize: '12.5px', padding: '4px 10px' }}
                    onClick={() => setShowAllMissed((s) => !s)}
                  >
                    {showAllMissed ? 'Show latest 6' : `Show all (${progress.missedLog.length})`}
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                {visibleMissed.map((m) => (
                  <div key={m.id} className="card-subtle" style={{ fontSize: '12.5px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                      <strong>{m.skillLabel}</strong>
                      {m.errorTag && (
                        <span className="badge badge-purple" style={{ fontSize: '11px' }}>
                          {ERROR_TAG_LABELS[m.errorTag]}
                        </span>
                      )}
                    </div>
                    <div>{latexToPlainMath(m.promptSummary)}</div>
                    <div style={{ color: 'var(--ink-secondary)' }}>
                      Answered: <code>{m.studentAnswer}</code> | Expected:{' '}
                      <code>{m.expectedAnswer}</code>
                      {m.eventuallyCorrect && (
                        <span style={{ color: 'var(--success-ink)', fontWeight: 700 }}>
                          {' '}
                          • Self-corrected ✓
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {copyState === 'failed' && (
            <div className="feedback-box warning" style={{ marginTop: 0 }}>
              <strong>Clipboard blocked</strong> — press Ctrl+C / Cmd+C to copy the summary below:
              <textarea
                readOnly
                value={textSummary}
                onFocus={(e) => e.currentTarget.select()}
                style={{
                  width: '100%',
                  minHeight: '110px',
                  marginTop: '8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-strong)',
                }}
              />
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button type="button" className="btn-primary" onClick={handleCopy}>
                {copyState === 'copied' ? <Check size={15} /> : <Copy size={15} />}
                {copyState === 'copied' ? 'Copied Summary!' : 'Copy Summary to Clipboard'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onDownloadHtml(studentName)}
              >
                <Download size={15} /> Download Printable Report (.html)
              </button>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                className="btn-ghost"
                style={{ color: '#b91c1c' }}
                onClick={() => setConfirmReset(true)}
              >
                <Trash2 size={14} /> Reset Progress
              </button>
            ) : (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ background: 'var(--error-bg)', color: 'var(--error-ink)', borderColor: 'var(--error-border)' }}
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                >
                  Confirm Wipe
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
