import { useCallback, useEffect, useState } from 'react';
import { COURSE_TOTALS } from '../data/courseTotals';
import { latexToPlainMath } from '../math/format';
import { CourseProgressState, ErrorTag, PracticeSkillId } from '../types/course';

const STORAGE_KEY = 'vce_quadratics_progress_v1';
export const MAX_MISSED_LOG = 30;
export const DEFAULT_TEXT_MISSED = 10;
export const DEFAULT_HTML_MISSED = 20;

export const ERROR_TAG_LABELS: Record<ErrorTag, string> = {
  negative_squaring: 'Negative-Squaring Trap (-x)²',
  discriminant_sign: 'Discriminant Sign (b² - 4ac)',
  flipped_vertex_x: 'Flipped Turning Point x-sign',
  swapped_coords: 'Swapped (x, y) Order',
  wrong_sign_roots: 'Sign Flip (Null Factor Law)',
  missing_second_root: 'Missing ± / Second Root',
  no_real_confusion: 'Δ < 0 / Real-Solution Check',
  format_parse: 'Input Formatting Slip',
  sketch_tp: 'Sketch: Turning Point Placement',
  sketch_yint: 'Sketch: y-Intercept Placement',
  sketch_xint: 'Sketch: x-Intercept Placement',
  other: 'Calculation / Sign Slip',
};

const ERROR_TAG_TO_HASH: Record<ErrorTag, string> = {
  negative_squaring: '#stage0',
  discriminant_sign: '#stage2/m4',
  flipped_vertex_x: '#stage2/m3',
  swapped_coords: '#stage2/m1',
  wrong_sign_roots: '#stage2/m2',
  missing_second_root: '#stage3/spot',
  no_real_confusion: '#stage2/m4',
  format_parse: '#stage3/procedural',
  sketch_tp: '#stage2/m5',
  sketch_yint: '#stage2/m1',
  sketch_xint: '#stage2/m2',
  other: '#stage3/spot',
};

export const SKILL_DISPLAY_NAMES: Record<PracticeSkillId, string> = {
  substitution: 'Substitution & Point Check',
  factorising: 'Factorising & Null Factor Law',
  completingSquare: 'Completing the Square & Turning Point',
  discriminantFormula: 'Discriminant & Quadratic Formula',
  sketching: 'Interactive Parabola Sketching',
};

const SKILL_REVIEW_HASH: Record<PracticeSkillId, string> = {
  substitution: '#stage2/m1',
  factorising: '#stage2/m2',
  completingSquare: '#stage2/m3',
  discriminantFormula: '#stage2/m4',
  sketching: '#stage2/m5',
};

const DEFAULT_PROGRESS: CourseProgressState = {
  schemaVersion: 1,
  studentName: '',
  warmupCompleted: {},
  stage1LabsVisited: {},
  matchChallengeStars: {},
  stage2ModulesViewed: {},
  fadedExamplesPassed: {},
  spotMistakesSolved: {},
  wordProblemsSolved: {},
  wordProblemPartsSolved: {},
  skillStats: {
    substitution: { attempts: 0, correct: 0, hintsUsed: 0 },
    factorising: { attempts: 0, correct: 0, hintsUsed: 0 },
    completingSquare: { attempts: 0, correct: 0, hintsUsed: 0 },
    discriminantFormula: { attempts: 0, correct: 0, hintsUsed: 0 },
    sketching: { attempts: 0, correct: 0, hintsUsed: 0 },
  },
  missedLog: [],
  errorCounts: {},
  warmupStats: {},
  fadedStats: {},
  spotMistakeStats: {},
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function asBoolMap(v: unknown): Record<string, boolean> {
  if (!isPlainObject(v)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, val] of Object.entries(v)) {
    if (typeof val === 'boolean') out[k] = val;
  }
  return out;
}

function asNonNegInt(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
}

