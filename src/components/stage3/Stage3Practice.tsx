import React, { useState } from 'react';
import { BarChart3, ClipboardList, Compass, PenTool, SearchCheck, Sparkles } from 'lucide-react';
import { SKILL_DISPLAY_NAMES } from '../../hooks/useCourseProgress';
import { CourseProgressState, PracticeSkillId } from '../../types/course';
import { InteractiveSketchPanel } from './InteractiveSketchPanel';
import { ProceduralPracticePanel } from './ProceduralPracticePanel';
import { ProgressReportModal } from './ProgressReportModal';
import { SpotTheMistakePanel } from './SpotTheMistakePanel';
import { WordProblemsPanel } from './WordProblemsPanel';

interface Stage3PracticeProps {
  progress: CourseProgressState;
  onRecordAttempt: (
    skillId: PracticeSkillId,
    isCorrect: boolean,
    details?: { promptSummary: string; studentAnswer: string; expectedAnswer: string }
  ) => void;
  onRecordHint: (skillId: PracticeSkillId) => void;
  onMarkSpotMistake: (id: string) => void;
  onMarkWordProblem: (id: string) => void;
  buildTextReport: (studentName: string) => string;
  onDownloadHtml: (studentName: string) => void;
  onResetProgress: () => void;
}

export const Stage3Practice: React.FC<Stage3PracticeProps> = ({
  progress,
  onRecordAttempt,
  onRecordHint,
  onMarkSpotMistake,
  onMarkWordProblem,
  buildTextReport,
  onDownloadHtml,
  onResetProgress,
}) => {
  const [mode, setMode] = useState<'procedural' | 'spot' | 'sketch' | 'word'>('procedural');
  const [reportOpen, setReportOpen] = useState(false);

  const totalAttempts = Object.values(progress.skillStats).reduce((s, x) => s + x.attempts, 0);
  const totalCorrect = Object.values(progress.skillStats).reduce((s, x) => s + x.correct, 0);
  const overallAcc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  return (
    <div>
      <section className="hero-banner">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div>
            <span className="hero-eyebrow">Stage 3 • Practice, Diagnostics & Tutor Report</span>
            <h1 className="hero-title">Master Quadratics With Smart Feedback</h1>
            <p className="hero-desc">
              Catch common mistakes, practise unlimited freshly generated questions, plot full VCE
              parabolas interactively, and export a summary anytime to share with your tutor or
              parents.
            </p>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => setReportOpen(true)}
          >
            <ClipboardList size={16} /> Export Progress Report
          </button>
        </div>

        {/* Live Skill Mastery Strip */}
        <div
          style={{
            marginTop: '16px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '10px',
          }}
        >
          <div className="card-subtle">
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--ink-muted)' }}>
              OVERALL ACCURACY
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800 }}>
              {totalAttempts > 0 ? `${overallAcc}%` : '—'}{' '}
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--ink-muted)' }}>
                ({totalCorrect}/{totalAttempts})
              </span>
            </div>
          </div>

          {(Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[]).map((sid) => {
            const st = progress.skillStats[sid];
            return (
              <div key={sid} className="card-subtle">
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--ink-muted)' }}>
                  {SKILL_DISPLAY_NAMES[sid]}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 700 }}>
                  {st.correct} / {st.attempts}{' '}
                  <span style={{ fontSize: '12px', color: 'var(--ink-muted)', fontWeight: 500 }}>
                    ({st.attempts > 0 ? `${Math.round((st.correct / st.attempts) * 100)}%` : 'not tried'})
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="subtab-bar">
        <button
          type="button"
          className={`subtab-btn ${mode === 'procedural' ? 'active' : ''}`}
          onClick={() => setMode('procedural')}
        >
          <Sparkles size={15} /> Infinite Practice Generator
        </button>
        <button
          type="button"
          className={`subtab-btn ${mode === 'spot' ? 'active' : ''}`}
          onClick={() => setMode('spot')}
        >
          <SearchCheck size={15} /> Spot the Mistake
        </button>
        <button
          type="button"
          className={`subtab-btn ${mode === 'sketch' ? 'active' : ''}`}
          onClick={() => setMode('sketch')}
        >
          <PenTool size={15} /> Interactive Sketching
        </button>
        <button
          type="button"
          className={`subtab-btn ${mode === 'word' ? 'active' : ''}`}
          onClick={() => setMode('word')}
        >
          <Compass size={15} /> VCE Word Problems
        </button>
        <button
          type="button"
          className="subtab-btn"
          style={{ marginLeft: 'auto' }}
          onClick={() => setReportOpen(true)}
        >
          <BarChart3 size={15} /> View / Export Report
        </button>
      </div>

      {mode === 'procedural' && (
        <ProceduralPracticePanel
          onRecordAttempt={onRecordAttempt}
          onRecordHint={onRecordHint}
        />
      )}

      {mode === 'spot' && (
        <SpotTheMistakePanel
          solvedMap={progress.spotMistakesSolved}
          onMarkSolved={onMarkSpotMistake}
        />
      )}

      {mode === 'sketch' && <InteractiveSketchPanel onRecordAttempt={onRecordAttempt} />}

      {mode === 'word' && (
        <WordProblemsPanel
          solvedMap={progress.wordProblemsSolved}
          onMarkSolved={onMarkWordProblem}
        />
      )}

      <ProgressReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        progress={progress}
        buildTextReport={buildTextReport}
        onDownloadHtml={onDownloadHtml}
        onResetProgress={onResetProgress}
      />
    </div>
  );
};
