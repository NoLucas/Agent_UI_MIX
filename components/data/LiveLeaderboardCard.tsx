import React, { useId, useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Trophy } from 'lucide-react';
import { cn, EASE_CHART, SPRING_CRISP } from '../../foundations/lib/utils';
import { AnimatedCost, AnimatedCount, BlurSwapLabel } from '../../foundations/components/ui/primitives';

type MetricKey = 'success' | 'speed' | 'cost';

interface AgentModelRow {
  id: string;
  name: string;
  provider: string;
  dot: string;
  successPct: number;
  speedTokSec: number;
  latencySec: number;
  costPerRun: number;
}

const MODELS: AgentModelRow[] = [
  {
    id: 'opus-5-5',
    name: 'Opus 5.5',
    provider: 'Anthropic',
    dot: 'bg-amber-500',
    successPct: 97.4,
    speedTokSec: 68,
    latencySec: 2.4,
    costPerRun: 0.44,
  },
  {
    id: 'gpt-6-sui',
    name: 'GPT-6 Sui',
    provider: 'OpenAI',
    dot: 'bg-emerald-500',
    successPct: 96.2,
    speedTokSec: 94,
    latencySec: 1.6,
    costPerRun: 0.16,
  },
  {
    id: 'sonnet-5-5',
    name: 'Sonnet 5.5',
    provider: 'Anthropic',
    dot: 'bg-sky-500',
    successPct: 95.8,
    speedTokSec: 118,
    latencySec: 1.3,
    costPerRun: 0.12,
  },
  {
    id: 'gemini-3-8-pro',
    name: 'Gemini 3.8 Pro',
    provider: 'Google',
    dot: 'bg-violet-500',
    successPct: 94.6,
    speedTokSec: 164,
    latencySec: 0.8,
    costPerRun: 0.21,
  },
];

const METRIC_TABS: { id: MetricKey; label: string; hint: string }[] = [
  { id: 'success', label: 'Success %', hint: 'Verified pass rate across 570 evals' },
  { id: 'speed', label: 'Speed', hint: 'Median output throughput (tok/s)' },
  { id: 'cost', label: 'Cost', hint: 'Lowest average cost per completed run' },
];

export const LiveLeaderboardCard: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [metric, setMetric] = useState<MetricKey>('success');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const ranked = useMemo(() => {
    const copy = [...MODELS];
    if (metric === 'success') {
      copy.sort((a, b) => b.successPct - a.successPct);
    } else if (metric === 'speed') {
      copy.sort((a, b) => b.speedTokSec - a.speedTokSec);
    } else {
      copy.sort((a, b) => a.costPerRun - b.costPerRun);
    }
    return copy;
  }, [metric]);

  const activeTabMeta = METRIC_TABS.find((t) => t.id === metric) ?? METRIC_TABS[0];

  const getRelativeScoreRatio = (model: AgentModelRow): number => {
    if (metric === 'success') {
      return Math.min(1, Math.max(0.2, (model.successPct - 90) / 10));
    }
    if (metric === 'speed') {
      return Math.min(1, model.speedTokSec / 164);
    }
    // Lower cost = higher efficiency bar
    return Math.min(1, 0.12 / model.costPerRun);
  };

  return (
    <LayoutGroup id={`pack09-live-leaderboard-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header & Scoped Metric Tabs */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Efficiency Leaderboard
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Ranking metric"
            className="inline-flex items-center rounded-[8px] bg-[var(--chart-tile)] p-[2px]"
          >
            {METRIC_TABS.map((tab) => {
              const active = metric === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMetric(tab.id)}
                  className={cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-[3px] text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`pack09-leaderboard-tab-pill-${uid}`}
                      transition={SPRING_CRISP}
                      className="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Metric Subtitle */}
        <div className="mb-3 flex items-center justify-between text-[11.5px] text-[var(--fg-subtle)]">
          <BlurSwapLabel text={activeTabMeta.hint} />
          <span className="font-mono-num">4 active models</span>
        </div>

        {/* Smoothly Reordering Flat Hairline-Divided Rows */}
        <div
          className="surface-inset flex flex-col divide-y divide-[var(--hairline)] overflow-hidden"
          onMouseLeave={() => setHoveredId(null)}
        >
          {ranked.map((model, idx) => {
            const rank = idx + 1;
            const isLeader = rank === 1;
            const isHovered = hoveredId === model.id;
            const barRatio = getRelativeScoreRatio(model);

            return (
              <motion.div
                key={model.id}
                layout="position"
                transition={SPRING_CRISP}
                onMouseEnter={() => setHoveredId(model.id)}
                className={cn(
                  'relative flex flex-col gap-2 px-3.5 py-2.5 transition-colors duration-150',
                  isHovered
                    ? 'bg-[var(--surface-hover)]'
                    : isLeader
                      ? 'bg-[var(--surface)]/65'
                      : 'bg-transparent'
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Rank & Model Identity */}
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'font-mono-num inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] text-[11px] font-medium transition-colors duration-150',
                        isLeader
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                      )}
                    >
                      {rank}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', model.dot)} />
                        <span className="truncate text-[12.5px] font-medium text-[var(--fg)]">
                          {model.name}
                        </span>
                        {isLeader && (
                          <span className="rounded-full bg-emerald-500/[0.09] px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">
                            Best
                          </span>
                        )}
                      </div>

                      <div className="font-mono-num mt-0.5 flex items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]">
                        <span>{model.provider}</span>
                        <span>·</span>
                        {metric !== 'success' && <span>{model.successPct.toFixed(1)}% pass</span>}
                        {metric === 'success' && <span>p50 {model.latencySec.toFixed(1)}s</span>}
                        <span>·</span>
                        {metric !== 'cost' && <span>${model.costPerRun.toFixed(2)}/run</span>}
                        {metric === 'cost' && <span>{model.speedTokSec} tok/s</span>}
                      </div>
                    </div>
                  </div>

                  {/* Primary Metric Value */}
                  <div className="shrink-0 text-right">
                    <div className="text-[14px] font-medium tracking-[-0.02em] text-[var(--fg)]">
                      {metric === 'success' && (
                        <AnimatedCount value={model.successPct} suffix="%" />
                      )}
                      {metric === 'speed' && (
                        <AnimatedCount value={model.speedTokSec} suffix=" tok/s" />
                      )}
                      {metric === 'cost' && <AnimatedCost value={model.costPerRun} />}
                    </div>
                  </div>
                </div>

                {/* Composite-Only scaleX Efficiency Meter */}
                <div className="relative h-[4px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: barRatio }}
                    transition={{ duration: 0.36, ease: EASE_CHART }}
                    style={{ transformOrigin: 'left center' }}
                    className={cn(
                      'relative h-full w-full overflow-hidden rounded-full transition-colors duration-200',
                      isLeader
                        ? 'bg-zinc-900 dark:bg-zinc-100'
                        : 'bg-zinc-400/75 dark:bg-zinc-500/75'
                    )}
                  >
                    {isLeader && (
                      <span
                        key={`leader-shine-${metric}-${model.id}`}
                        className="ui-bar-shine pointer-events-none absolute inset-0"
                      />
                    )}
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
};