export function sanitizeProgress(raw: unknown): CourseProgressState {
  if (!isPlainObject(raw)) return DEFAULT_PROGRESS;
  const rawSkills = isPlainObject(raw.skillStats) ? raw.skillStats : {};
  const skillStats = { ...DEFAULT_PROGRESS.skillStats };

  (Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[]).forEach((sid) => {
    const entry = rawSkills[sid];
    if (isPlainObject(entry)) {
      const hb = isPlainObject(entry.hintBreakdown) ? entry.hintBreakdown : undefined;
      skillStats[sid] = {
        attempts: asNonNegInt(entry.attempts),
        correct: asNonNegInt(entry.correct),
        hintsUsed: asNonNegInt(entry.hintsUsed),
        hintBreakdown: hb
          ? {
              h1: asNonNegInt(hb.h1),
              h2: asNonNegInt(hb.h2),
              h3: asNonNegInt(hb.h3),
            }
          : undefined,
        assistedCorrect:
          entry.assistedCorrect !== undefined ? asNonNegInt(entry.assistedCorrect) : undefined,
        selfCorrected:
          entry.selfCorrected !== undefined ? asNonNegInt(entry.selfCorrected) : undefined,
      };
    }
  });

  const rawErrors = isPlainObject(raw.errorCounts) ? raw.errorCounts : {};
  const errorCounts: Partial<Record<ErrorTag, number>> = {};
  for (const k of Object.keys(ERROR_TAG_LABELS) as ErrorTag[]) {
    const count = asNonNegInt(rawErrors[k]);
    if (count > 0) errorCounts[k] = count;
  }

  return {
    schemaVersion: 1,
    studentName:
      typeof raw.studentName === 'string' ? raw.studentName.slice(0, 60) : '',
    warmupCompleted: asBoolMap(raw.warmupCompleted),
    stage1LabsVisited: asBoolMap(raw.stage1LabsVisited),
    matchChallengeStars: asBoolMap(raw.matchChallengeStars),
    stage2ModulesViewed: asBoolMap(raw.stage2ModulesViewed),
    fadedExamplesPassed: asBoolMap(raw.fadedExamplesPassed),
    spotMistakesSolved: asBoolMap(raw.spotMistakesSolved),
    wordProblemsSolved: asBoolMap(raw.wordProblemsSolved),
    wordProblemPartsSolved: asBoolMap(raw.wordProblemPartsSolved),
    skillStats,
    missedLog: Array.isArray(raw.missedLog)
      ? raw.missedLog
          .filter((item): item is Record<string, unknown> => isPlainObject(item))
          .slice(0, MAX_MISSED_LOG)
          .map((item) => ({
            id: typeof item.id === 'string' ? item.id : String(Math.random()),
            questionId: typeof item.questionId === 'string' ? item.questionId : undefined,
            timestamp: typeof item.timestamp === 'string' ? item.timestamp : '',
            skillLabel: typeof item.skillLabel === 'string' ? item.skillLabel : 'Practice',
            promptSummary: typeof item.promptSummary === 'string' ? item.promptSummary : '',
            studentAnswer: typeof item.studentAnswer === 'string' ? item.studentAnswer : '',
            expectedAnswer: typeof item.expectedAnswer === 'string' ? item.expectedAnswer : '',
            errorTag:
              typeof item.errorTag === 'string' && item.errorTag in ERROR_TAG_LABELS
                ? (item.errorTag as ErrorTag)
                : undefined,
            retryCount: typeof item.retryCount === 'number' ? item.retryCount : undefined,
            eventuallyCorrect:
              typeof item.eventuallyCorrect === 'boolean' ? item.eventuallyCorrect : undefined,
            source: typeof item.source === 'string' ? item.source : undefined,
          }))
      : [],
    errorCounts,
    warmupStats: isPlainObject(raw.warmupStats)
      ? (raw.warmupStats as CourseProgressState['warmupStats'])
      : {},
    fadedStats: isPlainObject(raw.fadedStats)
      ? (raw.fadedStats as CourseProgressState['fadedStats'])
      : {},
    spotMistakeStats: isPlainObject(raw.spotMistakeStats)
      ? (raw.spotMistakeStats as CourseProgressState['spotMistakeStats'])
      : {},
  };
}

export interface ActionPlanItem {
  title: string;
  reason: string;
  hash: string;
}

