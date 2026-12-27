import React, { useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_ZERO_BOUNCE } from '../../foundations/lib/utils';
import { AnimatedCost, FoldPanel } from '../../foundations/components/ui/primitives';

type SortKey = 'passRate' | 'p95LatencySec' | 'avgCost';
type SortDirection = 'asc' | 'desc';

interface ModelEvalRow {
  id: string;
  model: string;
  provider: string;
  contextWindow: string;
  passRate: number; // percentage 0..100
  p95LatencySec: number; // seconds
  avgCost: number; // USD per run
  avgTurns: number;
  passNote: string;
  failureNote: string;
}

const EVAL_ROWS: ModelEvalRow[] = [
  {
    id: 'opus-5-5',
    model: 'Opus 5.5',
    provider: 'Anthropic',
    contextWindow: '200k ctx',
    passRate: 94.2,
    p95LatencySec: 4.8,
    avgCost: 0.18,
    avgTurns: 4.1,
    passNote:
      'Resolved multi-file race condition in worker queue and generated 6 deterministic property tests without hints.',
    failureNote:
      '1 of 20 runs hit turn budget on a deeply nested monorepo AST migration spanning 38 packages.',
  },
  {
    id: 'sonnet-5-5',
    model: 'Sonnet 5.5',
    provider: 'Anthropic',
    contextWindow: '200k ctx',
    passRate: 91.6,
    p95LatencySec: 2.4,
    avgCost: 0.06,
    avgTurns: 4.4,
    passNote:
      'Cleanest tool-call discipline on SQL migration & Stripe idempotency tasks with minimal redundant reads.',
    failureNote:
      'Missed DST midnight rollover edge case in recurring cron scheduler assertion suite.',
  },
  {
    id: 'gpt-6-sui',
    model: 'GPT-6 Sui',
    provider: 'OpenAI',
    contextWindow: '256k ctx',
    passRate: 93.4,
    p95LatencySec: 3.1,
    avgCost: 0.11,
    avgTurns: 3.9,
    passNote:
      'Zero TypeScript strict-generic retries and highest first-pass structured schema conformance.',
    failureNote:
      'Over-abstracted retry backoff utility in billing sync eval, tripping two strict mock call-count checks.',
  },
  {
    id: 'gemini-3-8-pro',
    model: 'Gemini 3.8 Pro',
    provider: 'Google',
    contextWindow: '1M ctx',
    passRate: 89.8,
    p95LatencySec: 1.6,
    avgCost: 0.04,
    avgTurns: 4.7,
    passNote:
      'Fastest full-repo log correlation across 80k-token traces at sub-2s P95 latency and lowest run cost.',
    failureNote:
      'Emitted POSIX shell flag before verifying host OS platform in 2 Windows PowerShell sandbox evals.',
  },
];

const DEFAULT_DIRECTION: Record<SortKey, SortDirection> = {
  passRate: 'desc',
  p95LatencySec: 'asc',
  avgCost: 'asc',
};

