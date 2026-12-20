import { useCallback, useEffect, useState } from 'react';
import { latexToPlainMath } from '../math/format';
import { CourseProgressState, PracticeSkillId } from '../types/course';

const STORAGE_KEY = 'vce_quadratics_progress_v1';

const DEFAULT_PROGRESS: CourseProgressState = {
  warmupCompleted: {},
  stage1LabsVisited: {},
  matchChallengeStars: {},
  stage2ModulesViewed: {},
  fadedExamplesPassed: {},
  spotMistakesSolved: {},
  wordProblemsSolved: {},
  skillStats: {
    substitution: { attempts: 0, correct: 0, hintsUsed: 0 },
    factorising: { attempts: 0, correct: 0, hintsUsed: 0 },
    completingSquare: { attempts: 0, correct: 0, hintsUsed: 0 },
    discriminantFormula: { attempts: 0, correct: 0, hintsUsed: 0 },
    sketching: { attempts: 0, correct: 0, hintsUsed: 0 },
  },
  missedLog: [],
};

export const SKILL_DISPLAY_NAMES: Record<PracticeSkillId, string> = {
  substitution: 'Substitution & Point Check',
  factorising: 'Factorising & Null Factor Law',
  completingSquare: 'Completing the Square & Turning Point',
  discriminantFormula: 'Discriminant & Quadratic Formula',
  sketching: 'Interactive Parabola Sketching',
};

