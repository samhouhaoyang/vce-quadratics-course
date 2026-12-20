export type StageId = 'stage0' | 'stage1' | 'stage2' | 'stage3';

export type AnswerType = 'number' | 'roots' | 'coordinate' | 'yesno' | 'choice';

export interface GraphMarker {
  x: number;
  y: number;
  label?: string;
  color?: string;
  kind?: 'turningPoint' | 'yIntercept' | 'xIntercept' | 'point' | 'offCurve';
}

export interface GraphSpec {
  a: number;
  b: number;
  c: number;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  showGhostParent?: boolean;
  showAxisOfSymmetry?: boolean;
  highlightVertex?: boolean;
  highlightYIntercept?: boolean;
  highlightXIntercepts?: boolean;
  extraPoints?: GraphMarker[];
  caption?: string;
  /** Optional linear comparison line y = mx + q */
  linearOverlay?: { m: number; q: number; label?: string };
  xAxisLabel?: string;
  yAxisLabel?: string;
  domainClip?: [number, number];
}

export interface WorkedStep {
  id: string;
  title: string;
  math: string;
  explanation: string;
  why?: string;
  microSteps?: string[];
  trap?: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  subtitle: string;
  badge?: 'VCE Exam 1 (Tech-Free)' | 'CAS Check Tip';
  prompt: string;
  promptMath?: string;
  steps: WorkedStep[];
  graph?: GraphSpec;
  casTip?: string;
  finalAnswerMath: string;
}

export interface AnswerSpec {
  type: AnswerType;
  /** Canonical string used by tests and display */
  canonical: string;
  /** Numeric target for 'number' */
  numberValue?: number;
  /** Exact symbolic representation hint if student enters decimal */
  preferExactNotice?: string;
  /** Numeric roots for 'roots' */
  rootsValues?: number[];
  /** True when equation has no real solutions */
  noRealSolutions?: boolean;
  /** Coordinate pair for 'coordinate' */
  coordinateValue?: [number, number];
  /** Expected yes/no boolean for 'yesno' */
  yesNoValue?: boolean;
  /** Exact option string for 'choice' */
  choiceValue?: string;
  /** Optional diagnostic hints keyed to likely student mistakes */
  diagnostics?: {
    wrongSignRoots?: number[];
    flippedVertexX?: [number, number];
    swappedVertexCoords?: [number, number];
    negativeSquaringMistake?: number;
    wrongDiscriminantSignValue?: number;
    incompleteSingleRootNotice?: string;
  };
}

export interface FadedExample {
  id: string;
  title: string;
  prompt: string;
  promptMath: string;
  givenSteps: { label: string; math: string }[];
  blankPrompt: string;
  answerSpec: AnswerSpec;
  placeholder?: string;
  hint: string;
  solutionMath: string;
  explanation: string;
}

export interface Stage2ModuleData {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  overview: string;
  keyTakeaways: string[];
  examples: WorkedExample[];
  fadedExample: FadedExample;
}

export type PracticeSkillId =
  | 'substitution'
  | 'factorising'
  | 'completingSquare'
  | 'discriminantFormula'
  | 'sketching';

export interface GeneratedQuestion {
  id: string;
  skillId: PracticeSkillId;
  skillLabel: string;
  tag: string;
  prompt: string;
  promptMath: string;
  answerSpec: AnswerSpec;
  placeholder?: string;
  hint1: string;
  hint2: string;
  steps: WorkedStep[];
  finalAnswerMath: string;
  graph?: GraphSpec;
  /** Sketching-specific ground truth */
  sketchTruth?: {
    a: number;
    b: number;
    c: number;
    h: number;
    k: number;
    yIntercept: number;
    xIntercepts: number[];
  };
}

export type ErrorTag =
  | 'negative_squaring'
  | 'discriminant_sign'
  | 'flipped_vertex_x'
  | 'swapped_coords'
  | 'wrong_sign_roots'
  | 'missing_second_root'
  | 'no_real_confusion'
  | 'format_parse'
  | 'sketch_tp'
  | 'sketch_yint'
  | 'sketch_xint'
  | 'other';

export interface AnswerCheckResult {
  isCorrect: boolean;
  feedback: string;
  tone: 'success' | 'warning' | 'error';
  errorTag?: ErrorTag;
}

export interface WarmupCheckItem {
  id: string;
  number: number;
  title: string;
  skillTag: string;
  questionPrompt: string;
  questionMath?: string;
  answerSpec: AnswerSpec;
  placeholder?: string;
  choices?: string[];
  trapAlert: string;
  refresherTitle: string;
  refresherSummary: string;
  miniExamples: {
    label: string;
    steps: string[];
  }[];
}

export interface SpotMistakeItem {
  id: string;
  title: string;
  topic: string;
  problemMath: string;
  lines: {
    lineNumber: number;
    math: string;
    note?: string;
  }[];
  buggyLineNumber: number;
  whyWrong: string;
  trapName: string;
  correctedSteps: WorkedStep[];
  finalAnswerMath: string;
}

export interface WordProblemPart {
  id: string;
  prompt: string;
  answerSpec: AnswerSpec;
  placeholder?: string;
  hint: string;
  steps: WorkedStep[];
  finalAnswerMath: string;
}

export interface WordProblemItem {
  id: string;
  title: string;
  contextTag: string;
  story: string;
  equationMath: string;
  variableMeaning: string;
  graph: GraphSpec;
  parts: WordProblemPart[];
}

export interface SkillProgressStats {
  attempts: number;
  correct: number;
  hintsUsed: number;
  hintBreakdown?: { h1: number; h2: number; h3: number };
  assistedCorrect?: number;
  selfCorrected?: number;
}

export interface MissedQuestionLog {
  id: string;
  questionId?: string;
  timestamp: string;
  skillLabel: string;
  promptSummary: string;
  studentAnswer: string;
  expectedAnswer: string;
  errorTag?: ErrorTag;
  retryCount?: number;
  eventuallyCorrect?: boolean;
  source?: string;
}

export interface CourseProgressState {
  schemaVersion?: number;
  studentName?: string;
  warmupCompleted: Record<string, boolean>;
  stage1LabsVisited: Record<string, boolean>;
  matchChallengeStars: Record<string, boolean>;
  stage2ModulesViewed: Record<string, boolean>;
  fadedExamplesPassed: Record<string, boolean>;
  spotMistakesSolved: Record<string, boolean>;
  wordProblemsSolved: Record<string, boolean>;
  wordProblemPartsSolved?: Record<string, boolean>;
  skillStats: Record<PracticeSkillId, SkillProgressStats>;
  missedLog: MissedQuestionLog[];
  errorCounts?: Partial<Record<ErrorTag, number>>;
  warmupStats?: Record<
    string,
    { attempts: number; failedAttempts: number; refresherOpened: boolean }
  >;
  fadedStats?: Record<
    string,
    { attempts: number; failedAttempts: number; hintUsed: boolean; solutionRevealed: boolean }
  >;
  spotMistakeStats?: Record<
    string,
    { wrongLinePicks: number[]; trapName: string }
  >;
}