export const AgentEvalMatrix: React.FC<{ className?: string }> = ({ className }) => {
  const [sortKey, setSortKey] = useState<SortKey>('passRate');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [expandedId, setExpandedId] = useState<string | null>('opus-5-5');

  const bestValues = useMemo(() => {
    return {
      passRate: Math.max(...EVAL_ROWS.map((r) => r.passRate)),
      p95LatencySec: Math.min(...EVAL_ROWS.map((r) => r.p95LatencySec)),
      avgCost: Math.min(...EVAL_ROWS.map((r) => r.avgCost)),
    };
  }, []);

  const sortedRows = useMemo(() => {
    return [...EVAL_ROWS].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortDir === 'asc' ? diff : -diff;
    });
  }, [sortKey, sortDir]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(DEFAULT_DIRECTION[key]);
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return (
        <ArrowDown className="h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60" />
      );
    }
    return sortDir === 'desc' ? (
      <ArrowDown className="h-2.5 w-2.5 text-[var(--fg)]" />
    ) : (
      <ArrowUp className="h-2.5 w-2.5 text-[var(--fg)]" />
    );
  };

  return (
    <LayoutGroup id="agent-eval-matrix">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Eval Matrix
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              · 240 agentic tasks
            </span>
          </div>

          <span className="text-[11px] text-[var(--fg-subtle)]">
            Click column to sort · row for notes
          </span>
        </div>

        {/* Single Unified Flat Inset Matrix (zero nested card shadows) */}
        <div className="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          {/* Column Header Bar */}
          <div className="grid grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,1fr))] items-center gap-2 border-b border-[var(--hairline)] px-3.5 py-2 text-[11px] font-medium text-[var(--fg-subtle)]">
            <span>Model</span>

            <button
              type="button"
              onClick={() => handleSort('passRate')}
              className={cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                sortKey === 'passRate' && 'text-[var(--fg)]'
              )}
            >
              Pass Rate
              {renderSortIcon('passRate')}
            </button>

            <button
              type="button"
              onClick={() => handleSort('p95LatencySec')}
              className={cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                sortKey === 'p95LatencySec' && 'text-[var(--fg)]'
              )}
            >
              P95 Latency
              {renderSortIcon('p95LatencySec')}
            </button>

            <button
              type="button"
              onClick={() => handleSort('avgCost')}
              className={cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                sortKey === 'avgCost' && 'text-[var(--fg)]'
              )}
            >
              Avg Cost
              {renderSortIcon('avgCost')}
            </button>
          </div>

          {/* Sortable Hairline-Divided Rows */}
          <div className="divide-y divide-[var(--hairline)]">
            {sortedRows.map((row) => {
              const isExpanded = expandedId === row.id;
              const isBestPass = row.passRate === bestValues.passRate;
              const isBestLatency = row.p95LatencySec === bestValues.p95LatencySec;
              const isBestCost = row.avgCost === bestValues.avgCost;

              return (
                <motion.div
                  key={row.id}
                  layout="position"
                  transition={SPRING_ZERO_BOUNCE}
                  className={cn(
                    'transition-colors duration-150',
                    isExpanded
                      ? 'bg-[var(--surface)]'
                      : 'hover:bg-[var(--surface-hover)]'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : row.id)}
                    aria-expanded={isExpanded}
                    className="grid w-full cursor-pointer grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,1fr))] items-center gap-2 px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
                  >
                    {/* Model Name */}
                    <div className="flex min-w-0 items-center gap-2">
                      <motion.span
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        transition={{ duration: 0.16, ease: EASE_OUT_FAST }}
                        className="flex shrink-0 text-[var(--fg-subtle)]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </motion.span>
                      <div className="min-w-0">
                        <div className="truncate text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                          {row.model}
                        </div>
                        <div className="truncate text-[10.5px] text-[var(--fg-subtle)]">
                          {row.provider} · {row.contextWindow}
                        </div>
                      </div>
                    </div>

                    {/* Pass Rate */}
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={cn(
                          'font-mono-num rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          isBestPass
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg)]'
                        )}
                      >
                        {row.passRate.toFixed(1)}%
                      </span>
                      <div className="h-[3px] w-12 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                        <div
                          style={{ width: `${row.passRate}%` }}
                          className={cn(
                            'h-full rounded-full',
                            isBestPass
                              ? 'bg-emerald-500/80 dark:bg-emerald-400/80'
                              : 'bg-zinc-400/65 dark:bg-zinc-500/70'
                          )}
                        />
                      </div>
                    </div>

                    {/* P95 Latency */}
                    <div className="flex justify-end">
                      <span
                        className={cn(
                          'font-mono-num rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          isBestLatency
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg-muted)]'
                        )}
                      >
                        {row.p95LatencySec.toFixed(1)}s
                      </span>
                    </div>

                    {/* Avg Cost */}
                    <div className="flex justify-end">
                      <span
                        className={cn(
                          'rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          isBestCost
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg-muted)]'
                        )}
                      >
                        <AnimatedCost value={row.avgCost} />
                      </span>
                    </div>
                  </button>

                  {/* Shadow-Safe FoldPanel Detail Drawer */}
                  <FoldPanel open={isExpanded}>
                    <div className="border-t border-[var(--hairline)] bg-[var(--surface-subtle)] px-3.5 py-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:divide-x sm:divide-[var(--hairline)]">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                            Sample pass
                          </div>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--fg-muted)]">
                            {row.passNote}
                          </p>
                        </div>

                        <div className="min-w-0 sm:pl-3">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            Sample failure
                          </div>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--fg-muted)]">
                            {row.failureNote}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between border-t border-[var(--hairline)] pt-2 text-[10.5px] text-[var(--fg-subtle)]">
                        <span>Suite: SWE-Agentic v2.4</span>
                        <span className="font-mono-num">
                          Avg {row.avgTurns.toFixed(1)} turns / run
                        </span>
                      </div>
                    </div>
                  </FoldPanel>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
