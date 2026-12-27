import React, { useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP, staggerFrom } from '../../foundations/lib/utils';

type HeatmapWindow = 'current' | 'previous';
type SeverityTier = 'nominal' | 'retries' | 'elevated' | 'degraded' | 'incident';

interface HeatmapCell {
  dayIndex: number;
  dayLabel: string;
  slotIndex: number;
  windowLabel: string;
  successPct: number;
  retries: number;
  requests: number;
  note: string;
  tier: SeverityTier;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

const SLOTS = [
  '00:00–02:00',
  '02:00–04:00',
  '04:00–06:00',
  '06:00–08:00',
  '08:00–10:00',
  '10:00–12:00',
  '12:00–14:00',
  '14:00–16:00',
  '16:00–18:00',
  '18:00–20:00',
  '20:00–22:00',
  '22:00–24:00',
] as const;

const SUCCESS_GRID: Record<HeatmapWindow, number[][]> = {
  current: [
    [99.94, 99.96, 99.95, 99.89, 99.78, 99.62, 99.84, 99.91, 99.88, 99.93, 99.95, 99.97],
    [99.95, 99.94, 99.92, 99.85, 99.71, 99.18, 98.84, 99.54, 99.86, 99.91, 99.94, 99.96],
    [99.96, 99.95, 99.94, 99.9, 99.82, 99.74, 99.68, 98.12, 96.45, 98.92, 99.79, 99.92],
    [99.95, 99.97, 99.93, 99.88, 99.84, 99.79, 99.85, 99.87, 99.72, 99.89, 99.93, 99.95],
    [99.94, 99.95, 99.91, 99.83, 99.64, 99.12, 99.48, 99.81, 99.86, 99.9, 99.94, 99.96],
    [99.98, 99.97, 99.96, 99.95, 99.93, 99.91, 99.89, 99.92, 99.94, 99.96, 99.97, 99.98],
    [99.97, 99.98, 99.97, 99.94, 99.91, 99.86, 99.82, 99.88, 99.93, 99.95, 99.97, 99.96],
  ],
  previous: [
    [99.92, 99.93, 99.91, 99.84, 99.68, 99.24, 99.55, 99.82, 99.88, 99.91, 99.94, 99.95],
    [99.93, 99.94, 99.9, 99.81, 99.52, 98.36, 96.78, 98.64, 99.62, 99.85, 99.92, 99.94],
    [99.95, 99.96, 99.94, 99.88, 99.79, 99.71, 99.82, 99.86, 99.84, 99.9, 99.93, 99.96],
    [99.94, 99.92, 99.91, 99.85, 99.66, 99.28, 99.04, 99.61, 99.83, 99.89, 99.94, 99.95],
    [99.96, 99.95, 99.93, 99.87, 99.76, 99.69, 99.74, 98.96, 98.24, 99.46, 99.84, 99.93],
    [99.97, 99.97, 99.96, 99.93, 99.89, 99.84, 99.88, 99.91, 99.93, 99.95, 99.96, 99.97],
    [99.98, 99.97, 99.96, 99.94, 99.92, 99.88, 99.76, 99.84, 99.91, 99.94, 99.96, 99.97],
  ],
};

function classifyTier(successPct: number): SeverityTier {
  if (successPct >= 99.8) return 'nominal';
  if (successPct >= 99.4) return 'retries';
  if (successPct >= 98.6) return 'elevated';
  if (successPct >= 97.2) return 'degraded';
  return 'incident';
}

function getTierNote(tier: SeverityTier, slotIndex: number): string {
  switch (tier) {
    case 'nominal':
      return 'All tool & model checks nominal';
    case 'retries':
      return slotIndex >= 4 && slotIndex <= 8
        ? 'Peak traffic · transient backoff'
        : 'Minor idempotent retries';
    case 'elevated':
      return 'Upstream 429 rate-limit jitter';
    case 'degraded':
      return 'Tool sandbox cold-start timeouts';
    case 'incident':
      return 'Provider 503 failover engaged';
  }
}

const TIER_CELL_CLASS: Record<SeverityTier, string> = {
  nominal: 'bg-zinc-900/[0.055] dark:bg-white/[0.055]',
  retries: 'bg-zinc-900/[0.14] dark:bg-white/[0.15]',
  elevated: 'bg-amber-500/28 dark:bg-amber-400/25',
  degraded: 'bg-amber-500/56 dark:bg-amber-400/52',
  incident: 'bg-rose-500/58 dark:bg-rose-400/55',
};

const TIER_BADGE_CLASS: Record<SeverityTier, string> = {
  nominal: 'bg-zinc-500/[0.08] text-zinc-600 dark:bg-zinc-400/12 dark:text-zinc-300',
  retries: 'bg-zinc-500/[0.12] text-zinc-700 dark:bg-zinc-400/18 dark:text-zinc-200',
  elevated: 'bg-amber-500/[0.13] text-amber-700 dark:bg-amber-400/16 dark:text-amber-300',
  degraded: 'bg-amber-500/[0.18] text-amber-800 dark:bg-amber-400/22 dark:text-amber-200',
  incident: 'bg-rose-500/[0.14] text-rose-700 dark:bg-rose-400/18 dark:text-rose-300',
};

const LEGEND_ITEMS: Array<{ tier: SeverityTier; label: string }> = [
  { tier: 'nominal', label: '≥99.8%' },
  { tier: 'retries', label: '99.4%' },
  { tier: 'elevated', label: '98.6%' },
  { tier: 'degraded', label: '97.2%' },
  { tier: 'incident', label: '<97%' },
];

export const ErrorRateHeatmap: React.FC<{ className?: string }> = ({ className }) => {
  const [windowKey, setWindowKey] = useState<HeatmapWindow>('current');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);
  const [hoveredLegendTier, setHoveredLegendTier] = useState<SeverityTier | null>(null);

