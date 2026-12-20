import React, { useState } from 'react';
import { CheckCircle2, Lightbulb } from 'lucide-react';
import { WORD_PROBLEMS } from '../../data/wordProblemsData';
import { checkAnswer } from '../../math/answerParser';
import { AnswerCheckResult } from '../../types/course';
import { MathInputBar } from '../common/MathInputBar';
import { MathDisplay, RichMathText } from '../common/MathText';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';

interface WordProblemsPanelProps {
  solvedMap: Record<string, boolean>;
  partsSolvedMap?: Record<string, boolean>;
  onMarkSolved: (id: string) => void;
  onMarkPartSolved?: (partId: string) => void;
}

export const WordProblemsPanel: React.FC<WordProblemsPanelProps> = ({
  solvedMap,
  partsSolvedMap = {},
  onMarkSolved,
  onMarkPartSolved,
}) => {
  const [idx, setIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, AnswerCheckResult>>({});
  const [wrongCounts, setWrongCounts] = useState<Record<string, number>>({});
  const [autoHinted, setAutoHinted] = useState<Record<string, boolean>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [solutionsOpen, setSolutionsOpen] = useState<Record<string, boolean>>({});

  const problem = WORD_PROBLEMS[idx];
  const solvedCount = WORD_PROBLEMS.filter((wp) => solvedMap[wp.id]).length;
  const revealGraphAnswers =
    !!solvedMap[problem.id] ||
    problem.parts.every((p) => results[p.id]?.isCorrect || partsSolvedMap[p.id]) ||
    problem.parts.some((p) => solutionsOpen[p.id]);

  const handleCheckPart = (partId: string) => {
    const part = problem.parts.find((p) => p.id === partId);
    if (!part) return;
    const raw = inputs[partId] ?? '';
    const res = checkAnswer(raw, part.answerSpec);
    const nextResults = { ...results, [partId]: res };
    setResults(nextResults);

    if (res.isCorrect) {
      onMarkPartSolved?.(partId);
    } else if (raw.trim()) {
      const nextWrong = (wrongCounts[partId] ?? 0) + 1;
      setWrongCounts((prev) => ({ ...prev, [partId]: nextWrong }));
      if (nextWrong >= 2 && !hintsOpen[partId]) {
        setHintsOpen((prev) => ({ ...prev, [partId]: true }));
        setAutoHinted((prev) => ({ ...prev, [partId]: true }));
      }
    }

    const allPartsDone = problem.parts.every((p) =>
      p.id === partId ? res.isCorrect : nextResults[p.id]?.isCorrect || partsSolvedMap[p.id]
    );
    if (allPartsDone) {
      onMarkSolved(problem.id);
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
        <div>
          <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 800 }}>
            VCE-Style Applications & Word Problems
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' }}>
            Apply turning points and intercepts to real-world Australian scenarios.
          </p>
        </div>
        <span className="badge badge-green">
          {solvedCount} / {WORD_PROBLEMS.length} Problems Completed
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
        {WORD_PROBLEMS.map((wp, i) => (
          <button
            key={wp.id}
            type="button"
            className={`choice-btn ${i === idx ? 'selected' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => setIdx(i)}
          >
            {solvedMap[wp.id] ? '✓ ' : ''}
            {wp.title}
          </button>
        ))}
      </div>

      <div className="grid-asymmetric">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="card-subtle">
            <span className="badge badge-purple">{problem.contextTag}</span>
            <h4 style={{ margin: '8px 0 6px', fontSize: '16px' }}>{problem.title}</h4>
            <p style={{ margin: '0 0 8px', fontSize: '14px' }}>
              <RichMathText text={problem.story} />
            </p>
            <MathDisplay math={problem.equationMath} />
            <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
              <RichMathText text={problem.variableMeaning} />
            </div>
          </div>

          {problem.parts.map((part, pIdx) => {
            const res = results[part.id];
            const isPartSolved = !!res?.isCorrect || !!partsSolvedMap[part.id];
            return (
              <div key={part.id} className="step-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span className="step-num-badge">Part {String.fromCharCode(65 + pIdx)}</span>
                  {isPartSolved && (
                    <span className="badge badge-green">
                      <CheckCircle2 size={13} /> Solved
                    </span>
                  )}
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 600 }}>
                  <RichMathText text={part.prompt} />
                </p>

                <MathInputBar
                  value={inputs[part.id] ?? ''}
                  inputMode="number"
                  onChange={(val) => {
                    setInputs((prev) => ({ ...prev, [part.id]: val }));
                    if (results[part.id]) {
                      setResults((prev) => {
                        const copy = { ...prev };
                        delete copy[part.id];
                        return copy;
                      });
                    }
                  }}
                  onSubmit={() => handleCheckPart(part.id)}
                  placeholder={part.placeholder}
                />

                {res && (
                  <div className={`feedback-box ${res.tone}`}>
                    <RichMathText text={res.feedback} />
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setHintsOpen((prev) => ({ ...prev, [part.id]: !prev[part.id] }))}
                  >
                    <Lightbulb size={14} /> {hintsOpen[part.id] ? 'Hide Hint' : 'Hint'}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() =>
                      setSolutionsOpen((prev) => ({ ...prev, [part.id]: !prev[part.id] }))
                    }
                  >
                    {solutionsOpen[part.id] ? 'Hide Steps' : 'Show Working'}
                  </button>
                </div>

                {hintsOpen[part.id] && (
                  <div className="drawer-box why" style={{ marginTop: '8px' }}>
                    <strong>{autoHinted[part.id] ? 'Auto-Hint (after 2 tries): ' : 'Hint: '}</strong>
                    <RichMathText text={part.hint} />
                  </div>
                )}

                {solutionsOpen[part.id] && (
                  <div className="drawer-box micro" style={{ marginTop: '8px' }}>
                    {part.steps.map((st) => (
                      <div key={st.id} style={{ marginBottom: '6px' }}>
                        <strong>{st.title}</strong>
                        <MathDisplay math={st.math} />
                        <div>
                          <RichMathText text={st.explanation} />
                        </div>
                        {st.microSteps && st.microSteps.length > 0 && (
                          <ol className="micro-list">
                            {st.microSteps.map((ms, mIdx) => (
                              <li key={mIdx}>
                                <RichMathText text={ms} />
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    ))}
                    <div style={{ marginTop: '6px', fontWeight: 700 }}>
                      Answer: <MathDisplay math={part.finalAnswerMath} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div>
          <SvgParabolaGraph
            a={problem.graph.a}
            b={problem.graph.b}
            c={problem.graph.c}
            xMin={problem.graph.xMin}
            xMax={problem.graph.xMax}
            yMin={problem.graph.yMin}
            yMax={problem.graph.yMax}
            xAxisLabel={problem.graph.xAxisLabel}
            yAxisLabel={problem.graph.yAxisLabel}
            domainClip={problem.graph.domainClip}
            highlightVertex={revealGraphAnswers && problem.graph.highlightVertex}
            highlightYIntercept={revealGraphAnswers && problem.graph.highlightYIntercept}
            highlightXIntercepts={revealGraphAnswers && problem.graph.highlightXIntercepts}
            extraPoints={revealGraphAnswers ? problem.graph.extraPoints : []}
            caption={
              revealGraphAnswers
                ? problem.graph.caption
                : 'Use the equation to compute the key values — markers appear once solved or when working is shown.'
            }
          />
        </div>
      </div>
    </div>
  );
};