export function buildActionPlan(progress: CourseProgressState): ActionPlanItem[] {
  const items: ActionPlanItem[] = [];
  const warmupDone = Object.values(progress.warmupCompleted).filter(Boolean).length;
  if (warmupDone < COURSE_TOTALS.warmupChecks) {
    items.push({
      title: 'Finish Stage 0 Foundations Warm-Up',
      reason: `${warmupDone}/${COURSE_TOTALS.warmupChecks} checks cleared — closing bracket, fraction, and sign gaps prevents errors later.`,
      hash: '#stage0',
    });
  }

  // Top recurring error pattern
  const topError = (Object.entries(progress.errorCounts ?? {}) as [ErrorTag, number][])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])[0];
  if (topError) {
    const [tag, count] = topError;
    items.push({
      title: `Target pattern: ${ERROR_TAG_LABELS[tag]}`,
      reason: `Triggered ${count} time${count === 1 ? '' : 's'} — review the linked worked steps.`,
      hash: ERROR_TAG_TO_HASH[tag],
    });
  }

  // Lowest accuracy practiced skill
  const weakSkill = (Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[])
    .map((sid) => ({ sid, st: progress.skillStats[sid] }))
    .filter(({ st }) => st.attempts >= 2 && st.correct / st.attempts < 0.75)
    .sort((a, b) => a.st.correct / a.st.attempts - b.st.correct / b.st.attempts)[0];
  if (weakSkill) {
    const pct = Math.round((weakSkill.st.correct / weakSkill.st.attempts) * 100);
    items.push({
      title: `Strengthen ${SKILL_DISPLAY_NAMES[weakSkill.sid]}`,
      reason: `Currently ${weakSkill.st.correct}/${weakSkill.st.attempts} (${pct}%) first-try accuracy.`,
      hash: SKILL_REVIEW_HASH[weakSkill.sid],
    });
  }

  // Next untried skill
  if (items.length < 3) {
    const untried = (Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[]).find(
      (sid) => progress.skillStats[sid].attempts === 0
    );
    if (untried) {
      items.push({
        title: `Try ${SKILL_DISPLAY_NAMES[untried]}`,
        reason: 'Not attempted yet — aim for 3 clean first-try solves.',
        hash: untried === 'sketching' ? '#stage3/sketch' : '#stage3/procedural',
      });
    }
  }

  if (items.length < 3) {
    const spotDone = Object.values(progress.spotMistakesSolved).filter(Boolean).length;
    if (spotDone < COURSE_TOTALS.spotMistakes) {
      items.push({
        title: 'Catch more traps in Spot the Mistake',
        reason: `${spotDone}/${COURSE_TOTALS.spotMistakes} buggy solutions caught so far.`,
        hash: '#stage3/spot',
      });
    }
  }

  return items.slice(0, 3);
}

