import React, { lazy, Suspense, useMemo, useState } from 'react';
import { BookOpen, Check, Link2, X } from 'lucide-react';
import { Stage0Warmup } from './components/stage0/Stage0Warmup';
import {
  buildTextReportFromProgress,
  decodeReportSnapshot,
  downloadHtmlReportFromProgress,
  useCourseProgress,
} from './hooks/useCourseProgress';
import { parseHashRoute, useHashRoute } from './hooks/useHashRoute';
import { StageId } from './types/course';

const GlossaryDrawer = lazy(() =>
  import('./components/common/GlossaryDrawer').then((m) => ({ default: m.GlossaryDrawer }))
);
const Stage1Intuition = lazy(() =>
  import('./components/stage1/Stage1Intuition').then((m) => ({ default: m.Stage1Intuition }))
);
const Stage2Understanding = lazy(() =>
  import('./components/stage2/Stage2Understanding').then((m) => ({
    default: m.Stage2Understanding,
  }))
);
const Stage3Practice = lazy(() =>
  import('./components/stage3/Stage3Practice').then((m) => ({ default: m.Stage3Practice }))
);
const ProgressReportModal = lazy(() =>
  import('./components/stage3/ProgressReportModal').then((m) => ({
    default: m.ProgressReportModal,
  }))
);

const STAGES: { id: StageId; num: string; label: string }[] = [
  { id: 'stage0', num: '0', label: 'Warm-Up' },
  { id: 'stage1', num: '1', label: 'Build Intuition' },
  { id: 'stage2', num: '2', label: 'Maths & Steps' },
  { id: 'stage3', num: '3', label: 'Practice & Report' },
];

const LOADING_FALLBACK = (
  <div className="card" style={{ textAlign: 'center', padding: '28px', color: 'var(--ink-secondary)' }}>
    Loading interactive module…
  </div>
);

export const App: React.FC = () => {
  const { route, setRoute } = useHashRoute();
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const {
    progress,
    storageError,
    dismissStorageError,
    setStudentName,
    exportProgressJson,
    importProgressJson,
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

  const sharedReport = useMemo(
    () => (route.reportPayload ? decodeReportSnapshot(route.reportPayload) : null),
    [route.reportPayload]
  );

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
    <div className="app-shell" data-stage={stage}>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-group">
            <div className="brand-logo" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 16 H21"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M4 6 Q12 22 20 6"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="14" r="2.3" fill="#A5F3FC" />
              </svg>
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
        {storageError && (
          <div
            className="feedback-box warning"
            style={{
              marginTop: 0,
              marginBottom: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <span>{storageError}</span>
            <button
              type="button"
              className="btn-ghost"
              aria-label="Dismiss storage warning"
              onClick={dismissStorageError}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {stage === 'stage0' && (
          <Stage0Warmup
            completedMap={progress.warmupCompleted}
            onMarkDone={markWarmupDone}
            onRecordAttempt={recordWarmupAttempt}
            onGoToStage1={() => goStage('stage1', 'lab1')}
          />
        )}

        {stage === 'stage1' && (
          <Suspense fallback={LOADING_FALLBACK}>
            <Stage1Intuition
              activeLabId={route.subtab}
              onSelectLab={(labId) => setRoute({ stage: 'stage1', subtab: labId })}
              labsVisited={progress.stage1LabsVisited}
              starsMap={progress.matchChallengeStars}
              onVisitLab={markStage1LabVisited}
              onEarnStar={markMatchStar}
              onGoToStage2={() => goStage('stage2', 'm1-functions-features')}
            />
          </Suspense>
        )}

        {stage === 'stage2' && (
          <Suspense fallback={LOADING_FALLBACK}>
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
          </Suspense>
        )}

        {stage === 'stage3' && (
          <Suspense fallback={LOADING_FALLBACK}>
            <Stage3Practice
              activeMode={route.subtab}
              onSelectMode={(mode) => setRoute({ stage: 'stage3', subtab: mode })}
              progress={progress}
              onChangeStudentName={setStudentName}
              onExportJson={exportProgressJson}
              onImportJson={importProgressJson}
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
          </Suspense>
        )}
      </main>

      {glossaryOpen && (
        <Suspense fallback={null}>
          <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
        </Suspense>
      )}

      {sharedReport && (
        <Suspense fallback={null}>
          <ProgressReportModal
            open
            readOnly
            progress={sharedReport}
            onClose={() => setRoute({ stage: 'stage0' })}
            onNavigateHash={goHash}
            buildTextReport={(name) => buildTextReportFromProgress(sharedReport, name)}
            onDownloadHtml={(name) => downloadHtmlReportFromProgress(sharedReport, name)}
            onResetProgress={() => {}}
          />
        </Suspense>
      )}
    </div>
  );
};

export default App;
