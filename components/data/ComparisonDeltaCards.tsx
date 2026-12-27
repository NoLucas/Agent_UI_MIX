import React, { useId, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock,
  DollarSign,
} from 'lucide-react';
import {
  cn,
  EASE_CHART,
  SPRING_CRISP,
  SPRING_ZERO_BOUNCE,
} from '../../foundations/lib/utils';
import { AnimatedCost, AnimatedCount, BlurSwapLabel } from '../../foundations/components/ui/primitives';

type PeriodKey = '7d' | '30d';

interface PeriodSnapshot {
  value: number;
  priorLabel: string;
  deltaPct: number;
  /** Ratio (0..1) representing normalized current level for visual comparison bar */
  currentBar: number;
  /** Ratio (0..1) representing normalized prior baseline marker */
  priorBar: number;
}

interface KpiMetric {
  id: 'success' | 'duration' | 'cost' | 'escalations';
  label: string;
  kind: 'percent' | 'seconds' | 'cost' | 'count';
  /** When true, a negative delta is favorable (emerald) and positive is unfavorable (rose) */
  lowerIsBetter: boolean;
  Icon: React.ComponentType<{ className?: string }>;
  periods: Record<PeriodKey, PeriodSnapshot>;
}

const KPI_METRICS: KpiMetric[] = [
  {
    id: 'success',
    label: 'Success Rate',
    kind: 'percent',
    lowerIsBetter: false,
    Icon: CheckCircle2,
    periods: {
      '7d': {
        value: 96.4,
        priorLabel: '93.6%',
        deltaPct: 2.8,
        currentBar: 0.96,
        priorBar: 0.93,
      },
      '30d': {
        value: 94.8,
        priorLabel: '93.4%',
        deltaPct: 1.4,
        currentBar: 0.94,
        priorBar: 0.93,
      },
    },
  },
  {
    id: 'duration',
    label: 'Mean Duration',
    kind: 'seconds',
    lowerIsBetter: true,
    Icon: Clock,
    periods: {
      '7d': {
        value: 18.4,
        priorLabel: '21.4s',
        deltaPct: -14.2,
        currentBar: 0.61,
        priorBar: 0.72,
      },
      '30d': {
        value: 21.9,
        priorLabel: '20.9s',
        deltaPct: 4.8,
        currentBar: 0.73,
        priorBar: 0.69,
      },
    },
  },
  {
    id: 'cost',
    label: 'Cost / Task',
    kind: 'cost',
    lowerIsBetter: true,
    Icon: DollarSign,
    periods: {
      '7d': {
        value: 0.34,
        priorLabel: '$0.41',
        deltaPct: -17.1,
        currentBar: 0.54,
        priorBar: 0.66,
      },
      '30d': {
        value: 0.41,
        priorLabel: '$0.44',
        deltaPct: -6.8,
        currentBar: 0.65,
        priorBar: 0.71,
      },
    },
  },
  {
    id: 'escalations',
    label: 'Escalations',
    kind: 'count',
    lowerIsBetter: true,
    Icon: AlertCircle,
    periods: {
      '7d': {
        value: 12,
        priorLabel: '11',
        deltaPct: 9.1,
        currentBar: 0.48,
        priorBar: 0.44,
      },
      '30d': {
        value: 64,
        priorLabel: '72',
        deltaPct: -11.1,
        currentBar: 0.62,
        priorBar: 0.71,
      },
    },
  },
];

const PERIOD_META: Record<PeriodKey, { label: string; comparison: string; tasks: number }> = {
  '7d': {
    label: '7d',
    comparison: 'vs prior 7 days',
    tasks: 1482,
  },
  '30d': {
    label: '30d',
    comparison: 'vs prior 30 days',
    tasks: 5940,
  },
};

