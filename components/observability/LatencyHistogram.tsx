import React, { useId, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { BarChart3 } from 'lucide-react';
import {
  buildSmoothPath,
  cn,
  EASE_CHART,
  EASE_OUT_FAST,
  laggedStagger,
  SPRING_CRISP,
} from '../../foundations/lib/utils';
import { AnimatedCount } from '../../foundations/components/ui/primitives';

type LatencyMetric = 'ttft' | 'turn' | 'tool';
type PercentileKey = 'p50' | 'p95' | 'p99';

interface LatencyBucket {
  minMs: number;
  maxMs: number;
  count: number;
}

interface MetricDataset {
  id: LatencyMetric;
  label: string;
  fullLabel: string;
  targetMs: number;
  buckets: LatencyBucket[];
}

const METRIC_DATA: Record<LatencyMetric, MetricDataset> = {
  ttft: {
    id: 'ttft',
    label: 'TTFT',
    fullLabel: 'Time to first token',
    targetMs: 320,
    buckets: [
      { minMs: 40, maxMs: 80, count: 410 },
      { minMs: 80, maxMs: 120, count: 1620 },
      { minMs: 120, maxMs: 160, count: 2940 },
      { minMs: 160, maxMs: 200, count: 3180 },
      { minMs: 200, maxMs: 240, count: 2390 },
      { minMs: 240, maxMs: 280, count: 1580 },
      { minMs: 280, maxMs: 320, count: 1020 },
      { minMs: 320, maxMs: 360, count: 640 },
      { minMs: 360, maxMs: 400, count: 410 },
      { minMs: 400, maxMs: 440, count: 270 },
      { minMs: 440, maxMs: 480, count: 175 },
      { minMs: 480, maxMs: 520, count: 112 },
      { minMs: 520, maxMs: 560, count: 74 },
      { minMs: 560, maxMs: 600, count: 52 },
      { minMs: 600, maxMs: 640, count: 36 },
      { minMs: 640, maxMs: 720, count: 28 },
    ],
  },
  turn: {
    id: 'turn',
    label: 'Turn',
    fullLabel: 'End-to-end agent turn',
    targetMs: 2400,
    buckets: [
      { minMs: 200, maxMs: 450, count: 290 },
      { minMs: 450, maxMs: 700, count: 840 },
      { minMs: 700, maxMs: 950, count: 1680 },
      { minMs: 950, maxMs: 1200, count: 2460 },
      { minMs: 1200, maxMs: 1450, count: 2710 },
      { minMs: 1450, maxMs: 1700, count: 2150 },
      { minMs: 1700, maxMs: 1950, count: 1540 },
      { minMs: 1950, maxMs: 2200, count: 1090 },
      { minMs: 2200, maxMs: 2450, count: 760 },
      { minMs: 2450, maxMs: 2700, count: 510 },
      { minMs: 2700, maxMs: 2950, count: 340 },
      { minMs: 2950, maxMs: 3200, count: 220 },
      { minMs: 3200, maxMs: 3450, count: 145 },
      { minMs: 3450, maxMs: 3700, count: 96 },
      { minMs: 3700, maxMs: 3950, count: 64 },
      { minMs: 3950, maxMs: 4400, count: 48 },
    ],
  },
  tool: {
    id: 'tool',
    label: 'Tool',
    fullLabel: 'MCP & tool roundtrip',
    targetMs: 420,
    buckets: [
      { minMs: 20, maxMs: 60, count: 1420 },
      { minMs: 60, maxMs: 100, count: 2890 },
      { minMs: 100, maxMs: 140, count: 2640 },
      { minMs: 140, maxMs: 180, count: 1980 },
      { minMs: 180, maxMs: 220, count: 1490 },
      { minMs: 220, maxMs: 260, count: 1120 },
      { minMs: 260, maxMs: 300, count: 860 },
      { minMs: 300, maxMs: 340, count: 690 },
      { minMs: 340, maxMs: 380, count: 540 },
      { minMs: 380, maxMs: 420, count: 410 },
      { minMs: 420, maxMs: 460, count: 295 },
      { minMs: 460, maxMs: 500, count: 205 },
      { minMs: 500, maxMs: 540, count: 148 },
      { minMs: 540, maxMs: 580, count: 96 },
      { minMs: 580, maxMs: 620, count: 68 },
      { minMs: 620, maxMs: 700, count: 54 },
    ],
  },
};

const METRIC_ORDER: LatencyMetric[] = ['ttft', 'turn', 'tool'];

const W = 540;
const H = 200;
const PAD = { top: 24, right: 12, bottom: 26, left: 38 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const BASELINE_Y = PAD.top + PLOT_H;

interface PercentileResult {
  ms: number;
  bucketIndex: number;
  plotFraction: number;
}

function computePercentile(
  buckets: LatencyBucket[],
  total: number,
  q: number
): PercentileResult {
  const target = total * q;
  let cumulative = 0;
  for (let i = 0; i < buckets.length; i++) {
    const b = buckets[i];
    const next = cumulative + b.count;
    if (next >= target) {
      const within = b.count > 0 ? (target - cumulative) / b.count : 0;
      const ms = Math.round(b.minMs + within * (b.maxMs - b.minMs));
      const plotFraction = (i + within) / buckets.length;
      return { ms, bucketIndex: i, plotFraction };
    }
    cumulative = next;
  }
  const last = buckets[buckets.length - 1];
  return { ms: last.maxMs, bucketIndex: buckets.length - 1, plotFraction: 0.98 };
}

function formatCountTick(n: number): string {
  if (n === 0) return '0';
  if (n >= 1000) {
    const k = n / 1000;
    return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
  }
  return `${n}`;
}

export const LatencyHistogram: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [metric, setMetric] = useState<LatencyMetric>('ttft');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedPercentile, setFocusedPercentile] = useState<PercentileKey | null>(null);
  const plotRef = useRef<HTMLDivElement | null>(null);

  const dataset = METRIC_DATA[metric];

  const stats = useMemo(() => {
    const total = dataset.buckets.reduce((acc, b) => acc + b.count, 0);
    const maxCount = Math.max(...dataset.buckets.map((b) => b.count), 1);
    const peakIndex = dataset.buckets.findIndex((b) => b.count === maxCount);
    const niceCeiling = Math.ceil(maxCount / 1000) * 1000;
    const stepCount = niceCeiling / 1000;
    const yTicks = Array.from({ length: stepCount + 1 }, (_, i) => i * 1000);
    const p50 = computePercentile(dataset.buckets, total, 0.5);
    const p95 = computePercentile(dataset.buckets, total, 0.95);
    const p99 = computePercentile(dataset.buckets, total, 0.99);

    let running = 0;
    const cumulativePcts = dataset.buckets.map((b) => {
      running += b.count;
      return Math.min(100, Math.round((running / total) * 1000) / 10);
    });

    return { total, maxCount, peakIndex, niceCeiling, yTicks, p50, p95, p99, cumulativePcts };
  }, [dataset]);

  const geometry = useMemo(() => {
    const n = dataset.buckets.length;
    const slotW = PLOT_W / n;
    const barGap = 4;
    const barW = Math.max(4, slotW - barGap);

    const bars = dataset.buckets.map((b, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const x = centerX - barW / 2;
      const barH = Math.max(3, (b.count / stats.niceCeiling) * PLOT_H);
      const y = BASELINE_Y - barH;
      return {
        ...b,
        i,
        x,
        y,
        barW,
        barH,
        centerX,
        sharePct: ((b.count / stats.total) * 100).toFixed(1),
        cdfPct: stats.cumulativePcts[i],
      };
    });

    const curvePts = bars.map((b) => ({ x: b.centerX, y: b.y }));
    const densityPath = buildSmoothPath(curvePts);
    const densityAreaPath =
      curvePts.length > 0
        ? `${densityPath} L ${curvePts[curvePts.length - 1].x.toFixed(2)} ${BASELINE_Y} L ${curvePts[0].x.toFixed(2)} ${BASELINE_Y} Z`
        : '';

    return { bars, densityPath, densityAreaPath };
  }, [dataset.buckets, stats]);

  const activeIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : focusedPercentile !== null
        ? stats[focusedPercentile].bucketIndex
        : null;

  const activeBar = activeIdx !== null ? geometry.bars[activeIdx] : null;
  const inspectedBar = activeBar ?? geometry.bars[stats.peakIndex];

  const getBucketMeta = (
    idx: number
  ): { label: string; badgeClass: string; colorVar: string } => {
    if (idx <= stats.p50.bucketIndex) {
      return {
        label: '≤ P50',
        badgeClass: 'bg-zinc-500/[0.09] text-zinc-700 dark:bg-zinc-400/14 dark:text-zinc-300',
        colorVar: 'var(--chart-slate-line)',
      };
    }
    if (idx <= stats.p95.bucketIndex) {
      return {
        label: 'P50–P95',
        badgeClass: 'bg-sky-500/[0.12] text-sky-700 dark:bg-sky-400/16 dark:text-sky-300',
        colorVar: 'var(--chart-blue)',
      };
    }
    if (idx <= stats.p99.bucketIndex) {
      return {
        label: 'P95–P99',
        badgeClass: 'bg-amber-500/[0.13] text-amber-700 dark:bg-amber-400/16 dark:text-amber-300',
        colorVar: 'var(--chart-amber)',
      };
    }
    return {
      label: '> P99 tail',
      badgeClass: 'bg-rose-500/[0.12] text-rose-700 dark:bg-rose-400/16 dark:text-rose-300',
      colorVar: 'var(--chart-red)',
    };
  };

  const inspectedMeta = getBucketMeta(inspectedBar.i);
  const activeMeta = activeBar ? getBucketMeta(activeBar.i) : null;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * dataset.buckets.length);
    setHoveredIdx(Math.max(0, Math.min(dataset.buckets.length - 1, idx)));
  };

  const percentileChips: Array<{
    key: PercentileKey;
    label: string;
    sublabel: string;
    value: number;
    colorVar: string;
  }> = [
    {
      key: 'p50',
      label: 'P50',
      sublabel: 'Median',
      value: stats.p50.ms,
      colorVar: 'var(--chart-slate-line)',
    },
    {
      key: 'p95',
      label: 'P95',
      sublabel: 'Tail',
      value: stats.p95.ms,
      colorVar: 'var(--chart-blue)',
    },
    {
      key: 'p99',
      label: 'P99',
      sublabel: 'Extreme',
      value: stats.p99.ms,
      colorVar: 'var(--chart-amber)',
    },
  ];

  const xTickIndices = [0, 5, 10, dataset.buckets.length - 1];
  const densityFillId = `latency-density-fill-${uid}`;
  const barClipId = `latency-bar-clip-${uid}`;

  const activeLeftPct = activeBar ? (activeBar.centerX / W) * 100 : 0;
  const activeTopPct = activeBar ? (activeBar.y / H) * 100 : 0;
  const tooltipSide: 'left' | 'right' = activeLeftPct > 56 ? 'left' : 'right';

  const markerX = (plotFraction: number) =>
    ((PAD.left + Math.min(0.97, plotFraction) * PLOT_W) / W) * 100;

  return (
    <LayoutGroup id={`latency-histogram-${uid}`}>
      <div className={cn('surface-frame font-mono-num flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-3.5 w-3.5" style={{ color: 'var(--chart-blue)' }} />
              <span className="text-[13px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">
                Latency Histogram
              </span>
              <span className="text-[11px] text-[var(--fg-subtle)]">
                · {stats.total.toLocaleString('en-US')} reqs
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--fg-subtle)]">
              {dataset.fullLabel} · SLA ≤ {dataset.targetMs} ms
            </div>
          </div>

          {/* Scoped Metric Tabs */}
          <div
            role="tablist"
            aria-label="Latency metric"
            className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px]"
          >
            {METRIC_ORDER.map((key) => {
              const active = metric === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMetric(key);
                    setHoveredIdx(null);
                  }}
                  className={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`latency-metric-pill-${uid}`}
                      transition={SPRING_CRISP}
                      className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <span>{METRIC_DATA[key].label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Flat Surface-Inset Percentile Strip (zero separate nested cards) */}
        <div className="surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden">
          {percentileChips.map((chip) => {
            const isFocused = focusedPercentile === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onMouseEnter={() => setFocusedPercentile(chip.key)}
                onMouseLeave={() => setFocusedPercentile(null)}
                onClick={() =>
                  setFocusedPercentile((prev) => (prev === chip.key ? null : chip.key))
                }
                className={cn(
                  'cursor-pointer px-3 py-2 text-left transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)]',
                  isFocused && 'bg-[var(--surface-hover)]'
                )}
              >
                <div className="flex items-center justify-between gap-1 text-[10.5px] text-[var(--fg-subtle)]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--fg-muted)]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: chip.colorVar }}
                    />
                    {chip.label}
                  </span>
                  <span className="hidden sm:inline">{chip.sublabel}</span>
                </div>
                <div className="mt-1 text-[15px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]">
                  <AnimatedCount value={chip.value} suffix=" ms" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive SVG Histogram + Smooth Monotone Density Envelope */}
        <div
          ref={plotRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          onPointerLeave={() => setHoveredIdx(null)}
          className="relative w-full cursor-crosshair touch-none select-none"
        >
          <svg
            key={metric}
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full overflow-visible"
            role="img"
            aria-label={`${dataset.fullLabel} latency distribution histogram`}
          >
            <defs>
              <clipPath id={barClipId}>
                <rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} />
              </clipPath>

              <linearGradient id={densityFillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines */}
            {stats.yTicks.map((val) => {
              const y = BASELINE_Y - (val / stats.niceCeiling) * PLOT_H;
              return (
                <g key={val}>
                  <line
                    x1={PAD.left}
                    x2={W - PAD.right}
                    y1={y}
                    y2={y}
                    stroke={val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'}
                    strokeWidth="1"
                    shapeRendering="crispEdges"
                  />
                  <text
                    x={PAD.left - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="var(--fg-subtle)"
                    fontSize="10.5"
                  >
                    {formatCountTick(val)}
                  </text>
                </g>
              );
            })}

            {/* Density Gradient Wash */}
            <motion.path
              d={geometry.densityAreaPath}
              fill={`url(#${densityFillId})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.48, delay: 0.1, ease: EASE_OUT_FAST }}
            />

            {/* Histogram Bars with Manim LaggedStart Cadence */}
            <g clipPath={`url(#${barClipId})`}>
              {geometry.bars.map((bar, idx) => {
                const isHighlighted = activeIdx === idx;
                const isDimmed = activeIdx !== null && activeIdx !== idx;
                const meta = getBucketMeta(idx);
                const baseOpacity =
                  idx <= stats.p50.bucketIndex
                    ? 0.24
                    : idx <= stats.p95.bucketIndex
                      ? 0.34
                      : idx <= stats.p99.bucketIndex
                        ? 0.44
                        : 0.48;
                const { delay, duration } = laggedStagger(idx, geometry.bars.length, {
                  lagRatio: 0.08,
                  itemDuration: 0.42,
                  maxTotalDelay: 0.24,
                });

                return (
                  <motion.rect
                    key={idx}
                    x={bar.x}
                    width={bar.barW}
                    rx={3}
                    fill={meta.colorVar}
                    initial={{ y: BASELINE_Y, height: 0, opacity: 0 }}
                    animate={{
                      y: bar.y,
                      height: bar.barH + 3,
                      opacity: isHighlighted ? 0.92 : isDimmed ? baseOpacity * 0.5 : baseOpacity,
                    }}
                    transition={{
                      y: { duration, delay, ease: EASE_CHART },
                      height: { duration, delay, ease: EASE_CHART },
                      opacity: { duration: 0.14, ease: EASE_OUT_FAST },
                    }}
                  />
                );
              })}
            </g>

            {/* Knockout Surface Halo + Smooth Monotone Density Curve */}
            <motion.path
              d={geometry.densityPath}
              fill="none"
              stroke="var(--surface)"
              strokeWidth="4.2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.68, ease: EASE_CHART }}
            />
            <motion.path
              d={geometry.densityPath}
              fill="none"
              stroke="var(--chart-blue)"
              strokeWidth="1.75"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.68, ease: EASE_CHART }}
            />

            {/* Sparse X-Axis Latency Labels */}
            {xTickIndices.map((idx, pos) => {
              const b = geometry.bars[idx];
              const isLast = pos === xTickIndices.length - 1;
              return (
                <text
                  key={idx}
                  x={isLast ? W - PAD.right : pos === 0 ? PAD.left : b.centerX}
                  y={H - 6}
                  textAnchor={pos === 0 ? 'start' : isLast ? 'end' : 'middle'}
                  fill="var(--fg-subtle)"
                  fontSize="10.5"
                >
                  {isLast ? `${b.maxMs}ms` : `${b.minMs}ms`}
                </text>
              );
            })}
          </svg>

          {/* Percentile Hairline Markers */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {(
              [
                {
                  key: 'p50' as const,
                  label: 'P50',
                  leftPct: markerX(stats.p50.plotFraction),
                  color: 'var(--fg-subtle)',
                  lineCls: 'border-zinc-400/50 dark:border-zinc-500/55',
                },
                {
                  key: 'p95' as const,
                  label: 'P95',
                  leftPct: markerX(stats.p95.plotFraction),
                  color: 'var(--chart-blue)',
                  lineCls: 'border-sky-500/45 dark:border-sky-400/50',
                },
                {
                  key: 'p99' as const,
                  label: 'P99',
                  leftPct: markerX(stats.p99.plotFraction),
                  color: 'var(--chart-amber)',
                  lineCls: 'border-amber-500/55 dark:border-amber-400/55',
                },
              ]
            ).map((m) => (
              <motion.div
                key={m.key}
                initial={false}
                animate={{
                  left: `${m.leftPct}%`,
                  opacity:
                    focusedPercentile === null || focusedPercentile === m.key ? 0.95 : 0.24,
                }}
                transition={{ duration: 0.32, ease: EASE_OUT_FAST }}
                style={{
                  top: '2px',
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }}
                className="absolute -translate-x-1/2"
              >
                <span
                  style={{ color: m.color }}
                  className="absolute top-0 left-1/2 -translate-x-1/2 text-[9.5px] font-medium tracking-[-0.01em]"
                >
                  {m.label}
                </span>
                <div
                  className={cn(
                    'absolute top-4 bottom-0 left-1/2 -translate-x-1/2 border-l border-dashed',
                    m.lineCls
                  )}
                />
              </motion.div>
            ))}
          </div>

          {/* 90ms Smooth Pointer Scrub Crosshair + Popover */}
          {activeBar && activeMeta && (
            <>
              <div
                aria-hidden="true"
                style={{
                  left: `${activeLeftPct}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }}
                className="chart-scrub-smooth pointer-events-none absolute z-10 w-[1px] bg-black/14 dark:bg-white/18"
              />

              <div
                aria-hidden="true"
                style={{
                  left: `${activeLeftPct}%`,
                  top: `${activeTopPct}%`,
                  borderColor: activeMeta.colorVar,
                }}
                className="chart-scrub-smooth pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]"
              />

              {hoveredIdx !== null && (
                <div
                  style={{
                    left:
                      tooltipSide === 'left'
                        ? `calc(${activeLeftPct}% - 14px)`
                        : `calc(${activeLeftPct}% + 14px)`,
                    top: '20px',
                    transform: tooltipSide === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                  }}
                  className="chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[178px] px-3 py-2.5 text-[11.5px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--fg-strong)]">
                      {activeBar.minMs}–{activeBar.maxMs} ms
                    </span>
                    <span
                      className={cn(
                        'rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium',
                        activeMeta.badgeClass
                      )}
                    >
                      {activeMeta.label}
                    </span>
                  </div>

                  <div className="mt-1.5 space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: activeMeta.colorVar }}
                        />
                        Requests
                      </span>
                      <span className="font-medium text-[var(--fg-strong)]">
                        {activeBar.count.toLocaleString('en-US')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-[11px]">
                      <span className="text-[var(--fg-subtle)]">Share · CDF</span>
                      <span className="text-[var(--fg-muted)]">
                        {activeBar.sharePct}% · {activeBar.cdfPct}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Fixed-Height Hairline Bucket Inspector Footer */}
        <div className="mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11.5px]">
          <div className="flex items-center gap-2">
            <span className="text-[var(--fg-subtle)]">
              {activeBar ? 'Bucket' : 'Peak bucket'}
            </span>
            <span className="font-medium text-[var(--fg-strong)]">
              {inspectedBar.minMs}–{inspectedBar.maxMs} ms
            </span>
            <span
              className={cn(
                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                inspectedMeta.badgeClass
              )}
            >
              {inspectedMeta.label}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <span className="font-medium text-[var(--fg-strong)]">
              {inspectedBar.count.toLocaleString('en-US')} reqs
            </span>
            <span className="text-[var(--fg-subtle)]">
              ({inspectedBar.sharePct}% · P{Math.round(inspectedBar.cdfPct)})
            </span>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
