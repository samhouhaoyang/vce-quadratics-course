import React, { useState } from 'react';
import { BookOpen, Check, Link2 } from 'lucide-react';
import { GlossaryDrawer } from './components/common/GlossaryDrawer';
import { Stage0Warmup } from './components/stage0/Stage0Warmup';
import { Stage1Intuition } from './components/stage1/Stage1Intuition';
import { Stage2Understanding } from './components/stage2/Stage2Understanding';
import { Stage3Practice } from './components/stage3/Stage3Practice';
import { useCourseProgress } from './hooks/useCourseProgress';
import { parseHashRoute, useHashRoute } from './hooks/useHashRoute';
import { StageId } from './types/course';

const STAGES: { id: StageId; num: string; label: string }[] = [
  { id: 'stage0', num: '0', label: 'Warm-Up' },
  { id: 'stage1', num: '1', label: 'Build Intuition' },
  { id: 'stage2', num: '2', label: 'Maths & Steps' },
  { id: 'stage3', num: '3', label: 'Practice & Report' },
];

export const App: React.FC = () => {
  const { route, setRoute } = useHashRoute();
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const {
    progress,
    markWarmupDone,
    recordWarmupAttempt,
    markStage1LabVisited,
    markMatchStar,
    markStage2ModuleViewed,
    markFadedExamplePassed,
    recordFadedEvent,
    markSpotMistakeSolved,
    recordSpotWrongPick,
    markWordProblemSolved,
    markWordPartSolved,
    recordPracticeAttempt,
    recordHintUsed,
    resetProgress,
    buildTextReport,
    downloadHtmlReport,
  } = useCourseProgress();

  const stage = route.stage;

  const scrollTopRespectingMotion = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const goStage = (next: StageId, subtab?: string) => {
    setRoute({ stage: next, subtab });
    scrollTopRespectingMotion();
  };

  const goHash = (hash: string) => {
    const parsed = parseHashRoute(hash);
    setRoute(parsed);
    scrollTopRespectingMotion();
  };

  const handleCopyDeepLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // silent fallback when blocked
    }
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
              <span className="brand-title">Quadratics Unlocked</span>
              <p className="brand-subtitle">VCE Maths Bridge • Natural Progression</p>
            </div>
          </div>

          <nav className="stage-nav" aria-label="Course stages">
            {STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                aria-current={stage === st.id ? 'page' : undefined}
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
              className="btn-ghost"
              onClick={handleCopyDeepLink}
              title="Copy shareable link to this exact section"
              aria-label="Copy link to this section"
            >
              {linkCopied ? <Check size={15} color="#046C4E" /> : <Link2 size={15} />}
            </button>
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
            onRecordAttempt={recordWarmupAttempt}
            onGoToStage1={() => goStage('stage1', 'lab1')}
          />
        )}

        {stage === 'stage1' && (
          <Stage1Intuition
            activeLabId={route.subtab}
            onSelectLab={(labId) => setRoute({ stage: 'stage1', subtab: labId })}
            labsVisited={progress.stage1LabsVisited}
            starsMap={progress.matchChallengeStars}
            onVisitLab={markStage1LabVisited}
            onEarnStar={markMatchStar}
            onGoToStage2={() => goStage('stage2', 'm1-functions-features')}
          />
        )}

        {stage === 'stage2' && (
          <Stage2Understanding
            activeModuleId={route.subtab}
            onSelectModule={(modId) => setRoute({ stage: 'stage2', subtab: modId })}
            modulesViewed={progress.stage2ModulesViewed}
            fadedPassed={progress.fadedExamplesPassed}
            onViewModule={markStage2ModuleViewed}
            onPassFaded={markFadedExamplePassed}
            onFadedEvent={recordFadedEvent}
            onGoToStage3={() => goStage('stage3', 'procedural')}
          />
        )}

        {stage === 'stage3' && (
          <Stage3Practice
            activeMode={route.subtab}
            onSelectMode={(mode) => setRoute({ stage: 'stage3', subtab: mode })}
            progress={progress}
            onRecordAttempt={recordPracticeAttempt}
            onRecordHint={recordHintUsed}
            onMarkSpotMistake={markSpotMistakeSolved}
            onRecordSpotWrong={recordSpotWrongPick}
            onMarkWordProblem={markWordProblemSolved}
            onMarkWordPart={markWordPartSolved}
            onNavigateHash={goHash}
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
