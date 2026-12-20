// @vitest-environment jsdom
import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MathInputBar } from '../common/MathInputBar';
import { SvgParabolaGraph } from '../common/SvgParabolaGraph';
import { Stage0Warmup } from '../stage0/Stage0Warmup';
import { ProgressReportModal } from '../stage3/ProgressReportModal';
import { sanitizeProgress } from '../../hooks/useCourseProgress';

afterEach(() => {
  cleanup();
});

describe('MathInputBar component', () => {
  it('filters symbol chips by inputMode, previews KaTeX, and submits on Enter', () => {
    const onSubmit = vi.fn();
    const Wrapper: React.FC = () => {
      const [val, setVal] = useState('');
      return (
        <MathInputBar
          value={val}
          onChange={setVal}
          onSubmit={onSubmit}
          inputMode="number"
        />
      );
    };
    const { container } = render(<Wrapper />);

    expect(screen.getByRole('button', { name: '-' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '/' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '±' })).toBeNull();
    expect(screen.queryByRole('button', { name: '√' })).toBeNull();

    const input = screen.getByLabelText('Mathematical answer input');
    fireEvent.change(input, { target: { value: '2+√5' } });
    expect(container.querySelector('.katex')).not.toBeNull();

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe('Stage0Warmup component', () => {
  it('renders 12 checks, marks Check 1 passed on 5, and auto-opens refresher on wrong Check 2', () => {
    const Wrapper: React.FC = () => {
      const [done, setDone] = useState<Record<string, boolean>>({});
      return (
        <Stage0Warmup
          completedMap={done}
          onMarkDone={(id) => setDone((prev) => ({ ...prev, [id]: true }))}
          onGoToStage1={() => {}}
        />
      );
    };
    const { container } = render(<Wrapper />);
    expect(container.querySelectorAll('[id^="warmup-check-"]').length).toBe(12);

    const check1 = container.querySelector('#warmup-check-1') as HTMLElement;
    fireEvent.change(within(check1).getByLabelText('Mathematical answer input'), {
      target: { value: '5' },
    });
    fireEvent.click(within(check1).getByRole('button', { name: 'Check Answer' }));
    expect(within(check1).getByText(/Passed/)).toBeTruthy();

    const check2 = container.querySelector('#warmup-check-2') as HTMLElement;
    fireEvent.change(within(check2).getByLabelText('Mathematical answer input'), {
      target: { value: '-1' },
    });
    fireEvent.click(within(check2).getByRole('button', { name: 'Check Answer' }));
    expect(within(check2).getByText(/Hide Step-by-Step Refresher/)).toBeTruthy();
  });
});

describe('ProgressReportModal component', () => {
  it('supports 2-step reset confirmation, Escape close, Action Plan link, and invalid JSON restore', async () => {
    const onClose = vi.fn();
    const onResetProgress = vi.fn();
    const onNavigateHash = vi.fn();
    const onImportJson = vi.fn(() => ({
      ok: false,
      error: 'Could not read JSON backup — make sure the file is valid JSON.',
    }));

    const progress = sanitizeProgress({
      studentName: 'Sam',
      errorCounts: { flipped_vertex_x: 3 },
    });

    const { container } = render(
      <ProgressReportModal
        open
        onClose={onClose}
        progress={progress}
        onNavigateHash={onNavigateHash}
        onImportJson={onImportJson}
        buildTextReport={() => 'SUMMARY TEXT'}
        onDownloadHtml={() => {}}
        onResetProgress={onResetProgress}
      />
    );

    // 2-step reset confirmation
    fireEvent.click(screen.getByRole('button', { name: /Reset Progress/i }));
    expect(onResetProgress).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Wipe/i }));
    expect(onResetProgress).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    // Action Plan deep link
    const goButtons = screen.getAllByRole('button', { name: /Go →/i });
    expect(goButtons.length).toBeGreaterThan(0);
    fireEvent.click(goButtons[0]);
    expect(onNavigateHash).toHaveBeenCalled();

    // Invalid JSON restore shows friendly error without throwing
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const badFile = new File(['{not valid json'], 'bad.json', { type: 'application/json' });
    Object.defineProperty(badFile, 'text', { value: async () => '{not valid json' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.getByText(/Could not read JSON backup/)).toBeTruthy();
    });

    // Escape closes dialog
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});

describe('SvgParabolaGraph component', () => {
  it('renders custom axis labels and domainClip legend', () => {
    const { container } = render(
      <SvgParabolaGraph
        a={-5}
        b={10}
        c={15}
        xMin={-1}
        xMax={4}
        yMin={-2}
        yMax={22}
        xAxisLabel="t (s)"
        yAxisLabel="h (m)"
        domainClip={[0, 3]}
      />
    );
    const svg = container.querySelector('svg.svg-graph')!;
    expect(svg.textContent).toContain('t (s)');
    expect(svg.textContent).toContain('h (m)');
    expect(container.textContent).toContain('Domain: [0, 3]');
  });
});
