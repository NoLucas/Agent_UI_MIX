import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { PieChart, RotateCcw } from 'lucide-react';
import type { ToolKind } from '../../foundations/types/agent';
import { cn, EASE_CHART, EASE_OUT_FAST, laggedStagger } from '../../foundations/lib/utils';
import { AnimatedCount, BlurSwapLabel, Button } from '../../foundations/components/ui/primitives';
import { ToolBadgeCluster } from '../../foundations/components/ToolIcons';

interface ToolSlice {
  id: string;
  label: string;
  tool: ToolKind;
  pct: number;
  calls: number;
  avgMs: number;
  color: string;
}

const SLICES: ToolSlice[] = [
  {
    id: 'code',
    label: 'Code',
    tool: 'code',
    pct: 38,
    calls: 4712,
    avgMs: 310,
    color: 'var(--chart-blue)',
  },
  {
    id: 'search',
    label: 'Search',
    tool: 'search',
    pct: 27,
    calls: 3348,
    avgMs: 440,
    color: 'var(--chart-violet)',
  },
  {
    id: 'stripe',
    label: 'Stripe',
    tool: 'stripe',
    pct: 19,
    calls: 2356,
    avgMs: 185,
    color: 'var(--chart-magenta)',
  },
  {
    id: 'db',
    label: 'DB',
    tool: 'database',
    pct: 16,
    calls: 1984,
    avgMs: 48,
    color: 'var(--chart-green)',
  },
];