export const ComparisonDeltaCards: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [period, setPeriod] = useState<PeriodKey>('7d');
  const [hoveredId, setHoveredId] = useState<KpiMetric['id'] | null>(null);

  const activeMeta = PERIOD_META[period];

  return (
    <LayoutGroup id={`comparison-delta-cards-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5" style={{ color: 'var(--chart-blue)' }} />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Period Delta
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              · <BlurSwapLabel text={activeMeta.comparison} />
            </span>
          </div>

          {/* Scoped layoutId period switcher */}
          <div
            role="tablist"
            aria-label="Comparison period"
            className="relative inline-flex items-center rounded-[8px] bg-[var(--chart-tile)] p-[2px]"
          >
            {(['7d', '30d'] as const).map((key) => {
              const selected = period === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPeriod(key)}
                  className={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    selected
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={`comparison-period-pill-${uid}`}
                      transition={SPRING_CRISP}
                      className="pointer-events-none absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <span className="font-mono-num">{PERIOD_META[key].label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2x2 Flat KPI Inset Grid (zero nested cards) */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {KPI_METRICS.map((metric) => {
            const snap = metric.periods[period];
            const isPositiveNumber = snap.deltaPct > 0;
            const isFavorable = metric.lowerIsBetter
              ? snap.deltaPct <= 0
              : snap.deltaPct >= 0;
            const isHovered = hoveredId === metric.id;
            const MetricIcon = metric.Icon;

            return (
              <div
                key={metric.id}
                tabIndex={0}
                onMouseEnter={() => setHoveredId(metric.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === metric.id ? null : prev))}
                onFocus={() => setHoveredId(metric.id)}
                onBlur={() => setHoveredId((prev) => (prev === metric.id ? null : prev))}
                className={cn(
                  'surface-inset group relative flex flex-col justify-between p-3.5 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isHovered && 'bg-[var(--surface-hover)]'
                )}
              >
                {/* Metric label + Delta pill */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[var(--fg-muted)]">
                    <MetricIcon className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
                    <span className="text-[11.5px] font-medium tracking-[-0.01em]">
                      {metric.label}
                    </span>
                  </div>

                  <span
                    className={cn(
                      'font-mono-num inline-flex items-center gap-0.5 rounded-full px-1.5 py-[2px] text-[10.5px] font-medium leading-4 transition-colors duration-150',
                      isFavorable
                        ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                        : 'bg-rose-500/[0.1] text-rose-600 dark:bg-rose-400/14 dark:text-rose-400'
                    )}
                  >
                    {isPositiveNumber ? (
                      <ArrowUpRight className="h-2.5 w-2.5 stroke-[2.2]" />
                    ) : (
                      <ArrowDownRight className="h-2.5 w-2.5 stroke-[2.2]" />
                    )}
                    {isPositiveNumber ? '+' : ''}
                    {snap.deltaPct.toFixed(1)}%
                  </span>
                </div>

                {/* Rolling primary figure */}
                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <div className="text-[22px] font-semibold leading-none tracking-[-0.03em] text-[var(--fg)]">
                    {metric.kind === 'cost' ? (
                      <AnimatedCost value={snap.value} />
                    ) : metric.kind === 'percent' ? (
                      <AnimatedCount value={snap.value} suffix="%" />
                    ) : metric.kind === 'seconds' ? (
                      <AnimatedCount value={snap.value} suffix="s" />
                    ) : (
                      <AnimatedCount value={snap.value} />
                    )}
                  </div>

                  <span className="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">
                    prior {snap.priorLabel}
                  </span>
                </div>

                {/* Composite-Only scaleX Inline Baseline Comparison Gauge */}
                <div className="relative mt-3 h-[4px] w-full overflow-visible rounded-full bg-[var(--surface-muted)]">
                  <div className="h-full w-full overflow-hidden rounded-full">
                    <motion.div
                      initial={false}
                      animate={{ scaleX: snap.currentBar }}
                      transition={{ duration: 0.36, ease: EASE_CHART }}
                      style={{ transformOrigin: 'left center' }}
                      className={cn(
                        'h-full w-full rounded-full transition-colors duration-200',
                        isFavorable
                          ? 'bg-emerald-500/75 dark:bg-emerald-400/75'
                          : 'bg-rose-500/75 dark:bg-rose-400/75'
                      )}
                    />
                  </div>
                  {/* Prior period baseline tick */}
                  <motion.span
                    initial={false}
                    animate={{ left: `${Math.round(snap.priorBar * 100)}%` }}
                    transition={SPRING_ZERO_BOUNCE}
                    title={`Prior period baseline: ${snap.priorLabel}`}
                    className="pointer-events-none absolute top-[-2px] h-[8px] w-[1.5px] -translate-x-1/2 rounded-full bg-zinc-500/75 dark:bg-zinc-400/75"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Quiet sample summary footer */}
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11px] text-[var(--fg-subtle)]">
          <div className="flex items-center gap-1.5">
            <span>Sample volume</span>
            <span className="font-mono-num font-medium text-[var(--fg-muted)]">
              <AnimatedCount value={activeMeta.tasks} /> tasks
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-[1.5px] rounded-full bg-zinc-500/75 dark:bg-zinc-400/75" />
              Prior baseline
            </span>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