const RECOGNISED_PROGRESS_KEYS = [
  'warmupCompleted',
  'stage1LabsVisited',
  'matchChallengeStars',
  'stage2ModulesViewed',
  'fadedExamplesPassed',
  'spotMistakesSolved',
  'wordProblemsSolved',
  'skillStats',
  'missedLog',
  'errorCounts',
];

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64u: string): Uint8Array {
  const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function encodeReportSnapshot(progress: CourseProgressState): string {
  const compact: CourseProgressState = {
    schemaVersion: 1,
    studentName: (progress.studentName ?? '').slice(0, 60),
    warmupCompleted: progress.warmupCompleted,
    stage1LabsVisited: progress.stage1LabsVisited,
    matchChallengeStars: progress.matchChallengeStars,
    stage2ModulesViewed: progress.stage2ModulesViewed,
    fadedExamplesPassed: progress.fadedExamplesPassed,
    spotMistakesSolved: progress.spotMistakesSolved,
    wordProblemsSolved: progress.wordProblemsSolved,
    wordProblemPartsSolved: progress.wordProblemPartsSolved,
    skillStats: progress.skillStats,
    errorCounts: progress.errorCounts,
    missedLog: progress.missedLog.slice(0, 10),
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeReportSnapshot(payload: string): CourseProgressState | null {
  try {
    if (!payload || payload.length > 24000) return null;
    const bytes = base64UrlToBytes(payload);
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    if (!isPlainObject(parsed)) return null;
    if (!RECOGNISED_PROGRESS_KEYS.some((k) => k in parsed)) return null;
    return sanitizeProgress(parsed);
  } catch {
    return null;
  }
}

export function buildTextReportFromProgress(
  progress: CourseProgressState,
  studentName: string
): string {
  const name = studentName.trim() || progress.studentName?.trim() || 'VCE Maths Student';
  const dateStr = new Date().toLocaleString('en-AU', {
    dateStyle: 'medium',
    timeStyle: 'short',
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
    `Student: ${name}   |   Generated: ${dateStr}`,
    `==================================================`,
    `Stage 0 (Foundations Warm-Up): ${warmupDone}/${COURSE_TOTALS.warmupChecks} checks passed`,
    `Stage 1 (Intuition Labs): ${labsDone}/${COURSE_TOTALS.stage1Labs} explored   |   Match-the-Parabola: ${stars}/${COURSE_TOTALS.matchStars} stars`,
    `Stage 2 (Calculation Modules): ${modViewed}/${COURSE_TOTALS.stage2Modules} opened   |   Guided Examples: ${fadedDone}/${COURSE_TOTALS.fadedExamples} passed`,
    `Stage 3 Extras: Spot the Mistake ${spotDone}/${COURSE_TOTALS.spotMistakes}   |   Word Problems ${wordDone}/${COURSE_TOTALS.wordProblems}`,
    ``,
    `PRACTICE SKILL BREAKDOWN:`,
  ];

  (Object.keys(SKILL_DISPLAY_NAMES) as PracticeSkillId[]).forEach((sid) => {
    const st = progress.skillStats[sid];
    const acc = st.attempts > 0 ? `${Math.round((st.correct / st.attempts) * 100)}%` : '—';
    const hb = st.hintBreakdown;
    const hintDetail = hb ? ` (H1:${hb.h1}, H2:${hb.h2}, Sol:${hb.h3})` : '';
    lines.push(
      `- ${SKILL_DISPLAY_NAMES[sid]}: ${st.correct}/${st.attempts} (${acc}), Hints: ${st.hintsUsed}${hintDetail}`
    );
  });

  const topErrors = (Object.entries(progress.errorCounts ?? {}) as [ErrorTag, number][])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  if (topErrors.length > 0) {
    lines.push('', 'TOP ERROR PATTERNS:');
    topErrors.forEach(([tag, n]) => {
      lines.push(`- ${ERROR_TAG_LABELS[tag]}: ${n}`);
    });
  }

  const plan = buildActionPlan(progress);
  if (plan.length > 0) {
    lines.push('', 'NEXT SESSION ACTION PLAN:');
    plan.forEach((p, idx) => {
      lines.push(`${idx + 1}. ${p.title} — ${p.reason}`);
    });
  }

  if (progress.missedLog.length > 0) {
    const shown = Math.min(DEFAULT_TEXT_MISSED, progress.missedLog.length);
    lines.push(
      '',
      `RECENT TRICKY QUESTIONS (Showing ${shown} of ${progress.missedLog.length}):`
    );
    progress.missedLog.slice(0, DEFAULT_TEXT_MISSED).forEach((m, i) => {
      const retryNote = m.eventuallyCorrect ? ' [Self-corrected]' : '';
      lines.push(
        `${i + 1}. [${m.skillLabel}] ${latexToPlainMath(m.promptSummary)} | Answered: "${m.studentAnswer}" | Expected: "${m.expectedAnswer}"${retryNote}`
      );
    });
  }

  return lines.join('\n');
}

export function downloadHtmlReportFromProgress(
  progress: CourseProgressState,
  studentName: string
): void {
  const name = studentName.trim() || progress.studentName?.trim() || 'VCE Maths Student';
  const dateStr = new Date().toLocaleString('en-AU', {
    dateStyle: 'medium',
    timeStyle: 'short',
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
      const hb = st.hintBreakdown;
      const hintDetail = hb ? ` (H1:${hb.h1}, H2:${hb.h2}, Sol:${hb.h3})` : '';
      return `<tr><td>${escapeHtml(SKILL_DISPLAY_NAMES[sid])}</td><td>${st.correct} / ${st.attempts}</td><td>${acc}</td><td>${st.hintsUsed}${escapeHtml(hintDetail)}</td></tr>`;
    })
    .join('');

  const topErrors = (Object.entries(progress.errorCounts ?? {}) as [ErrorTag, number][])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  const errorHtml =
    topErrors.length === 0
      ? ''
      : `<h2>Top Error Patterns</h2><ul>${topErrors
          .map(([tag, n]) => `<li><strong>${escapeHtml(ERROR_TAG_LABELS[tag])}</strong>: ${n}</li>`)
          .join('')}</ul>`;

  const plan = buildActionPlan(progress);
  const planHtml =
    plan.length === 0
      ? ''
      : `<h2>Next Session Action Plan</h2><ol>${plan
          .map((p) => `<li><strong>${escapeHtml(p.title)}</strong> — ${escapeHtml(p.reason)}</li>`)
          .join('')}</ol>`;

  const missedShown = Math.min(DEFAULT_HTML_MISSED, progress.missedLog.length);
  const missedHtml =
    progress.missedLog.length === 0
      ? '<p>No missed practice questions logged yet.</p>'
      : `<p><em>Showing most recent ${missedShown} of ${progress.missedLog.length} entries.</em></p><ul>${progress.missedLog
          .slice(0, DEFAULT_HTML_MISSED)
          .map(
            (m) =>
              `<li><strong>${escapeHtml(m.skillLabel)}</strong> — ${escapeHtml(latexToPlainMath(m.promptSummary))}${m.eventuallyCorrect ? ' <em>(Self-corrected)</em>' : ''}<br/>Student answered: <code>${escapeHtml(m.studentAnswer)}</code> | Expected: <code>${escapeHtml(m.expectedAnswer)}</code>${m.timestamp ? ` <small>(${escapeHtml(m.timestamp)})</small>` : ''}</li>`
          )
          .join('')}</ul>`;

  const html = `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8" />
<title>Quadratics Unlocked Progress Report — ${escapeHtml(name)}</title>
<style>
  @page { margin: 16mm; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 780px; margin: 36px auto; padding: 0 20px; color: #1e293b; line-height: 1.55; }
  h1 { margin-bottom: 4px; }
  .meta { color: #526075; margin-bottom: 24px; }
  .cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 24px; }
  .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 14px; background: #f8fafc; break-inside: avoid; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  th, td { border-bottom: 1px solid #e2e8f0; padding: 9px 10px; text-align: left; }
  th { background: #f1f5f9; }
  li { break-inside: avoid; margin-bottom: 6px; }
  code { background: #f1f5f9; padding: 2px 5px; border-radius: 4px; }
  @media print { button { display: none; } }
</style>
</head>
<body>
  <button onclick="window.print()" style="float:right;padding:8px 14px;cursor:pointer;">Print / Save PDF</button>
  <h1>Quadratics Unlocked — VCE Progress Report</h1>
  <div class="meta">Student: <strong>${escapeHtml(name)}</strong> &bull; Generated: ${escapeHtml(dateStr)}</div>
  <div class="cards">
    <div class="card"><strong>Stage 0 Warm-Up</strong><br/>${warmupDone} / ${COURSE_TOTALS.warmupChecks} prerequisite checks passed</div>
    <div class="card"><strong>Stage 1 Intuition Labs</strong><br/>${labsDone} / ${COURSE_TOTALS.stage1Labs} explored &bull; ${stars} / ${COURSE_TOTALS.matchStars} Target stars</div>
    <div class="card"><strong>Stage 2 Calculation</strong><br/>${modViewed} / ${COURSE_TOTALS.stage2Modules} modules opened &bull; ${fadedDone} / ${COURSE_TOTALS.fadedExamples} guided checks</div>
    <div class="card"><strong>Stage 3 Challenge Extras</strong><br/>Spot the Mistake: ${spotDone}/${COURSE_TOTALS.spotMistakes} &bull; Word Problems: ${wordDone}/${COURSE_TOTALS.wordProblems}</div>
  </div>
  <h2>Practice Skill Accuracy</h2>
  <table>
    <thead><tr><th>Skill Area</th><th>First-Try</th><th>Accuracy</th><th>Hints Used</th></tr></thead>
    <tbody>${skillRows}</tbody>
  </table>
  ${errorHtml}
  ${planHtml}
  <h2>Questions to Review Next Session</h2>
  ${missedHtml}
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug =
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'student';
  a.download = `quadratics-progress-${slug}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function loadProgress(): CourseProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useCourseProgress() {
  const [progress, setProgress] = useState<CourseProgressState>(loadProgress);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      setStorageError(null);
    } catch {
      setStorageError(
        'Local browser storage is unavailable or full — your progress will stay in memory for this tab only. Use Backup (.json) or Download Printable Report before closing.'
      );
    }
  }, [progress]);

  const dismissStorageError = useCallback(() => setStorageError(null), []);

  const setStudentName = useCallback((name: string) => {
    setProgress((prev) => ({
      ...prev,
      studentName: name.slice(0, 60),
    }));
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify({ ...progress, schemaVersion: 1 }, null, 2);
  }, [progress]);

  const importProgressJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed: unknown = JSON.parse(rawJson);
        if (!isPlainObject(parsed)) {
          return { ok: false, error: 'Invalid backup file: expected a JSON object.' };
        }
        if (!RECOGNISED_PROGRESS_KEYS.some((k) => k in parsed)) {
          return {
            ok: false,
            error: 'Invalid backup file: no Quadratics Unlocked progress fields found.',
          };
        }
        setProgress(sanitizeProgress(parsed));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not read JSON backup — make sure the file is valid JSON.' };
      }
    },
    []
  );

  const markWarmupDone = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      warmupCompleted: { ...prev.warmupCompleted, [id]: true },
    }));
  }, []);

  const recordWarmupAttempt = useCallback(
    (id: string, isCorrect: boolean, refresherOpened = false) => {
      setProgress((prev) => {
        const stats = prev.warmupStats ?? {};
        const cur = stats[id] ?? { attempts: 0, failedAttempts: 0, refresherOpened: false };
        return {
          ...prev,
          warmupCompleted: isCorrect ? { ...prev.warmupCompleted, [id]: true } : prev.warmupCompleted,
          warmupStats: {
            ...stats,
            [id]: {
              attempts: cur.attempts + (refresherOpened ? 0 : 1),
              failedAttempts: cur.failedAttempts + (!refresherOpened && !isCorrect ? 1 : 0),
              refresherOpened: cur.refresherOpened || refresherOpened,
            },
          },
        };
      });
    },
    []
  );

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

  const recordFadedEvent = useCallback(
    (fadedId: string, event: 'wrong' | 'hint' | 'solution') => {
      setProgress((prev) => {
        const map = prev.fadedStats ?? {};
        const cur = map[fadedId] ?? {
          attempts: 0,
          failedAttempts: 0,
          hintUsed: false,
          solutionRevealed: false,
        };
        return {
          ...prev,
          fadedStats: {
            ...map,
            [fadedId]: {
              attempts: cur.attempts + (event === 'wrong' ? 1 : 0),
              failedAttempts: cur.failedAttempts + (event === 'wrong' ? 1 : 0),
              hintUsed: cur.hintUsed || event === 'hint',
              solutionRevealed: cur.solutionRevealed || event === 'solution',
            },
          },
        };
      });
    },
    []
  );

  const markSpotMistakeSolved = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      spotMistakesSolved: { ...prev.spotMistakesSolved, [id]: true },
    }));
  }, []);

  const recordSpotWrongPick = useCallback((id: string, lineNumber: number, trapName: string) => {
    setProgress((prev) => {
      const map = prev.spotMistakeStats ?? {};
      const cur = map[id] ?? { wrongLinePicks: [], trapName };
      return {
        ...prev,
        spotMistakeStats: {
          ...map,
          [id]: {
            trapName,
            wrongLinePicks: cur.wrongLinePicks.includes(lineNumber)
              ? cur.wrongLinePicks
              : [...cur.wrongLinePicks, lineNumber],
          },
        },
      };
    });
  }, []);

  const markWordProblemSolved = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      wordProblemsSolved: { ...prev.wordProblemsSolved, [id]: true },
    }));
  }, []);

  const markWordPartSolved = useCallback((partId: string) => {
    setProgress((prev) => ({
      ...prev,
      wordProblemPartsSolved: { ...(prev.wordProblemPartsSolved ?? {}), [partId]: true },
    }));
  }, []);

  const recordPracticeAttempt = useCallback(
    (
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
    ) => {
      setProgress((prev) => {
        const cur = prev.skillStats[skillId];
        const nextErrors = { ...(prev.errorCounts ?? {}) };
        if (!isCorrect && details?.errorTag) {
          nextErrors[details.errorTag] = (nextErrors[details.errorTag] ?? 0) + 1;
        }

        if (details?.isRetry && details.questionId) {
          // Update existing missedLog entry without inflating first-try stats
          const nextMissed = prev.missedLog.map((m) =>
            m.questionId === details.questionId
              ? {
                  ...m,
                  retryCount: (m.retryCount ?? 0) + 1,
                  eventuallyCorrect: m.eventuallyCorrect || isCorrect,
                }
              : m
          );
          const nextStats = {
            ...prev.skillStats,
            [skillId]: {
              ...cur,
              selfCorrected: (cur.selfCorrected ?? 0) + (isCorrect ? 1 : 0),
            },
          };
          return { ...prev, skillStats: nextStats, missedLog: nextMissed, errorCounts: nextErrors };
        }

        const nextStats = {
          ...prev.skillStats,
          [skillId]: {
            ...cur,
            attempts: cur.attempts + 1,
            correct: cur.correct + (isCorrect ? 1 : 0),
            assistedCorrect: (cur.assistedCorrect ?? 0) + (isCorrect && details?.assisted ? 1 : 0),
          },
        };
        const nextMissed =
          !isCorrect && details
            ? [
                {
                  id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  questionId: details.questionId,
                  timestamp: new Date().toLocaleString('en-AU'),
                  skillLabel: SKILL_DISPLAY_NAMES[skillId],
                  promptSummary: details.promptSummary,
                  studentAnswer: details.studentAnswer,
                  expectedAnswer: details.expectedAnswer,
                  errorTag: details.errorTag,
                  retryCount: 0,
                  eventuallyCorrect: false,
                },
                ...prev.missedLog,
              ].slice(0, MAX_MISSED_LOG)
            : prev.missedLog;

        return {
          ...prev,
          skillStats: nextStats,
          missedLog: nextMissed,
          errorCounts: nextErrors,
        };
      });
    },
    []
  );

  const recordHintUsed = useCallback((skillId: PracticeSkillId, level?: 1 | 2 | 3) => {
    setProgress((prev) => {
      const cur = prev.skillStats[skillId];
      const hb = cur.hintBreakdown ?? { h1: 0, h2: 0, h3: 0 };
      const nextHb = level
        ? {
            h1: hb.h1 + (level === 1 ? 1 : 0),
            h2: hb.h2 + (level === 2 ? 1 : 0),
            h3: hb.h3 + (level === 3 ? 1 : 0),
          }
        : hb;
      return {
        ...prev,
        skillStats: {
          ...prev.skillStats,
          [skillId]: {
            ...cur,
            hintsUsed: cur.hintsUsed + 1,
            hintBreakdown: nextHb,
          },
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
    (studentName: string) => buildTextReportFromProgress(progress, studentName),
    [progress]
  );

  const downloadHtmlReport = useCallback(
    (studentName: string) => downloadHtmlReportFromProgress(progress, studentName),
    [progress]
  );

  return {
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
  };
}