  const { rows, cellMap, overallSuccess, totalRetries, worstCell } = useMemo(() => {
    const grid = SUCCESS_GRID[windowKey];
    const map = new Map<string, HeatmapCell>();
    let sumSuccess = 0;
    let sumRetries = 0;

    const builtRows = grid.map((slotValues, dayIndex) =>
      slotValues.map((successPct, slotIndex) => {
        const tier = classifyTier(successPct);
        const trafficFactor = dayIndex < 5 && slotIndex >= 4 && slotIndex <= 9 ? 1.55 : 0.75;
        const requests = Math.round(1150 * trafficFactor + ((dayIndex * 73 + slotIndex * 41) % 240));
        const failRate = Math.max(0, 100 - successPct) / 100;
        const retries = Math.max(1, Math.round(requests * failRate * 2.6));
        const cell: HeatmapCell = {
          dayIndex,
          dayLabel: DAYS[dayIndex],
          slotIndex,
          windowLabel: SLOTS[slotIndex],
          successPct,
          retries,
          requests,
          note: getTierNote(tier, slotIndex),
          tier,
        };
        map.set(`${dayIndex}-${slotIndex}`, cell);
        sumSuccess += successPct;
        sumRetries += retries;
        return cell;
      })
    );

    const flatCells = builtRows.flat();
    const lowest = flatCells.reduce(
      (min, c) => (c.successPct < min.successPct ? c : min),
      flatCells[0]
    );

    return {
      rows: builtRows,
      cellMap: map,
      overallSuccess: (sumSuccess / (7 * 12)).toFixed(2),
      totalRetries: sumRetries,
      worstCell: lowest,
    };
  }, [windowKey]);

  const activeKey = hoveredKey ?? pinnedKey;
  const activeCell = activeKey ? cellMap.get(activeKey) ?? null : null;

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Reliability Heatmap
          </span>
          <span className="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-[1.5px] text-[10.5px] font-medium text-[var(--fg-muted)]">
            {overallSuccess}% ok
          </span>
        </div>

