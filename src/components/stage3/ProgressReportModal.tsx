import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, Download, Link2, Trash2, Upload, X } from 'lucide-react';
import { COURSE_TOTALS } from '../../data/courseTotals';
import {
  buildActionPlan,
  encodeReportSnapshot,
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
  readOnly?: boolean;
  onChangeStudentName?: (name: string) => void;
  onExportJson?: () => string;
  onImportJson?: (raw: string) => { ok: boolean; error?: string };
  onNavigateHash?: (hash: string) => void;
  buildTextReport: (studentName: string) => string;
  onDownloadHtml: (studentName: string) => void;
  onResetProgress: () => void;
}

async function copyWithFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (ok) return true;
  } catch {
    // Fall through
  }
  return false;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({
  open,
  onClose,
  progress,
  readOnly = false,
  onChangeStudentName,
  onExportJson,
  onImportJson,
  onNavigateHash,
  buildTextReport,
  onDownloadHtml,
  onResetProgress,
}) => {
  const [studentName, setStudentName] = useState(progress.studentName ?? '');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [shareFallbackUrl, setShareFallbackUrl] = useState('');
  const [restoreMsg, setRestoreMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [showAllMissed, setShowAllMissed] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useDialogA11y(open, onClose, panelRef);

  useEffect(() => {
    setStudentName(progress.studentName ?? '');
  }, [progress.studentName, open]);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      setCopyState('idle');
      setShareState('idle');
      setShareFallbackUrl('');
      setRestoreMsg(null);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current);
    };
  }, []);

  if (!open) return null;

  const textSummary = buildTextReport(studentName);

  const handleCopy = async () => {
    const ok = await copyWithFallback(textSummary);
    setCopyState(ok ? 'copied' : 'failed');
    if (ok) {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2200);
    }
  };

  const handleCopyShareLink = async () => {
    const snap = encodeReportSnapshot({
      ...progress,
      studentName: studentName.trim() || progress.studentName,
    });
    const url = `${window.location.origin}${window.location.pathname}#report=${snap}`;
    const ok = await copyWithFallback(url);
    if (ok) {
      setShareState('copied');
      setShareFallbackUrl('');
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current);
      shareTimerRef.current = window.setTimeout(() => setShareState('idle'), 2200);
    } else {
      setShareState('failed');
      setShareFallbackUrl(url);
    }
  };

  const handleBackupJson = () => {
    const raw = onExportJson ? onExportJson() : JSON.stringify(progress, null, 2);
    const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug =
      (studentName.trim() || 'student')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'student';
    const a = document.createElement('a');
    a.href = url;
    a.download = `quadratics-backup-${slug}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportJson) return;
    try {
      const text = await file.text();
      const res = onImportJson(text);
      if (res.ok) {
        setRestoreMsg({ tone: 'success', text: 'Backup restored successfully!' });
      } else {
        setRestoreMsg({ tone: 'error', text: res.error ?? 'Could not restore backup.' });
      }
    } catch {
      setRestoreMsg({ tone: 'error', text: 'Could not read the selected file.' });
    }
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
            {readOnly
              ? 'Shared Student Progress Snapshot (Read-Only)'
              : 'Student Progress Summary & Tutor Export'}
          </h2>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {readOnly && (
            <div
              className="feedback-box"
              style={{
                marginTop: 0,
                background: 'var(--accent-primary-soft)',
                borderColor: 'var(--accent-primary-border)',
                color: 'var(--accent-primary)',
              }}
            >
              Viewing a shared read-only student snapshot — your own saved progress on this device
              is untouched.
            </div>
          )}

          {readOnly ? (
            <div className="card-subtle">
              <strong>Student:</strong> {studentName.trim() || 'VCE Maths Student'}
            </div>
          ) : (
            <div>
              <label
                htmlFor="report-student-name"
                style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}
              >
                Student Name (saved locally &amp; included on exported report):
              </label>
              <input
                id="report-student-name"
                type="text"
                className="math-input"
                style={{ width: '100%', fontFamily: 'var(--font-sans)' }}
                placeholder="e.g. Alex (Year 9)"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  onChangeStudentName?.(e.target.value);
                }}
              />
            </div>
          )}

          <div className="grid-2">
            <div className="card-subtle">
              <strong>Stage 0 Warm-Up:</strong> {warmupDone} / {COURSE_TOTALS.warmupChecks} checks cleared
            </div>
            <div className="card-subtle">
              <strong>Stage 1 Intuition:</strong> {labsDone} / {COURSE_TOTALS.stage1Labs} labs • {stars} / {COURSE_TOTALS.matchStars} Target stars
            </div>
            <div className="card-subtle">
              <strong>Stage 2 Understanding:</strong> {modulesViewed} / {COURSE_TOTALS.stage2Modules} modules • {fadedDone} / {COURSE_TOTALS.fadedExamples} faded checks
            </div>
            <div className="card-subtle">
              <strong>Stage 3 Extras:</strong> {spotDone}/{COURSE_TOTALS.spotMistakes} mistakes caught • {wordDone}/{COURSE_TOTALS.wordProblems} word problems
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

          {restoreMsg && (
            <div className={`feedback-box ${restoreMsg.tone}`} style={{ marginTop: 0 }}>
              {restoreMsg.text}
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

          {shareState === 'failed' && shareFallbackUrl && (
            <div className="feedback-box warning" style={{ marginTop: 0 }}>
              <strong>Clipboard blocked</strong> — copy this shareable report link manually:
              <input
                type="text"
                readOnly
                value={shareFallbackUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="math-input"
                style={{ width: '100%', marginTop: '8px', fontSize: '12px' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <button type="button" className="btn-primary" onClick={handleCopy}>
              {copyState === 'copied' ? <Check size={15} /> : <Copy size={15} />}
              {copyState === 'copied' ? 'Copied Summary!' : 'Copy Summary to Clipboard'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleCopyShareLink}
            >
              {shareState === 'copied' ? <Check size={15} /> : <Link2 size={15} />}
              {shareState === 'copied' ? 'Link Copied!' : 'Copy Shareable Report Link'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onDownloadHtml(studentName)}
            >
              <Download size={15} /> Download Printable Report (.html)
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between', alignItems: 'center' }}>
            {readOnly ? (
              <button type="button" className="btn-primary" onClick={onClose}>
                Close Snapshot
              </button>
            ) : (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button type="button" className="btn-ghost" onClick={handleBackupJson}>
                    <Download size={14} /> Backup (.json)
                  </button>
                  {onImportJson && (
                    <>
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload size={14} /> Restore (.json)
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json,application/json"
                        style={{ display: 'none' }}
                        onChange={handleRestoreFile}
                      />
                    </>
                  )}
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
                      style={{
                        background: 'var(--error-bg)',
                        color: 'var(--error-ink)',
                        borderColor: 'var(--error-border)',
                      }}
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
