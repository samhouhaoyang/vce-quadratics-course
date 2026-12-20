import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, SearchX, XCircle } from 'lucide-react';
import { SPOT_MISTAKE_ITEMS } from '../../data/spotMistakeData';
import { MathDisplay, RichMathText } from '../common/MathText';

interface SpotTheMistakePanelProps {
  solvedMap: Record<string, boolean>;
  onMarkSolved: (id: string) => void;
  onWrongPick?: (id: string, lineNumber: number, trapName: string) => void;
}

export const SpotTheMistakePanel: React.FC<SpotTheMistakePanelProps> = ({
  solvedMap,
  onMarkSolved,
  onWrongPick,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [pickedLine, setPickedLine] = useState<Record<string, number | null>>({});

  const item = SPOT_MISTAKE_ITEMS[selectedIdx];
  const chosenLine = pickedLine[item.id] ?? null;
  const isCorrect = chosenLine === item.buggyLineNumber;
  const solvedCount = SPOT_MISTAKE_ITEMS.filter((s) => solvedMap[s.id]).length;

  const handlePick = (lineNum: number) => {
    setPickedLine((prev) => ({ ...prev, [item.id]: lineNum }));
    if (lineNum === item.buggyLineNumber) {
      onMarkSolved(item.id);
    } else {
      onWrongPick?.(item.id, lineNum, item.trapName);
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
        <div>
          <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 800 }}>
            Spot the Mistake — Find the First Buggy Step
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' }}>
            Training your eye to catch classic VCE slips boosts your exam marks faster than almost
            anything else. Click the <strong>first line</strong> where a maths mistake happens.
          </p>
        </div>
        <span className="badge badge-green">
          {solvedCount} / {SPOT_MISTAKE_ITEMS.length} Caught
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
        {SPOT_MISTAKE_ITEMS.map((sm, idx) => (
          <button
            key={sm.id}
            type="button"
            className="symbol-chip"
            style={{
              background:
                idx === selectedIdx
                  ? 'var(--ink-primary)'
                  : solvedMap[sm.id]
                    ? 'var(--success-bg)'
                    : '#fff',
              color:
                idx === selectedIdx
                  ? '#fff'
                  : solvedMap[sm.id]
                    ? 'var(--success-ink)'
                    : 'var(--ink-primary)',
            }}
            onClick={() => setSelectedIdx(idx)}
          >
            #{idx + 1} {solvedMap[sm.id] ? '✓' : ''}
          </button>
        ))}
      </div>

      <div className="card-subtle" style={{ marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong>{item.title}</strong>
          <span className="badge badge-blue">{item.topic}</span>
        </div>
        <MathDisplay math={item.problemMath} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
        {item.lines.map((ln) => {
          const pickedThis = chosenLine === ln.lineNumber;
          const cls = pickedThis
            ? isCorrect
              ? 'mistake-line selected-right'
              : 'mistake-line selected-wrong'
            : 'mistake-line';

          return (
            <button
              key={ln.lineNumber}
              type="button"
              className={cls}
              onClick={() => handlePick(ln.lineNumber)}
            >
              <span className="badge" style={{ background: 'var(--bg-muted)', color: 'var(--ink-primary)' }}>
                Line {ln.lineNumber}
              </span>
              <div style={{ flex: 1 }}>
                <MathDisplay math={ln.math} />
              </div>
              <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                Tap if wrong
              </span>
            </button>
          );
        })}
      </div>

      {chosenLine !== null && !isCorrect && (
        <div className="feedback-box warning">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
            <XCircle size={16} /> Line {chosenLine} is actually valid algebra — look closely at another line!
          </div>
        </div>
      )}

      {isCorrect && (
        <div className="feedback-box success">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '6px' }}>
            <CheckCircle2 size={16} /> Nice catch! Trap identified: {item.trapName}
          </div>
          <div style={{ fontSize: '13.5px', marginBottom: '10px' }}>
            <RichMathText text={item.whyWrong} />
          </div>

          <div className="card" style={{ padding: '12px 14px', background: '#fff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '8px', color: 'var(--ink-primary)' }}>
              <SearchX size={15} /> Corrected Working:
            </div>
            {item.correctedSteps.map((st) => (
              <div key={st.id} style={{ marginBottom: '8px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--accent-primary)' }}>
                  {st.title}
                </div>
                <MathDisplay math={st.math} />
                <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
                  <RichMathText text={st.explanation} />
                </div>
              </div>
            ))}
            <div style={{ fontWeight: 700, color: 'var(--success-ink)' }}>
              Correct Answer: <MathDisplay math={item.finalAnswerMath} />
            </div>
          </div>

          {selectedIdx < SPOT_MISTAKE_ITEMS.length - 1 && (
            <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setSelectedIdx((i) => Math.min(SPOT_MISTAKE_ITEMS.length - 1, i + 1))}
              >
                Next Mistake <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
