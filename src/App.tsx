import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { GlossaryDrawer } from './components/common/GlossaryDrawer';
import { Stage0Warmup } from './components/stage0/Stage0Warmup';
import { Stage1Intuition } from './components/stage1/Stage1Intuition';
import { Stage2Understanding } from './components/stage2/Stage2Understanding';
import { Stage3Practice } from './components/stage3/Stage3Practice';
import { useCourseProgress } from './hooks/useCourseProgress';
import { StageId } from './types/course';

const STAGES: { id: StageId; num: string; label: string }[] = [
  { id: 'stage0', num: '0', label: 'Warm-Up' },
  { id: 'stage1', num: '1', label: 'Build Intuition' },
  { id: 'stage2', num: '2', label: 'Maths & Steps' },
  { id: 'stage3', num: '3', label: 'Practice & Report' },
];

export const App: React.FC = () => {
  const [stage, setStage] = useState<StageId>('stage0');
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const {
    progress,
    markWarmupDone,
    markStage1LabVisited,
    markMatchStar,
    markStage2ModuleViewed,
    markFadedExamplePassed,
    markSpotMistakeSolved,
    markWordProblemSolved,
    recordPracticeAttempt,
    recordHintUsed,
    resetProgress,
    buildTextReport,
    downloadHtmlReport,
  } = useCourseProgress();

  const goStage = (next: StageId) => {
    setStage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-group">
            <div className="brand-logo" aria-hidden="true">
              x²
            </div>
            <div>
              <h1 className="brand-title">Quadratics Unlocked</h1>
              <p className="brand-subtitle">VCE Maths Bridge • Natural Progression</p>
            </div>
          </div>

          <nav className="stage-nav" aria-label="Course stages">
            {STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                className={`stage-pill ${stage === st.id ? 'active' : ''}`}
                onClick={() => goStage(st.id)}
              >
                <span className="stage-pill-num">{st.num}</span>
                {st.label}
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn-outline"
              onClick={() => setGlossaryOpen(true)}
            >
              <BookOpen size={15} />
              Formulas & Glossary
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {stage === 'stage0' && (
          <Stage0Warmup
            completedMap={progress.warmupCompleted}
            onMarkDone={markWarmupDone}
            onGoToStage1={() => goStage('stage1')}
          />
        )}

        {stage === 'stage1' && (
          <Stage1Intuition
            labsVisited={progress.stage1LabsVisited}
            starsMap={progress.matchChallengeStars}
            onVisitLab={markStage1LabVisited}
            onEarnStar={markMatchStar}
            onGoToStage2={() => goStage('stage2')}
          />
        )}

        {stage === 'stage2' && (
          <Stage2Understanding
            modulesViewed={progress.stage2ModulesViewed}
            fadedPassed={progress.fadedExamplesPassed}
            onViewModule={markStage2ModuleViewed}
            onPassFaded={markFadedExamplePassed}
            onGoToStage3={() => goStage('stage3')}
          />
        )}

        {stage === 'stage3' && (
          <Stage3Practice
            progress={progress}
            onRecordAttempt={recordPracticeAttempt}
            onRecordHint={recordHintUsed}
            onMarkSpotMistake={markSpotMistakeSolved}
            onMarkWordProblem={markWordProblemSolved}
            buildTextReport={buildTextReport}
            onDownloadHtml={downloadHtmlReport}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
};

export default App;