        {/* Window Switcher */}
        <LayoutGroup id="error-heatmap-window">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5">
            {(
              [
                { id: 'current', label: 'Last 7d' },
                { id: 'previous', label: 'Prior 7d' },
              ] as const
            ).map((opt) => {
              const active = windowKey === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setWindowKey(opt.id);
                    setPinnedKey(null);
                  }}
                  className={cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="heatmap-window-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Matrix directly on frame between hairlines (zero nested card well) */}
      <div className="border-y border-[var(--hairline)] py-3">
        <div className="mb-1.5 flex items-center">
          <div className="w-8 shrink-0" />
          <div className="font-mono-num grid flex-1 grid-cols-12 gap-[4px] text-[9.5px] text-[var(--fg-subtle)]">
            {SLOTS.map((_, slotIdx) => (
              <span
                key={slotIdx}
                className={cn(
                  'text-center transition-colors duration-150',
                  activeCell?.slotIndex === slotIdx && 'font-medium text-[var(--fg)]'
                )}
              >
                {slotIdx % 2 === 0 ? `${String(slotIdx * 2).padStart(2, '0')}h` : ''}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-[4px]" onMouseLeave={() => setHoveredKey(null)}>
          {rows.map((row, dayIdx) => {
            const isRowActive = activeCell?.dayIndex === dayIdx;
            return (
              <div key={DAYS[dayIdx]} className="flex items-center">
                <span
                  className={cn(
                    'w-8 shrink-0 text-[10.5px] transition-colors duration-150',
                    isRowActive ? 'font-medium text-[var(--fg)]' : 'text-[var(--fg-subtle)]'
                  )}
                >
                  {DAYS[dayIdx]}
                </span>

                <div className="grid flex-1 grid-cols-12 gap-[4px]">
                  {row.map((cell) => {
                    const key = `${cell.dayIndex}-${cell.slotIndex}`;
                    const isSelected = activeKey === key;
                    const isPinned = pinnedKey === key;
                    const dimmedByLegend =
                      hoveredLegendTier !== null && hoveredLegendTier !== cell.tier;

                    return (
                      <motion.button
                        key={`${windowKey}-${key}`}
                        type="button"
                        aria-label={`${cell.dayLabel} ${cell.windowLabel} UTC: ${cell.successPct.toFixed(2)}% success, ${cell.retries} retries`}
                        onMouseEnter={() => setHoveredKey(key)}
                        onFocus={() => setHoveredKey(key)}
                        onBlur={() => setHoveredKey(null)}
                        onClick={() => setPinnedKey((prev) => (prev === key ? null : key))}
                        initial={{ opacity: 0.35 }}
                        animate={{
                          opacity: dimmedByLegend ? 0.2 : 1,
                          scale: isSelected ? 1.08 : 1,
                        }}
                        transition={{
                          opacity: {
                            duration: 0.16,
                            delay: staggerFrom(cell.slotIndex, SLOTS.length, {
                              from: 'edges',
                              step: 0.014,
                              maxDelay: 0.12,
                            }),
                            ease: EASE_OUT_FAST,
                          },
                          scale: { duration: 0.14, ease: EASE_OUT_FAST },
                        }}
                        className={cn(
                          'h-[19px] w-full cursor-pointer rounded-[3px] outline-none transition-colors duration-200',
                          TIER_CELL_CLASS[cell.tier],
                          isSelected &&
                            'relative z-10 ring-1 ring-[var(--fg)]/45 ring-offset-1 ring-offset-[var(--surface)]',
                          isPinned &&
                            'ring-[1.5px] ring-sky-500/70 ring-offset-1 ring-offset-[var(--surface)]'
                        )}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Luminance Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-[var(--fg-subtle)]">
          <span className="font-mono-num">2h UTC</span>
          <div
            className="flex items-center gap-1.5"
            onMouseLeave={() => setHoveredLegendTier(null)}
          >
            {LEGEND_ITEMS.map((item) => (
              <button
                key={item.tier}
                type="button"
                onMouseEnter={() => setHoveredLegendTier(item.tier)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1 py-0.5 transition-opacity duration-150',
                  hoveredLegendTier && hoveredLegendTier !== item.tier && 'opacity-40'
                )}
              >
                <span className={cn('h-2.5 w-2.5 rounded-[3px]', TIER_CELL_CLASS[item.tier])} />
                <span className="font-mono-num hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hover / Pinned Readout Footer */}
      <div className="mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-2 text-[11.5px]">
        {activeCell ? (
          <>
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <span className="font-medium text-[var(--fg)]">
                {activeCell.dayLabel} · {activeCell.windowLabel}
              </span>
              <span
                className={cn(
                  'font-mono-num rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                  TIER_BADGE_CLASS[activeCell.tier]
                )}
              >
                {activeCell.successPct.toFixed(2)}%
              </span>
              <span className="truncate text-[var(--fg-muted)]">{activeCell.note}</span>
            </div>
            <span className="font-mono-num shrink-0 text-[11px] text-[var(--fg-subtle)]">
              {activeCell.retries} retries
            </span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5 text-[var(--fg-muted)]">
              <span>Lowest:</span>
              <button
                type="button"
                onClick={() => setPinnedKey(`${worstCell.dayIndex}-${worstCell.slotIndex}`)}
                className="font-mono-num cursor-pointer font-medium text-[var(--fg)] underline decoration-[var(--hairline-strong)] underline-offset-2 hover:decoration-[var(--fg)]"
              >
                {worstCell.dayLabel} {worstCell.windowLabel} ({worstCell.successPct.toFixed(2)}%)
              </button>
            </div>
            <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              {totalRetries.toLocaleString('en-US')} retries
            </span>
          </>
        )}
      </div>
    </div>
  );
};
