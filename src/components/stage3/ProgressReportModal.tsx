import React, { useState } from 'react';
import { Check, Copy, Download, Trash2, X } from 'lucide-react';
import { SKILL_DISPLAY_NAMES } from '../../hooks/useCourseProgress';
import { CourseProgressState, PracticeSkillId } from '../../types/course';

interface ProgressReportModalProps {
  open: boolean;
  onClose: () => void;
  progress: CourseProgressState;
  buildTextReport: (studentName: string) => string;
  onDownloadHtml: (studentName: string) => void;
  onResetProgress: () => void;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({
  open,
  onClose,
  progress,
  buildTextReport,
  onDownloadHtml,
  onResetProgress,
}) => {
  const [studentName, setStudentName] = useState('');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const textSummary = buildTextReport(studentName);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const warmupDone = Object.values(progress.warmupCompleted).filter(Boolean).length;
  const labsDone = Object.values(progress.stage1LabsVisited).filter(Boolean).length;
  const stars = Object.values(progress.matchChallengeStars).filter(Boolean).length;
  const fadedDone = Object.values(progress.fadedExamplesPassed).filter(Boolean).length;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Exportable Tutor Progress Report"
      >
        <div className="drawer-head">
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>
            Student Progress Summary & Tutor Export
          </h2>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
              Student Name (optional, included on exported report):
            </label>
            <input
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
              <strong>Stage 0 Warm-Up:</strong> {warmupDone} / 8 checks cleared
            </div>
            <div className="card-subtle">
              <strong>Stage 1 Intuition:</strong> {labsDone} / 6 labs • {stars} / 5 Target stars
            </div>
            <div className="card-subtle">
              <strong>Stage 2 Guided Checks:</strong> {fadedDone} / 5 passed
            </div>
            <div className="card-subtle">
              <strong>Stage 3 Extras:</strong>{' '}
              {Object.values(progress.spotMistakesSolved).filter(Boolean).length}/8 mistakes caught
            </div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>Practice Accuracy Breakdown</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Skill Area</th>
                  <th>Correct / Attempts</th>
                  <th>Accuracy</th>
                  <th>Hints</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[]).map((sid) => {
                  const st = progress.skillStats[sid];
                  const acc =
                    st.attempts > 0 ? `${Math.round((st.correct / st.attempts) * 100)}%` : '—';
                  return (
                    <tr key={sid}>
                      <td>{SKILL_DISPLAY_NAMES[sid]}</td>
                      <td>
                        {st.correct} / {st.attempts}
                      </td>
                      <td>{acc}</td>
                      <td>{st.hintsUsed}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {progress.missedLog.length > 0 && (
            <div>
              <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>
                Recent Tricky Questions to Review ({progress.missedLog.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '160px', overflowY: 'auto' }}>
                {progress.missedLog.slice(0, 6).map((m) => (
                  <div key={m.id} className="card-subtle" style={{ fontSize: '12.5px' }}>
                    <strong>{m.skillLabel}:</strong> {m.promptSummary}
                    <div style={{ color: 'var(--ink-secondary)' }}>
                      Answered: <code>{m.studentAnswer}</code> | Expected:{' '}
                      <code>{m.expectedAnswer}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button type="button" className="btn-primary" onClick={handleCopy}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Copied Summary!' : 'Copy Summary to Clipboard'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onDownloadHtml(studentName)}
              >
                <Download size={15} /> Download Printable Report (.html)
              </button>
            </div>

            <button
              type="button"
              className="btn-ghost"
              style={{ color: '#b91c1c' }}
              onClick={() => {
                onResetProgress();
                onClose();
              }}
            >
              <Trash2 size={14} /> Reset Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