function loadProgress(): CourseProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<CourseProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      skillStats: {
        ...DEFAULT_PROGRESS.skillStats,
        ...(parsed.skillStats ?? {}),
      },
      missedLog: Array.isArray(parsed.missedLog) ? parsed.missedLog.slice(0, 20) : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useCourseProgress() {
  const [progress, setProgress] = useState<CourseProgressState>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota / private browsing errors cleanly
    }
  }, [progress]);

  const markWarmupDone = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      warmupCompleted: { ...prev.warmupCompleted, [id]: true },
    }));
  }, []);

  const markStage1LabVisited = useCallback((labId: string) => {
    setProgress((prev) =>
      prev.stage1LabsVisited[labId]
        ? prev
        : {
            ...prev,
            stage1LabsVisited: { ...prev.stage1LabsVisited, [labId]: true },
          }
    );
  }, []);

  const markMatchStar = useCallback((challengeId: string) => {
    setProgress((prev) =>
      prev.matchChallengeStars[challengeId]
        ? prev
        : {
            ...prev,
            matchChallengeStars: { ...prev.matchChallengeStars, [challengeId]: true },
          }
    );
  }, []);

  const markStage2ModuleViewed = useCallback((moduleId: string) => {
    setProgress((prev) =>
      prev.stage2ModulesViewed[moduleId]
        ? prev
        : {
            ...prev,
            stage2ModulesViewed: { ...prev.stage2ModulesViewed, [moduleId]: true },
          }
    );
  }, []);

  const markFadedExamplePassed = useCallback((fadedId: string) => {
    setProgress((prev) => ({
      ...prev,
      fadedExamplesPassed: { ...prev.fadedExamplesPassed, [fadedId]: true },
    }));
  }, []);

  const markSpotMistakeSolved = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      spotMistakesSolved: { ...prev.spotMistakesSolved, [id]: true },
    }));
  }, []);

  const markWordProblemSolved = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      wordProblemsSolved: { ...prev.wordProblemsSolved, [id]: true },
    }));
  }, []);

  const recordPracticeAttempt = useCallback(
    (
      skillId: PracticeSkillId,
      isCorrect: boolean,
      details?: { promptSummary: string; studentAnswer: string; expectedAnswer: string }
    ) => {
      setProgress((prev) => {
        const cur = prev.skillStats[skillId];
        const nextStats = {
          ...prev.skillStats,
          [skillId]: {
            ...cur,
            attempts: cur.attempts + 1,
            correct: cur.correct + (isCorrect ? 1 : 0),
          },
        };
        const nextMissed =
          !isCorrect && details
            ? [
                {
                  id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  timestamp: new Date().toLocaleString('en-AU'),
                  skillLabel: SKILL_DISPLAY_NAMES[skillId],
                  promptSummary: details.promptSummary,
                  studentAnswer: details.studentAnswer,
                  expectedAnswer: details.expectedAnswer,
                },
                ...prev.missedLog,
              ].slice(0, 15)
            : prev.missedLog;

        return {
          ...prev,
          skillStats: nextStats,
          missedLog: nextMissed,
        };
      });
    },
    []
  );

  const recordHintUsed = useCallback((skillId: PracticeSkillId) => {
    setProgress((prev) => {
      const cur = prev.skillStats[skillId];
      return {
        ...prev,
        skillStats: {
          ...prev.skillStats,
          [skillId]: { ...cur, hintsUsed: cur.hintsUsed + 1 },
        },
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const buildTextReport = useCallback(
    (studentName: string) => {
      const name = studentName.trim() || 'VCE Maths Student';
      const dateStr = new Date().toLocaleDateString('en-AU', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      const warmupDone = Object.values(progress.warmupCompleted).filter(Boolean).length;
      const labsDone = Object.values(progress.stage1LabsVisited).filter(Boolean).length;
      const stars = Object.values(progress.matchChallengeStars).filter(Boolean).length;
      const modViewed = Object.values(progress.stage2ModulesViewed).filter(Boolean).length;
      const fadedDone = Object.values(progress.fadedExamplesPassed).filter(Boolean).length;
      const spotDone = Object.values(progress.spotMistakesSolved).filter(Boolean).length;
      const wordDone = Object.values(progress.wordProblemsSolved).filter(Boolean).length;

      const lines: string[] = [
        `QUADRATICS UNLOCKED — VCE PROGRESS REPORT`,
        `Student: ${name}   |   Date: ${dateStr}`,
        `==================================================`,
        `Stage 0 (Foundations Warm-Up): ${warmupDone}/8 checks passed`,
        `Stage 1 (Intuition Labs): ${labsDone}/6 explored   |   Match-the-Parabola: ${stars}/5 stars`,
        `Stage 2 (Calculation Modules): ${modViewed}/5 opened   |   Guided Examples: ${fadedDone}/5 passed`,
        `Stage 3 Extras: Spot the Mistake ${spotDone}/8   |   Word Problems ${wordDone}/4`,
        ``,
        `PRACTICE SKILL BREAKDOWN:`,
      ];

      (Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[]).forEach((sid) => {
        const st = progress.skillStats[sid];
        const acc = st.attempts > 0 ? `${Math.round((st.correct / st.attempts) * 100)}%` : '—';
        lines.push(
          `- ${SKILL_DISPLAY_NAMES[sid]}: ${st.correct}/${st.attempts} (${acc}), Hints used: ${st.hintsUsed}`
        );
      });

      if (progress.missedLog.length > 0) {
        lines.push('', 'RECENT TRICKY QUESTIONS TO REVIEW WITH TUTOR:');
        progress.missedLog.slice(0, 6).forEach((m, i) => {
          lines.push(
            `${i + 1}. [${m.skillLabel}] ${latexToPlainMath(m.promptSummary)} | Answered: "${m.studentAnswer}" | Expected: "${m.expectedAnswer}"`
          );
        });
      }

      return lines.join('\n');
    },
    [progress]
  );

  const downloadHtmlReport = useCallback(
    (studentName: string) => {
      const name = studentName.trim() || 'VCE Maths Student';
      const dateStr = new Date().toLocaleDateString('en-AU', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      const warmupDone = Object.values(progress.warmupCompleted).filter(Boolean).length;
      const labsDone = Object.values(progress.stage1LabsVisited).filter(Boolean).length;
      const stars = Object.values(progress.matchChallengeStars).filter(Boolean).length;
      const modViewed = Object.values(progress.stage2ModulesViewed).filter(Boolean).length;
      const fadedDone = Object.values(progress.fadedExamplesPassed).filter(Boolean).length;
      const spotDone = Object.values(progress.spotMistakesSolved).filter(Boolean).length;
      const wordDone = Object.values(progress.wordProblemsSolved).filter(Boolean).length;

      const escapeHtml = (s: string) =>
        s
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');

      const skillRows = (Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[])
        .map((sid) => {
          const st = progress.skillStats[sid];
          const acc = st.attempts > 0 ? `${Math.round((st.correct / st.attempts) * 100)}%` : '—';
          return `<tr><td>${escapeHtml(SKILL_DISPLAY_NAMES[sid])}</td><td>${st.correct} / ${st.attempts}</td><td>${acc}</td><td>${st.hintsUsed}</td></tr>`;
        })
        .join('');

      const missedHtml =
        progress.missedLog.length === 0
          ? '<p>No missed practice questions logged yet.</p>'
          : `<ul>${progress.missedLog
              .slice(0, 8)
              .map(
                (m) =>
                  `<li><strong>${escapeHtml(m.skillLabel)}</strong> — ${escapeHtml(latexToPlainMath(m.promptSummary))}<br/>Student answered: <code>${escapeHtml(m.studentAnswer)}</code> | Expected: <code>${escapeHtml(m.expectedAnswer)}</code></li>`
              )
              .join('')}</ul>`;

      const html = `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8" />
<title>Quadratics Unlocked Progress Report — ${escapeHtml(name)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 780px; margin: 36px auto; padding: 0 20px; color: #1e293b; line-height: 1.55; }
  h1 { margin-bottom: 4px; }
  .meta { color: #64748b; margin-bottom: 24px; }
  .cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 24px; }
  .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 14px; background: #f8fafc; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  th, td { border-bottom: 1px solid #e2e8f0; padding: 9px 10px; text-align: left; }
  th { background: #f1f5f9; }
  code { background: #f1f5f9; padding: 2px 5px; border-radius: 4px; }
  @media print { button { display: none; } }
</style>
</head>
<body>
  <button onclick="window.print()" style="float:right;padding:8px 14px;cursor:pointer;">Print / Save PDF</button>
  <h1>Quadratics Unlocked — VCE Progress Report</h1>
  <div class="meta">Student: <strong>${escapeHtml(name)}</strong> &bull; Generated: ${escapeHtml(dateStr)}</div>
  <div class="cards">
    <div class="card"><strong>Stage 0 Warm-Up</strong><br/>${warmupDone} / 8 prerequisite checks passed</div>
    <div class="card"><strong>Stage 1 Intuition Labs</strong><br/>${labsDone} / 6 labs explored &bull; ${stars} / 5 Target stars</div>
    <div class="card"><strong>Stage 2 Calculation</strong><br/>${modViewed} / 5 modules opened &bull; ${fadedDone} / 5 guided checks</div>
    <div class="card"><strong>Stage 3 Challenge Extras</strong><br/>Spot the Mistake: ${spotDone}/8 &bull; Word Problems: ${wordDone}/4</div>
  </div>
  <h2>Practice Skill Accuracy</h2>
  <table>
    <thead><tr><th>Skill Area</th><th>Correct / Attempts</th><th>Accuracy</th><th>Hints Used</th></tr></thead>
    <tbody>${skillRows}</tbody>
  </table>
  <h2>Questions to Review Next Session</h2>
  ${missedHtml}
</body>
</html>`;

      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'student';
      a.download = `quadratics-progress-${slug}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    [progress]
  );

  return {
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
  };
}
