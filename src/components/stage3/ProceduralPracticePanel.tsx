import React, { useState } from 'react';
import { Lightbulb, RefreshCw } from 'lucide-react';
import { checkAnswer } from '../../math/answerParser';
import { latexToPlainMath } from '../../math/format';
import { generateQuestionForSkill } from '../../math/generators';
import { AnswerCheckResult, ErrorTag, GeneratedQuestion, PracticeSkillId } from '../../types/course';
import { MathInputBar } from '../common/MathInputBar';
import { MathDisplay, RichMathText } from '../common/MathText';
import { StepByStepExample } from '../common/StepByStepExample';

interface ProceduralPracticePanelProps {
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
}

const SKILLS: { id: Exclude<PracticeSkillId, 'sketching'>; label: string }[] = [
  { id: 'substitution', label: 'Substitution & Point Check' },
  { id: 'factorising', label: 'Factorising & NFL' },
  { id: 'completingSquare', label: 'Completing the Square' },
  { id: 'discriminantFormula', label: 'Discriminant & Formula' },
];

export const ProceduralPracticePanel: React.FC<ProceduralPracticePanelProps> = ({
  onRecordAttempt,
  onRecordHint,
}) => {
  const [skillId, setSkillId] = useState<Exclude<PracticeSkillId, 'sketching'>>('substitution');
  const [question, setQuestion] = useState<GeneratedQuestion>(() =>
    generateQuestionForSkill('substitution')
  );
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AnswerCheckResult | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [autoHinted, setAutoHinted] = useState(false);
  const [hasRecordedCurrent, setHasRecordedCurrent] = useState(false);

  const loadNewQuestion = (targetSkill: Exclude<PracticeSkillId, 'sketching'>) => {
    setSkillId(targetSkill);
    setQuestion(generateQuestionForSkill(targetSkill));
    setInput('');
    setResult(null);
    setHintLevel(0);
    setWrongCount(0);
    setAutoHinted(false);
    setHasRecordedCurrent(false);
  };

  const inputMode: 'number' | 'coordinate' | 'roots' =
    question.answerSpec.type === 'coordinate'
      ? 'coordinate'
      : question.answerSpec.type === 'number'
        ? 'number'
        : 'roots';

  const handleCheck = () => {
    const res = checkAnswer(input, question.answerSpec);
    setResult(res);
    const isUnparseable =
      res.errorTag === 'format_parse' ||
      (res.tone === 'warning' &&
        (res.feedback.startsWith('Could not') || res.feedback.startsWith('Enter a coordinate')));
    if (input.trim() && !isUnparseable) {
      const isRetry = hasRecordedCurrent;
      onRecordAttempt(skillId, res.isCorrect, {
        promptSummary: `${question.tag}: ${latexToPlainMath(question.promptMath)}`,
        studentAnswer: input.trim(),
        expectedAnswer: question.answerSpec.canonical,
        questionId: question.id,
        errorTag: res.isCorrect ? undefined : res.errorTag ?? 'other',
        assisted: hintLevel >= 3,
        isRetry,
      });
      if (!hasRecordedCurrent) setHasRecordedCurrent(true);

      if (!res.isCorrect) {
        const nextWrong = wrongCount + 1;
        setWrongCount(nextWrong);
        if (nextWrong >= 2 && hintLevel === 0) {
          setHintLevel(1);
          setAutoHinted(true);
          onRecordHint(skillId, 1);
        }
      }
    }
  };

  const advanceHint = () => {
    if (hintLevel < 3) {
      const nextLevel = Math.min(3, hintLevel + 1) as 1 | 2 | 3;
      if (!result?.isCorrect) {
        onRecordHint(skillId, nextLevel);
      }
      setHintLevel(nextLevel);
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
        <div>
          <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 800 }}>
            Infinite Procedural Generator ("Try Another Like This")
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' }}>
            Practise any skill as many times as you want. Every generated question includes smart
            diagnostic error detection, a 3-stage hint ladder, and full zero-jump worked steps.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => loadNewQuestion(skillId)}
        >
          <RefreshCw size={14} /> Try Another Like This
        </button>
      </div>

      <div className="subtab-bar">
        {SKILLS.map((sk) => (
          <button
            key={sk.id}
            type="button"
            className={`subtab-btn ${skillId === sk.id ? 'active' : ''}`}
            onClick={() => loadNewQuestion(sk.id)}
          >
            {sk.label}
          </button>
        ))}
      </div>

      <div className="card-subtle" style={{ marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
          <span className="badge badge-blue">{question.skillLabel}</span>
          <span className="badge badge-purple">{question.tag}</span>
        </div>
        <div style={{ fontSize: '15px', fontWeight: 600 }}>
          <RichMathText text={question.prompt} />
        </div>
        <MathDisplay math={question.promptMath} />
      </div>

      {question.answerSpec.type === 'yesno' ? (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          {['Yes', 'No'].map((opt) => (
            <button
              key={opt}
              type="button"
              className={`choice-btn ${input === opt ? 'selected' : ''}`}
              style={{ width: '130px', textAlign: 'center' }}
              onClick={() => {
                setInput(opt);
                const res = checkAnswer(opt, question.answerSpec);
                setResult(res);
                if (!hasRecordedCurrent) {
                  onRecordAttempt(skillId, res.isCorrect, {
                    promptSummary: `${question.tag}: ${question.prompt} (${latexToPlainMath(question.promptMath)})`,
                    studentAnswer: opt,
                    expectedAnswer: question.answerSpec.canonical,
                  });
                  setHasRecordedCurrent(true);
                }
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      ) : (
        <MathInputBar
          value={input}
          inputMode={inputMode}
          onChange={(val) => {
            setInput(val);
            if (result) setResult(null);
          }}
          onSubmit={handleCheck}
          placeholder={question.placeholder}
          showNoSolutionChip={
            question.skillId === 'discriminantFormula' && question.answerSpec.type === 'roots'
          }
        />
      )}

      {result && (
        <div className={`feedback-box ${result.tone}`}>
          <RichMathText text={result.feedback} />
          {result.isCorrect && wrongCount > 0 && (
            <div style={{ marginTop: '4px', fontWeight: 700 }}>
              Great recovery — spotting your own slip is how VCE exam marks stick!
            </div>
          )}
        </div>
      )}

      {/* 3-Stage Hint Ladder */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px' }}>
        {hintLevel < 3 && (
          <button type="button" className="btn-secondary" onClick={advanceHint}>
            <Lightbulb size={14} />
            {hintLevel === 0
              ? 'Hint 1: Direction'
              : hintLevel === 1
                ? 'Hint 2: First Setup Step'
                : 'Hint 3: Show Full Worked Solution'}
          </button>
        )}

        {(result?.isCorrect || hintLevel >= 3) && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => loadNewQuestion(skillId)}
          >
            <RefreshCw size={14} /> Next Generated Question
          </button>
        )}
      </div>

      {hintLevel >= 1 && (
        <div className="drawer-box why" style={{ marginTop: '12px' }}>
          <strong>{autoHinted ? 'Hint 1 — Opened automatically after 2 tries: ' : 'Hint 1 (Direction): '}</strong>
          <RichMathText text={question.hint1} />
        </div>
      )}

      {hintLevel >= 2 && (
        <div className="drawer-box micro" style={{ marginTop: '10px' }}>
          <strong>Hint 2 (Setup): </strong>
          <RichMathText text={question.hint2} />
        </div>
      )}

      {(hintLevel >= 3 || result?.isCorrect) && (
        <div style={{ marginTop: '16px' }}>
          <StepByStepExample
            key={question.id}
            initialRevealAll
            example={{
              id: `sol-${question.id}`,
              title: 'Full Step-by-Step Solution & Graph',
              subtitle: 'Open Why? or Micro-steps on any step below.',
              prompt: question.prompt,
              promptMath: question.promptMath,
              steps: question.steps,
              graph: question.graph,
              finalAnswerMath: question.finalAnswerMath,
            }}
          />
        </div>
      )}
    </div>
  );
};
