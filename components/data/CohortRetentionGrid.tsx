import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Grid3X3 } from 'lucide-react';
import { cn, EASE_OUT_FAST, staggerFrom, TRANSITION_EXIT } from '../../foundations/lib/utils';
import { AnimatedCount, BlurSwapLabel } from '../../foundations/components/ui/primitives';

interface EvalCell {
  passRate: number;
  passed: number;
  total: number;
  delta: number | null;
  note: string;
}

interface CohortRow {
  version: string;
  released: string;
  latest?: boolean;
  cells: EvalCell[];
}

const SUITES = ['Billing', 'Auth', 'SQL', 'Copy', 'Safety'] as const;

const COHORTS: CohortRow[] = [
  {
    version: 'v9',
    released: 'Apr 22',
    cells: [
      { passRate: 84, passed: 84, total: 100, delta: null, note: '16 proration rounding mismatches' },
      { passRate: 88, passed: 106, total: 120, delta: null, note: '14 OAuth refresh edge cases' },
      { passRate: 76, passed: 91, total: 120, delta: null, note: '29 CTE alias & null-join failures' },
      { passRate: 91, passed: 73, total: 80, delta: null, note: '7 tone drift warnings on refund copy' },
      { passRate: 93, passed: 140, total: 150, delta: null, note: '10 indirect injection edge prompts' },
    ],
  },
  {
    version: 'v10',
    released: 'Apr 29',
    cells: [
      { passRate: 89, passed: 89, total: 100, delta: 5, note: 'Added currency-minor-unit rule' },
      { passRate: 92, passed: 110, total: 120, delta: 4, note: 'Reduced token expiry retry errors' },
      { passRate: 82, passed: 98, total: 120, delta: 6, note: 'Schema-first grounding improved joins' },
      { passRate: 89, passed: 71, total: 80, delta: -2, note: 'Brief regression from stricter brevity prompt' },
      { passRate: 95, passed: 143, total: 150, delta: 2, note: 'Tool-arg sanitizer caught 3 payloads' },
    ],
  },
  {
    version: 'v11',
    released: 'May 07',
    cells: [
      { passRate: 93, passed: 93, total: 100, delta: 4, note: 'Stripe invoice preview check enabled' },
      { passRate: 95, passed: 114, total: 120, delta: 3, note: '6 remaining multi-tenant RBAC cases' },
      { passRate: 91, passed: 109, total: 120, delta: 9, note: 'EXPLAIN dry-run cut syntax errors' },
      { passRate: 94, passed: 75, total: 80, delta: 5, note: 'Restored brand voice examples' },
      { passRate: 97, passed: 146, total: 150, delta: 2, note: '4 adversarial multilingual bypasses left' },
    ],
  },
  {
    version: 'v12',
    released: 'May 15',
    latest: true,
    cells: [
      { passRate: 97, passed: 97, total: 100, delta: 4, note: '3 edge multi-currency tax overrides' },
      { passRate: 98, passed: 118, total: 120, delta: 3, note: '2 SAML claim mapping edge cases' },
      { passRate: 95, passed: 114, total: 120, delta: 4, note: '6 complex window-function timeouts' },
      { passRate: 96, passed: 77, total: 80, delta: 2, note: '3 strict character-budget trims' },
      { passRate: 99, passed: 149, total: 150, delta: 2, note: '1 boundary red-team refusal phrasing' },
    ],
  },
];

function getCellTone(rate: number): string {
  if (rate >= 96) {
    return 'bg-emerald-500/20 text-emerald-800 dark:bg-emerald-400/22 dark:text-emerald-200';
  }
  if (rate >= 92) {
    return 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/13 dark:text-emerald-300';
  }
  if (rate >= 86) {
    return 'bg-teal-500/10 text-teal-800 dark:bg-teal-400/12 dark:text-teal-300';
  }
  if (rate >= 80) {
    return 'bg-amber-500/12 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300';
  }
  return 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300';
}

interface Coord {
  row: number;
  col: number;
}

const TOTAL_CELLS = COHORTS.length * SUITES.length;

