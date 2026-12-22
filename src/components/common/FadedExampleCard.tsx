import React, { useState } from 'react';
import { CheckCircle2, Lightbulb } from 'lucide-react';
import { checkAnswer } from '../../math/answerParser';
import { AnswerCheckResult, FadedExample } from '../../types/course';
import { MathInputBar } from './MathInputBar';
import { MathDisplay, RichMathText } from './MathText';

interface FadedExampleCardProps {
  faded: FadedExample;
  passed: boolean;
  onPass: (id: string) => void;
  onFadedEvent?: (id: string, event: 'wrong' | 'hint' | 'solution') => void;
}

export const FadedExampleCard: React.FC<FadedExampleCardProps> = ({
  faded,
  passed,
  onPass,
  onFadedEvent,
}) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AnswerCheckResult | null>(null);
  const [wrongCount, setWrongCount] = useState(0);
  const [autoHinted, setAutoHinted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const inputMode: 'number' | 'coordinate' | 'roots' =
    faded.answerSpec.type === 'coordinate'
      ? 'coordinate'
      : faded.answerSpec.type === 'number'
        ? 'number'
        : 'roots';

  const handleCheck = () => {
    const res = checkAnswer(input, faded.answerSpec);
    setResult(res);
    if (res.isCorrect) {
      onPass(faded.id);
    } else if (input.trim()) {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      onFadedEvent?.(faded.id, 'wrong');
      if (nextWrong >= 2 && !showHint) {
        setShowHint(true);
        setAutoHinted(true);
        onFadedEvent?.(faded.id, 'hint');
      }
    }
  };

  return (
    <div
      className="card"
      style={{
        borderWidth: '1.5px',
        borderColor: passed ? 'var(--success-border)' : 'var(--accent-primary-border)',
        background: 'linear-gradient(180deg, #F8FAFF 0%, #FFFFFF 100%)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          marginBottom: '10px',
        }}
      >
        <div>
          <span className="badge badge-blue">Your Turn — Guided Faded Example</span>
          <h4 style={{ margin: '6px 0 0', fontSize: '16px', fontWeight: 700 }}>{faded.title}</h4>
        </div>
        {passed && (
          <span className="badge badge-green">
            <CheckCircle2 size={14} /> Completed
          </span>
        )}
      </div>

      <div className="card-subtle" style={{ marginBottom: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: 600 }}>
          <RichMathText text={faded.prompt} />
        </div>
        <MathDisplay math={faded.promptMath} />
      </div>

      <div className="step-list" style={{ marginBottom: '14px' }}>
        {faded.givenSteps.map((gs, idx) => (
          <div key={idx} className="step-item" style={{ padding: '10px 14px' }}>
            <div className="step-num-badge">{gs.label}</div>
            <MathDisplay math={gs.math} />
          </div>
        ))}

        <div
          className="step-item"
          style={{
            borderColor: 'var(--accent-primary)',
            background: '#FFFFFF',
          }}
        >
          <div className="step-num-badge">Complete This Step</div>
          <p style={{ margin: '4px 0 10px', fontSize: '14px', fontWeight: 600 }}>
            <RichMathText text={faded.blankPrompt} />
          </p>
          <MathInputBar
            value={input}
            inputMode={inputMode}
            onChange={(val) => {
              setInput(val);
              if (result) setResult(null);
            }}
            onSubmit={handleCheck}
            placeholder={faded.placeholder ?? 'Enter your answer...'}
            showNoSolutionChip={faded.answerSpec.noRealSolutions}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            if (!showHint) onFadedEvent?.(faded.id, 'hint');
            setShowHint((h) => !h);
          }}
        >
          <Lightbulb size={14} />
          {showHint ? 'Hide Hint' : 'Need a Hint?'}
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            if (!showSolution) onFadedEvent?.(faded.id, 'solution');
            setShowSolution((s) => !s);
          }}
        >
          {showSolution ? 'Hide Solution' : 'Reveal Full Solution'}
        </button>
      </div>

      {showHint && (
        <div className="drawer-box why" style={{ marginTop: '10px' }}>
          <strong>{autoHinted ? 'Auto-Hint (after 2 tries): ' : 'Hint: '}</strong>
          <RichMathText text={faded.hint} />
        </div>
      )}

      {result && (
        <div className={`feedback-box ${result.tone}`}>
          <RichMathText text={result.feedback} />
          {result.isCorrect && wrongCount > 0 && (
            <div style={{ marginTop: '4px', fontWeight: 700 }}>
              Great recovery — sticking with it locked that step in!
            </div>
          )}
        </div>
      )}

      {showSolution && (
        <div className="drawer-box micro" style={{ marginTop: '10px' }}>
          <strong>Worked Step Solution:</strong>
          <MathDisplay math={faded.solutionMath} />
          <RichMathText text={faded.explanation} />
        </div>
      )}
    </div>
  );
};
