import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownRight, Filter, RotateCcw } from 'lucide-react';
import {
  cn,
  EASE_CHART,
  EASE_OUT_FAST,
  laggedStagger,
  TRANSITION_EXIT,
} from '../../foundations/lib/utils';
import { AnimatedCount, BlurSwapLabel, Button } from '../../foundations/components/ui/primitives';

interface FunnelStage {
  id: string;
  label: string;
  count: number;
  stepRate: number | null;
  dropped: number;
  medianLatency: string;
  barColor: string;
  dotColor: string;
  insight: string;
}

const STAGES: FunnelStage[] = [
  {
    id: 'triggered',
    label: 'Triggered',
    count: 1240,
    stepRate: null,
    dropped: 0,
    medianLatency: '0.1s',
    barColor: 'bg-zinc-800/85 dark:bg-zinc-200/85',
    dotColor: 'bg-zinc-700 dark:bg-zinc-300',
    insight: 'All incoming webhook, cron, and interactive runs admitted into the queue.',
  },
  {
    id: 'planned',
    label: 'Planned',
    count: 1190,
    stepRate: 96.0,
    dropped: 50,
    medianLatency: '1.4s',
    barColor: 'bg-sky-500/80 dark:bg-sky-400/80',
    dotColor: 'bg-sky-500',
    insight: '50 runs filtered pre-plan due to duplicate idempotency keys or missing scopes.',
  },
  {
    id: 'executed',
    label: 'Executed',
    count: 1105,
    stepRate: 92.9,
    dropped: 85,
    medianLatency: '18.6s',
    barColor: 'bg-indigo-500/80 dark:bg-indigo-400/80',
    dotColor: 'bg-indigo-500',
    insight: '85 runs stopped mid-execution after tool timeouts or human approval declines.',
  },
  {
    id: 'verified',
    label: 'Verified',
    count: 1064,
    stepRate: 96.3,
    dropped: 41,
    medianLatency: '2.3s',
    barColor: 'bg-emerald-500/85 dark:bg-emerald-400/85',
    dotColor: 'bg-emerald-500',
    insight: '41 outputs rejected by post-run schema assertions or safety policy checks.',
  },
];

const TOTAL_COUNT = STAGES[0].count;
const FINAL_COUNT = STAGES[STAGES.length - 1].count;
const OVERALL_PCT = Math.round((FINAL_COUNT / TOTAL_COUNT) * 1000) / 10;

export const FunnelConversionFlow: React.FC<{ className?: string }> = ({ className }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);

  const activeId = hoveredId ?? pinnedId;
  const activeStage = activeId ? STAGES.find((s) => s.id === activeId) ?? null : null;

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-emerald-500" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Task Completion Funnel
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono-num inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2 py-[2px] text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">
            <AnimatedCount value={OVERALL_PCT} suffix="%" /> end-to-end
          </span>
          <Button
            size="xs"
            variant="ghost"
            onClick={() => setReplayNonce((n) => n + 1)}
            aria-label="Replay funnel animation"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </Button>
        </div>
      </div>

      {/* Funnel Stages */}
      <div className="flex flex-col" onMouseLeave={() => setHoveredId(null)}>
        {STAGES.map((stage, idx) => {
          const ratio = stage.count / TOTAL_COUNT;
          const totalSharePct = Math.round(ratio * 1000) / 10;
          const isActive = activeId === stage.id;
          const isDimmed = activeId !== null && !isActive;
          const { delay, duration } = laggedStagger(idx, STAGES.length, {
            lagRatio: 0.16,
            itemDuration: 0.42,
            maxTotalDelay: 0.22,
          });

          return (
            <React.Fragment key={stage.id}>
              {/* Step-to-Step Conversion Pill */}
              {stage.stepRate !== null && (
                <div className="flex items-center justify-between px-2 py-1">
                  <div className="flex items-center gap-2">
                    <span className="ml-[5px] h-3.5 w-px bg-[var(--hairline-strong)]" />
                    <span
                      className={cn(
                        'font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-[1.5px] text-[10.5px] font-medium transition-colors duration-150',
                        isActive
                          ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
                      )}
                    >
                      <ArrowDownRight className="h-2.5 w-2.5 text-[var(--fg-subtle)]" />
                      {stage.stepRate.toFixed(1)}%
                    </span>
                    <span className="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">
                      −{stage.dropped} dropped
                    </span>
                  </div>
                  <span className="font-mono-num text-[10px] text-[var(--fg-subtle)]">
                    p50 {stage.medianLatency}
                  </span>
                </div>
              )}

              {/* Stage Row */}
              <button
                type="button"
                aria-pressed={pinnedId === stage.id}
                onMouseEnter={() => setHoveredId(stage.id)}
                onFocus={() => setHoveredId(stage.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => setPinnedId((prev) => (prev === stage.id ? null : stage.id))}
                className={cn(
                  'group flex w-full cursor-pointer flex-col gap-1.5 rounded-[9px] px-2.5 py-2 text-left transition-[background-color,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isActive
                    ? 'bg-[var(--surface-hover)]'
                    : 'hover:bg-[var(--surface-subtle)]',
                  isDimmed ? 'opacity-50' : 'opacity-100'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full', stage.dotColor)} />
                    <span className="text-[12.5px] font-medium text-[var(--fg)]">
                      {stage.label}
                    </span>
                    {pinnedId === stage.id && (
                      <span className="rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[9.5px] font-medium text-[var(--fg-subtle)]">
                        Pinned
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-num text-[13px] font-medium text-[var(--fg)]">
                      <AnimatedCount value={stage.count} />
                    </span>
                    <span className="font-mono-num w-11 text-right text-[11px] text-[var(--fg-subtle)]">
                      {totalSharePct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Composite-Only scaleX Proportional Bar + Traveling Replay Shine */}
                <div className="relative h-[8px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <motion.div
                    key={`${stage.id}-${replayNonce}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: ratio }}
                    transition={{ duration, delay, ease: EASE_CHART }}
                    style={{ transformOrigin: 'left center' }}
                    className={cn('relative h-full w-full overflow-hidden rounded-full', stage.barColor)}
                  >
                    {replayNonce > 0 && (
                      <span
                        key={`shine-${stage.id}-${replayNonce}`}
                        className="ui-bar-shine pointer-events-none absolute inset-0"
                      />
                    )}
                  </motion.div>
                </div>
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Flat Inset Stage Insight Footer */}
      <div className="surface-inset mt-3.5 min-h-[54px] px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2 text-[11.5px]">
          <span className="font-medium text-[var(--fg)]">
            <BlurSwapLabel
              text={activeStage ? `${activeStage.label} stage insight` : 'Pipeline summary'}
            />
          </span>
          <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
            {activeStage
              ? activeStage.stepRate !== null
                ? `${activeStage.stepRate.toFixed(1)}% step retention · p50 ${activeStage.medianLatency}`
                : `Intake baseline · p50 ${activeStage.medianLatency}`
              : '1,064 / 1,240 verified · 176 dropped'}
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={activeStage ? activeStage.id : 'summary'}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.15, ease: EASE_OUT_FAST } }}
            exit={{ opacity: 0, y: -2, transition: TRANSITION_EXIT }}
            className={cn(
              'mt-0.5 text-[11.5px] leading-[1.45]',
              activeStage ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
            )}
          >
            {activeStage
              ? activeStage.insight
              : 'Hover or click any stage to inspect drop-off root causes and median gate latency.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
};