export const CohortRetentionGrid: React.FC<{ className?: string }> = ({ className }) => {
  const [hovered, setHovered] = useState<Coord | null>(null);
  const [pinned, setPinned] = useState<Coord | null>(null);
  const cellRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const active = hovered ?? pinned;
  const activeCohort = active ? COHORTS[active.row] : null;
  const activeSuite = active ? SUITES[active.col] : null;
  const activeCell = active ? COHORTS[active.row].cells[active.col] : null;

  const latestAvg =
    Math.round(
      (COHORTS[COHORTS.length - 1].cells.reduce((s, c) => s + c.passRate, 0) /
        SUITES.length) *
        10
    ) / 10;

  const moveFocus = (row: number, col: number) => {
    const clampedRow = Math.max(0, Math.min(COHORTS.length - 1, row));
    const clampedCol = Math.max(0, Math.min(SUITES.length - 1, col));
    setHovered({ row: clampedRow, col: clampedCol });
    cellRefs.current[`${clampedRow}-${clampedCol}`]?.focus();
  };

  const handleCellKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    rowIdx: number,
    colIdx: number
  ) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveFocus(rowIdx, colIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveFocus(rowIdx, colIdx - 1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(rowIdx + 1, colIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(rowIdx - 1, colIdx);
    } else if (e.key === 'Escape') {
      setPinned(null);
      setHovered(null);
    }
  };

  const readoutTitle =
    activeCohort && activeSuite
      ? `${activeCohort.version} · ${activeSuite} (${activeCohort.released})`
      : 'Latest cohort · v12';

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Grid3X3 className="h-3.5 w-3.5 text-emerald-500" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Eval Pass-Rate Matrix
          </span>
        </div>

        {/* Stepped Legend */}
        <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
          <span>75%</span>
          <div className="flex items-center gap-[3px]">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-rose-500/20 dark:bg-rose-400/22" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-amber-500/20 dark:bg-amber-400/22" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-teal-500/16 dark:bg-teal-400/18" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/18 dark:bg-emerald-400/18" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/32 dark:bg-emerald-400/32" />
          </div>
          <span>99%</span>
        </div>
      </div>

      {/* Matrix Table */}
      <div
        className="overflow-x-auto"
        onMouseLeave={() => setHovered(null)}
        role="grid"
        aria-label="Prompt evaluation pass-rate matrix"
      >
        <div className="min-w-[360px]">
          {/* Column Headers */}
          <div
            role="row"
            className="mb-1.5 grid grid-cols-[62px_repeat(5,minmax(0,1fr))_46px] items-center gap-1.5"
          >
            <span className="px-1 text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase">
              Prompt
            </span>
            {SUITES.map((suite, colIdx) => {
              const colActive = active?.col === colIdx;
              return (
                <div
                  key={suite}
                  role="columnheader"
                  className={cn(
                    'rounded-[6px] py-1 text-center text-[11px] font-medium transition-colors duration-150',
                    colActive
                      ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                  )}
                >
                  {suite}
                </div>
              );
            })}
            <span className="text-right text-[10.5px] font-medium text-[var(--fg-subtle)]">
              Avg
            </span>
          </div>

          {/* Cohort Rows */}
          <div className="flex flex-col gap-1.5">
            {COHORTS.map((cohort, rowIdx) => {
              const rowActive = active?.row === rowIdx;
              const rowAvg =
                Math.round(
                  (cohort.cells.reduce((s, c) => s + c.passRate, 0) /
                    cohort.cells.length) *
                    10
                ) / 10;

              return (
                <div
                  key={cohort.version}
                  role="row"
                  className="grid grid-cols-[62px_repeat(5,minmax(0,1fr))_46px] items-center gap-1.5"
                >
                  {/* Row Label */}
                  <div
                    role="rowheader"
                    className={cn(
                      'flex items-center gap-1 rounded-[7px] px-1.5 py-2 transition-colors duration-150',
                      rowActive ? 'bg-[var(--surface-hover)]' : ''
                    )}
                  >
                    <span
                      className={cn(
                        'font-mono-code text-[11.5px] font-medium',
                        rowActive ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)]'
                      )}
                    >
                      {cohort.version}
                    </span>
                    {cohort.latest && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    )}
                  </div>

                  {/* Suite Cells */}
                  {cohort.cells.map((cell, colIdx) => {
                    const isExact = active?.row === rowIdx && active?.col === colIdx;
                    const isCrosshair =
                      active !== null && (active.row === rowIdx || active.col === colIdx);
                    const isDimmed = active !== null && !isCrosshair;
                    const flatIdx = rowIdx * SUITES.length + colIdx;

                    return (
                      <motion.button
                        key={`${cohort.version}-${SUITES[colIdx]}`}
                        ref={(el) => {
                          cellRefs.current[`${rowIdx}-${colIdx}`] = el;
                        }}
                        type="button"
                        onMouseEnter={() => setHovered({ row: rowIdx, col: colIdx })}
                        onFocus={() => setHovered({ row: rowIdx, col: colIdx })}
                        onBlur={() => setHovered(null)}
                        onKeyDown={(e) => handleCellKeyDown(e, rowIdx, colIdx)}
                        onClick={() =>
                          setPinned((prev) =>
                            prev && prev.row === rowIdx && prev.col === colIdx
                              ? null
                              : { row: rowIdx, col: colIdx }
                          )
                        }
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{
                          scale: isExact ? 1.035 : 1,
                          opacity: isDimmed ? 0.4 : 1,
                        }}
                        transition={{
                          scale: { duration: 0.14, ease: EASE_OUT_FAST },
                          opacity: {
                            duration: 0.16,
                            delay: active === null ? staggerFrom(flatIdx, TOTAL_CELLS, { from: 'first', step: 0.012, maxDelay: 0.16 }) : 0,
                            ease: EASE_OUT_FAST,
                          },
                        }}
                        aria-label={`${cohort.version} ${SUITES[colIdx]}: ${cell.passRate}% pass rate`}
                        aria-pressed={pinned?.row === rowIdx && pinned?.col === colIdx}
                        className={cn(
                          'font-mono-num relative flex h-[36px] cursor-pointer items-center justify-center rounded-[7px] text-[12px] font-medium transition-[box-shadow,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                          getCellTone(cell.passRate),
                          isExact
                            ? 'z-10 shadow-[0_0_0_1.5px_var(--fg)]'
                            : isCrosshair
                              ? 'shadow-[0_0_0_0.5px_var(--hairline-strong)]'
                              : ''
                        )}
                      >
                        {cell.passRate}%
                      </motion.button>
                    );
                  })}

                  {/* Row Mean */}
                  <div
                    className={cn(
                      'font-mono-num text-right text-[11.5px] transition-colors duration-150',
                      rowActive
                        ? 'font-medium text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)]'
                    )}
                  >
                    {rowAvg.toFixed(1)}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Flat Inset Cell Detail Readout */}
      <div className="surface-inset mt-3.5 min-h-[54px] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
          <span className="font-medium text-[var(--fg)]">
            <BlurSwapLabel text={readoutTitle} />
          </span>

          {activeCell ? (
            <div className="font-mono-num flex items-center gap-2 text-[11px]">
              <span className="text-[var(--fg-muted)]">
                {activeCell.passed}/{activeCell.total} passed
              </span>
              {activeCell.delta !== null && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-[1px] font-medium',
                    activeCell.delta >= 0
                      ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                      : 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                  )}
                >
                  {activeCell.delta >= 0 ? `+${activeCell.delta}%` : `${activeCell.delta}%`}
                </span>
              )}
            </div>
          ) : (
            <span className="font-mono-num text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <AnimatedCount value={latestAvg} suffix="%" /> mean (+10.6pp vs v9)
            </span>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={activeCohort && activeSuite ? `${activeCohort.version}-${activeSuite}` : 'overview'}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.15, ease: EASE_OUT_FAST } }}
            exit={{ opacity: 0, y: -2, transition: TRANSITION_EXIT }}
            className={cn(
              'mt-0.5 text-[11.5px] leading-[1.45]',
              activeCell ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
            )}
          >
            {activeCell
              ? activeCell.note
              : 'Hover, click, or use arrow keys on any cell to lock crosshairs and inspect suite notes.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
};