const TOTAL_CALLS = SLICES.reduce((sum, s) => sum + s.calls, 0);
const SVG_SIZE = 168;
const CENTER = SVG_SIZE / 2;
const RADIUS = 62;
const STROKE_BASE = 16;
const STROKE_ACTIVE = 20;
const INNER_KNOCKOUT_R = RADIUS - STROKE_BASE / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const DistributionDonutCard: React.FC<{ className?: string }> = ({ className }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);

  const activeId = hoveredId ?? pinnedId;
  const activeSlice = useMemo(
    () => (activeId ? SLICES.find((s) => s.id === activeId) ?? null : null),
    [activeId]
  );

  const segments = useMemo(() => {
    let cumulativePct = 0;
    return SLICES.map((slice, index) => {
      const startAngle = -90 + (cumulativePct / 100) * 360;
      const rad = (startAngle * Math.PI) / 180;
      cumulativePct += slice.pct;
      const arcLength = (slice.pct / 100) * CIRCUMFERENCE;
      const targetOffset = CIRCUMFERENCE - arcLength;
      const innerR = INNER_KNOCKOUT_R - 1;
      const outerR = RADIUS + STROKE_ACTIVE / 2 + 2;

      return {
        ...slice,
        index,
        startAngle,
        targetOffset,
        sepX1: CENTER + innerR * Math.cos(rad),
        sepY1: CENTER + innerR * Math.sin(rad),
        sepX2: CENTER + outerR * Math.cos(rad),
        sepY2: CENTER + outerR * Math.sin(rad),
      };
    });
  }, []);

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PieChart className="h-3.5 w-3.5" style={{ color: 'var(--chart-blue)' }} />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Tool Invocation Share
          </span>
        </div>

        <Button
          size="xs"
          variant="ghost"
          onClick={() => {
            setPinnedId(null);
            setReplayNonce((n) => n + 1);
          }}
          aria-label="Replay donut segments"
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </Button>
      </div>

      {/* Main Split: Donut + Interactive Legend */}
      <div
        className="flex flex-col items-center gap-5 sm:flex-row sm:items-center"
        onMouseLeave={() => setHoveredId(null)}
      >
        {/* Crisp SVG Donut with Card-Colored Separators & Inner Knockout */}
        <div className="relative flex shrink-0 items-center justify-center">
          <svg
            width={SVG_SIZE}
            height={SVG_SIZE}
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="overflow-visible"
            role="img"
            aria-label="Tool invocation share donut chart"
          >
            {/* Quiet Track Ring */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              stroke="var(--chart-grid)"
              strokeWidth={STROKE_BASE}
            />

            {/* Animated Harmonious Slices */}
            {segments.map((seg) => {
              const isActive = activeId === seg.id;
              const isDimmed = activeId !== null && !isActive;
              const { delay } = laggedStagger(seg.index, segments.length, {
                lagRatio: 0.14,
                itemDuration: 0.4,
                maxTotalDelay: 0.2,
              });

              return (
                <motion.circle
                  key={`${seg.id}-${replayNonce}`}
                  cx={CENTER}
                  cy={CENTER}
                  r={RADIUS}
                  fill="none"
                  stroke={seg.color}
                  strokeDasharray={CIRCUMFERENCE}
                  strokeLinecap="butt"
                  transform={`rotate(${seg.startAngle} ${CENTER} ${CENTER})`}
                  initial={{
                    strokeDashoffset: CIRCUMFERENCE,
                    strokeWidth: STROKE_BASE,
                    opacity: 0.92,
                  }}
                  animate={{
                    strokeDashoffset: seg.targetOffset,
                    strokeWidth: isActive ? STROKE_ACTIVE : STROKE_BASE,
                    opacity: isDimmed ? 0.36 : 1,
                  }}
                  transition={{
                    strokeDashoffset: {
                      duration: 0.72,
                      delay,
                      ease: EASE_CHART,
                    },
                    strokeWidth: { duration: 0.2, ease: EASE_OUT_FAST },
                    opacity: { duration: 0.16, ease: EASE_OUT_FAST },
                  }}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onClick={() => setPinnedId((prev) => (prev === seg.id ? null : seg.id))}
                  className="cursor-pointer"
                />
              );
            })}

            {/* Card-Colored Radial Separator Gaps */}
            <g pointerEvents="none" aria-hidden="true">
              {segments.map((seg) => (
                <line
                  key={`sep-${seg.id}`}
                  x1={seg.sepX1}
                  y1={seg.sepY1}
                  x2={seg.sepX2}
                  y2={seg.sepY2}
                  stroke="var(--surface)"
                  strokeWidth={2.75}
                  strokeLinecap="butt"
                />
              ))}

              {/* Crisp Card-Colored Inner Knockout Ring */}
              <circle
                cx={CENTER}
                cy={CENTER}
                r={INNER_KNOCKOUT_R}
                fill="var(--surface)"
              />

              {/* Delicate Inner Hairline Frame */}
              <circle
                cx={CENTER}
                cy={CENTER}
                r={INNER_KNOCKOUT_R - 5.5}
                fill="none"
                stroke="var(--chart-grid)"
                strokeWidth={0.75}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          {/* Centered Rolling Readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="text-[21px] font-semibold leading-none tracking-[-0.03em] text-[var(--fg)]">
              <AnimatedCount
                value={activeSlice ? activeSlice.pct : TOTAL_CALLS}
                suffix={activeSlice ? '%' : ''}
              />
            </div>

            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]">
              {activeSlice && (
                <span
                  className="h-1.5 w-1.5 rounded-full transition-colors duration-150"
                  style={{ backgroundColor: activeSlice.color }}
                />
              )}
              <BlurSwapLabel text={activeSlice ? activeSlice.label : 'Total calls'} />
            </div>

            <div className="font-mono-num mt-0.5 text-[10px] text-[var(--fg-subtle)]">
              {activeSlice
                ? `${activeSlice.calls.toLocaleString('en-US')} runs`
                : 'Last 24h'}
            </div>
          </div>
        </div>

        {/* Flat Synchronized KPI Legend List */}
        <div className="surface-inset flex w-full flex-1 flex-col divide-y divide-[var(--hairline)] overflow-hidden">
          {SLICES.map((slice) => {
            const isActive = activeId === slice.id;
            const isDimmed = activeId !== null && !isActive;
            const isPinned = pinnedId === slice.id;

            return (
              <motion.button
                key={slice.id}
                type="button"
                aria-pressed={isPinned}
                animate={{ opacity: isDimmed ? 0.42 : 1 }}
                transition={{ duration: 0.16, ease: EASE_OUT_FAST }}
                onMouseEnter={() => setHoveredId(slice.id)}
                onFocus={() => setHoveredId(slice.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => setPinnedId((prev) => (prev === slice.id ? null : slice.id))}
                className={cn(
                  'group flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                  isActive
                    ? 'bg-[var(--surface-hover)]'
                    : 'hover:bg-[var(--surface-hover)]/70'
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full transition-transform duration-150 group-hover:scale-110"
                    style={{ backgroundColor: slice.color }}
                  />
                  <ToolBadgeCluster tools={[slice.tool]} size="xs" withTooltips={false} />
                  <span className="text-[12px] font-medium text-[var(--fg)]">
                    {slice.label}
                  </span>
                  {isPinned && (
                    <span className="rounded-full bg-[var(--surface-muted)] px-1.5 py-[0.5px] text-[9.5px] font-medium text-[var(--fg-subtle)]">
                      Pinned
                    </span>
                  )}
                </div>

                <div className="font-mono-num flex items-baseline gap-2.5">
                  <span className="text-[10.5px] text-[var(--fg-subtle)]">
                    {slice.avgMs}ms
                  </span>
                  <span className="w-8 text-right text-[12px] font-medium text-[var(--fg)]">
                    {slice.pct}%
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
