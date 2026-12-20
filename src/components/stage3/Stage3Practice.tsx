import React, { useState } from 'react';
import { BarChart3, ClipboardList, Compass, PenTool, SearchCheck, Sparkles } from 'lucide-react';
import { SKILL_DISPLAY_NAMES } from '../../hooks/useCourseProgress';
import { CourseProgressState, ErrorTag, PracticeSkillId } from '../../types/course';
import { InteractiveSketchPanel } from './InteractiveSketchPanel';
import { ProceduralPracticePanel } from './ProceduralPracticePanel';
import { ProgressReportModal } from './ProgressReportModal';
import { SpotTheMistakePanel } from './SpotTheMistakePanel';
import { WordProblemsPanel } from './WordProblemsPanel';

type PracticeMode = 'procedural' | 'spot' | 'sketch' | 'word';
const VALID_MODES: PracticeMode[] = ['procedural', 'spot', 'sketch', 'word'];

interface Stage3PracticeProps {
  activeMode?: string;
  onSelectMode?: (mode: string) => void;
  progress: CourseProgressState;
  onRecordAttempt: (
    skillId: PracticeSkillId,
    isCorrect: boolean,
    details?: {
      promptSummary: string;
      studentAnswer: string;
      expectedAnswer: string;
      questionId?: string;
      errorTag?: ErrorTag;
      assisted?: boolean;
      isRetry?: boolean;
    }
  ) => void;
  onRecordHint: (skillId: PracticeSkillId, level?: 1 | 2 | 3) => void;
  onMarkSpotMistake: (id: string) => void;
  onRecordSpotWrong?: (id: string, lineNumber: number, trapName: string) => void;
  onMarkWordProblem: (id: string) => void;
  onMarkWordPart?: (partId: string) => void;
  onNavigateHash?: (hash: string) => void;
  onChangeStudentName?: (name: string) => void;
  onExportJson?: () => string;
  onImportJson?: (raw: string) => { ok: boolean; error?: string };
  buildTextReport: (studentName: string) => string;
  onDownloadHtml: (studentName: string) => void;
  onResetProgress: () => void;
}

export const Stage3Practice: React.FC<Stage3PracticeProps> = ({
  activeMode,
  onSelectMode,
  progress,
  onRecordAttempt,
  onRecordHint,
  onMarkSpotMistake,
  onRecordSpotWrong,
  onMarkWordProblem,
  onMarkWordPart,
  onNavigateHash,
  onChangeStudentName,
  onExportJson,
  onImportJson,
  buildTextReport,
  onDownloadHtml,
  onResetProgress,
}) => {
  const [localMode, setLocalMode] = useState<PracticeMode>('procedural');
  const [reportOpen, setReportOpen] = useState(false);

  const mode: PracticeMode =
    activeMode && VALID_MODES.includes(activeMode as PracticeMode)
      ? (activeMode as PracticeMode)
      : localMode;

  const selectMode = (next: PracticeMode) => {
    setLocalMode(next);
    onSelectMode?.(next);
  };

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

      <div className="subtab-bar" role="tablist" aria-label="Stage 3 practice modes">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'procedural'}
          className={`subtab-btn ${mode === 'procedural' ? 'active' : ''}`}
          onClick={() => selectMode('procedural')}
        >
          <Sparkles size={15} /> Infinite Practice Generator
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'spot'}
          className={`subtab-btn ${mode === 'spot' ? 'active' : ''}`}
          onClick={() => selectMode('spot')}
        >
          <SearchCheck size={15} /> Spot the Mistake
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'sketch'}
          className={`subtab-btn ${mode === 'sketch' ? 'active' : ''}`}
          onClick={() => selectMode('sketch')}
        >
          <PenTool size={15} /> Interactive Sketching
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'word'}
          className={`subtab-btn ${mode === 'word' ? 'active' : ''}`}
          onClick={() => selectMode('word')}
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
          onWrongPick={onRecordSpotWrong}
        />
      )}

      {mode === 'sketch' && <InteractiveSketchPanel onRecordAttempt={onRecordAttempt} />}

      {mode === 'word' && (
        <WordProblemsPanel
          solvedMap={progress.wordProblemsSolved}
          partsSolvedMap={progress.wordProblemPartsSolved}
          onMarkSolved={onMarkWordProblem}
          onMarkPartSolved={onMarkWordPart}
        />
      )}

      <ProgressReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        progress={progress}
        onChangeStudentName={onChangeStudentName}
        onExportJson={onExportJson}
        onImportJson={onImportJson}
        onNavigateHash={onNavigateHash}
        buildTextReport={buildTextReport}
        onDownloadHtml={onDownloadHtml}
        onResetProgress={onResetProgress}
      />
    </div>
  );
};
