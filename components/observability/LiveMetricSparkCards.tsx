import React, { useId, useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Activity } from 'lucide-react';
import {
  buildSmoothPath,
  cn,
  EASE_CHART,
  EASE_OUT_FAST,
  SPRING_CRISP,
  useOlaValue,
} from '../../foundations/lib/utils';
import { AnimatedCost, AnimatedCount } from '../../foundations/components/ui/primitives';

type TimeRange = '1h' | '6h' | '24h';

interface SparkMetricConfig {
  id: 'rpm' | 'latency' | 'tokens' | 'spend';
  label: string;
  stroke: string;
  kind: 'count' | 'cost';
  suffix?: string;
  formatCompact: (v: number) => string;
  series: Record<TimeRange, number[]>;
}

const POINT_COUNT = 20;

const TIMESTAMPS: Record<TimeRange, string[]> = {
  '1h': [
    '11:03', '11:06', '11:09', '11:12', '11:15', '11:18', '11:21', '11:24', '11:27', '11:30',
    '11:33', '11:36', '11:39', '11:42', '11:45', '11:48', '11:51', '11:54', '11:57', '12:00',
  ],
  '6h': [
    '06:18', '06:36', '06:54', '07:12', '07:30', '07:48', '08:06', '08:24', '08:42', '09:00',
    '09:18', '09:36', '09:54', '10:12', '10:30', '10:48', '11:06', '11:24', '11:42', '12:00',
  ],
  '24h': [
    '13:00', '14:15', '15:30', '16:45', '18:00', '19:15', '20:30', '21:45', '23:00', '00:15',
    '01:30', '02:45', '04:00', '05:15', '06:30', '07:45', '09:00', '10:15', '11:00', '12:00',
  ],
};

const METRICS: SparkMetricConfig[] = [
  {
    id: 'rpm',
    label: 'Requests / min',
    stroke: 'var(--chart-blue)',
    kind: 'count',
    formatCompact: (v) => `${Math.round(v).toLocaleString('en-US')}`,
    series: {
      '1h': [940, 985, 1020, 1065, 1110, 1090, 1145, 1210, 1295, 1340, 1280, 1240, 1275, 1315, 1390, 1420, 1365, 1310, 1290, 1324],
      '6h': [680, 720, 760, 810, 890, 940, 1015, 1090, 1160, 1240, 1295, 1330, 1280, 1225, 1260, 1310, 1355, 1380, 1345, 1324],
      '24h': [820, 910, 980, 1040, 990, 860, 740, 620, 510, 440, 410, 430, 495, 610, 780, 960, 1150, 1280, 1340, 1324],
    },
  },
  {
    id: 'latency',
    label: 'P95 Latency',
    stroke: 'var(--chart-violet)',
    kind: 'count',
    suffix: ' ms',
    formatCompact: (v) => `${Math.round(v)}ms`,
    series: {
      '1h': [142, 138, 145, 151, 148, 156, 162, 174, 198, 212, 189, 176, 164, 158, 169, 173, 155, 149, 144, 146],
      '6h': [128, 131, 134, 139, 145, 152, 149, 164, 178, 185, 192, 184, 171, 162, 158, 166, 159, 151, 148, 146],
      '24h': [154, 162, 171, 168, 158, 144, 132, 124, 118, 115, 114, 119, 126, 135, 146, 162, 178, 169, 152, 146],
    },
  },
  {
    id: 'tokens',
    label: 'Token Rate',
    stroke: 'var(--chart-green)',
    kind: 'count',
    suffix: 'k/s',
    formatCompact: (v) => `${v.toFixed(1)}k`,
    series: {
      '1h': [31.2, 32.8, 34.1, 35.6, 37.2, 36.4, 38.9, 41.2, 44.8, 46.5, 43.9, 42.1, 43.4, 45.2, 48.1, 49.4, 46.8, 44.5, 43.2, 44.6],
      '6h': [22.4, 24.1, 25.8, 28.0, 30.6, 32.4, 35.2, 38.1, 40.4, 43.2, 45.1, 46.0, 44.2, 41.8, 43.1, 45.0, 46.4, 47.2, 45.3, 44.6],
      '24h': [28.4, 31.8, 34.5, 36.2, 33.9, 29.1, 24.6, 20.4, 16.8, 14.2, 13.5, 14.4, 16.9, 21.3, 27.8, 34.6, 40.8, 44.9, 46.2, 44.6],
    },
  },
  {
    id: 'spend',
    label: 'Spend / hr',
    stroke: 'var(--chart-amber)',
    kind: 'cost',
    formatCompact: (v) => `$${v.toFixed(2)}`,
    series: {
      '1h': [13.2, 13.8, 14.3, 14.9, 15.6, 15.2, 16.1, 17.3, 18.9, 19.6, 18.4, 17.8, 18.1, 18.9, 20.1, 20.6, 19.5, 18.6, 18.1, 18.74],
      '6h': [9.8, 10.4, 11.2, 12.1, 13.2, 14.1, 15.2, 16.4, 17.5, 18.6, 19.4, 19.8, 19.0, 18.0, 18.5, 19.2, 19.7, 20.0, 19.1, 18.74],
      '24h': [12.1, 13.5, 14.8, 15.4, 14.3, 12.4, 10.6, 8.9, 7.4, 6.2, 5.9, 6.3, 7.5, 9.4, 12.0, 14.9, 17.6, 19.2, 19.6, 18.74],
    },
  },
];

const SVG_W = 240;
const SVG_H = 62;
const PAD_X = 6;
const PAD_TOP = 8;
const PAD_BOTTOM = 6;
const BASELINE_Y = SVG_H - PAD_BOTTOM;
const INNER_H = BASELINE_Y - PAD_TOP;
const GRID_FRACTIONS = [0, 0.5, 1] as const;

interface Point {
  x: number;
  y: number;
}

function buildPoints(values: number[]): Point[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 0.001);
  const paddedMin = min - span * 0.08;
  const paddedSpan = span * 1.16;
  const innerW = SVG_W - PAD_X * 2;

  return values.map((v, idx) => ({
    x: PAD_X + (idx / Math.max(1, values.length - 1)) * innerW,
    y: PAD_TOP + INNER_H - ((v - paddedMin) / paddedSpan) * INNER_H,
  }));
}

function buildAreaPath(linePath: string, pts: Point[]): string {
  if (pts.length === 0) return '';
  const last = pts[pts.length - 1];
  const first = pts[0];
  return `${linePath} L ${last.x.toFixed(2)} ${BASELINE_Y} L ${first.x.toFixed(2)} ${BASELINE_Y} Z`;
}

function samplePointAt(pts: Point[], fractionalIdx: number): Point {
  if (pts.length === 0) return { x: 0, y: 0 };
  const clamped = Math.max(0, Math.min(pts.length - 1, fractionalIdx));
  const lo = Math.floor(clamped);
  const hi = Math.min(pts.length - 1, lo + 1);
  const t = clamped - lo;
  return {
    x: pts[lo].x + (pts[hi].x - pts[lo].x) * t,
    y: pts[lo].y + (pts[hi].y - pts[lo].y) * t,
  };
}

export const LiveMetricSparkCards: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [range, setRange] = useState<TimeRange>('1h');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [activeCardId, setActiveCardId] = useState<SparkMetricConfig['id'] | null>(null);

  const activeIdx = hoverIndex ?? POINT_COUNT - 1;
  const smoothIdx = useOlaValue(activeIdx, 140, 0.01);
  const activeTimestamp = TIMESTAMPS[range][activeIdx];
  const isScrubbing = hoverIndex !== null;

  const computedMetrics = useMemo(() => {
    return METRICS.map((metric) => {
      const data = metric.series[range];
      const pts = buildPoints(data);
      const linePath = buildSmoothPath(pts);
      const areaPath = buildAreaPath(linePath, pts);
      const min = Math.min(...data);
      const max = Math.max(...data);
      const avg = data.reduce((s, n) => s + n, 0) / data.length;
      return { metric, data, pts, linePath, areaPath, min, max, avg };
    });
  }, [range]);

  const handlePointerMove = (
    cardId: SparkMetricConfig['id'],
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const innerPadRatio = PAD_X / SVG_W;
    const rawRatio = (e.clientX - rect.left) / rect.width;
    const clamped = Math.max(
      0,
      Math.min(1, (rawRatio - innerPadRatio) / (1 - innerPadRatio * 2))
    );
    const idx = Math.round(clamped * (POINT_COUNT - 1));
    setHoverIndex(idx);
    setActiveCardId(cardId);
  };

  const clearHover = () => {
    setHoverIndex(null);
    setActiveCardId(null);
  };

  return (
    <LayoutGroup id={`live-metric-spark-${uid}`}>
      <div className={cn('surface-frame font-mono-num flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5" style={{ color: 'var(--chart-blue)' }} />
            <span className="text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">
              Synchronized Telemetry
            </span>
            <span className="rounded-[5px] bg-[var(--chart-tile)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-muted)]">
              {isScrubbing ? `Scrubbing · ${activeTimestamp}` : `Live · ${activeTimestamp}`}
            </span>
          </div>

          {/* Timeframe Segmented Switch */}
          <div
            role="tablist"
            aria-label="Telemetry timeframe"
            className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]"
          >
            {(['1h', '6h', '24h'] as TimeRange[]).map((r) => {
              const active = range === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setRange(r);
                    clearHover();
                  }}
                  className={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`spark-range-pill-${uid}`}
                      transition={SPRING_CRISP}
                      className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <span>{r}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline-Divided 2x2 Telemetry Grid (zero nested card shadows) */}
        <div
          className="grid grid-cols-1 overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)] sm:grid-cols-2"
          onPointerLeave={clearHover}
        >
          {computedMetrics.map(
            ({ metric, data, pts, linePath, areaPath, min, max, avg }, cellIdx) => {
              const value = data[activeIdx];
              const deltaPct = Math.round(((value - avg) / avg) * 100);
              const glidePt = samplePointAt(pts, smoothIdx);
              const leftPct = (glidePt.x / SVG_W) * 100;
              const topPct = (glidePt.y / SVG_H) * 100;
              const tooltipSide: 'left' | 'right' = leftPct > 54 ? 'left' : 'right';
              const showPopover = isScrubbing && activeCardId === metric.id;

              const deltaPositiveIsGood = metric.id !== 'latency' && metric.id !== 'spend';
              const deltaTone =
                deltaPct === 0
                  ? 'bg-[var(--chart-tile)] text-[var(--fg-subtle)]'
                  : (deltaPct > 0) === deltaPositiveIsGood
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                    : 'bg-amber-500/14 text-amber-700 dark:text-amber-300';

              const gradId = `spark-fill-${metric.id}-${uid}`;

              return (
                <div
                  key={metric.id}
                  className={cn(
                    'relative flex flex-col justify-between bg-[var(--surface)] p-3.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]',
                    cellIdx > 0 && 'border-t border-[var(--hairline)]',
                    cellIdx === 1 && 'sm:border-t-0',
                    cellIdx % 2 === 1 && 'sm:border-l sm:border-[var(--hairline)]'
                  )}
                >
                  {/* Metric Top Strip */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--fg-subtle)]">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: metric.stroke }}
                        />
                        <span>{metric.label}</span>
                      </div>
                      <div className="mt-1 text-[20px] leading-none font-medium tracking-[-0.025em] text-[var(--fg-strong)]">
                        {metric.kind === 'cost' ? (
                          <AnimatedCost value={value} />
                        ) : (
                          <AnimatedCount value={value} suffix={metric.suffix} />
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end">
                      <span
                        className={cn(
                          'rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                          deltaTone
                        )}
                      >
                        {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                      </span>
                      <div className="mt-1 text-[10px] text-[var(--fg-subtle)]">
                        {isScrubbing ? activeTimestamp : 'vs avg'}
                      </div>
                    </div>
                  </div>

                  {/* Synchronized Interactive SVG Sparkline */}
                  <div
                    onPointerMove={(e) => handlePointerMove(metric.id, e)}
                    onPointerDown={(e) => handlePointerMove(metric.id, e)}
                    onPointerLeave={() => setActiveCardId(null)}
                    className="relative mt-2.5 h-[62px] w-full cursor-crosshair touch-none select-none"
                  >
                    <svg
                      key={`${metric.id}-${range}`}
                      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                      preserveAspectRatio="none"
                      className="block h-full w-full overflow-visible"
                      role="img"
                      aria-label={`${metric.label} sparkline`}
                    >
                      <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={metric.stroke} stopOpacity="0.16" />
                          <stop offset="100%" stopColor={metric.stroke} stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      {/* Crisp Horizontal Gridlines (zero vertical lines) */}
                      {GRID_FRACTIONS.map((fraction) => {
                        const y = PAD_TOP + INNER_H * fraction;
                        const isZero = fraction === 1;
                        return (
                          <line
                            key={fraction}
                            x1={PAD_X}
                            x2={SVG_W - PAD_X}
                            y1={y}
                            y2={y}
                            stroke={isZero ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'}
                            strokeWidth="1"
                            shapeRendering="crispEdges"
                          />
                        );
                      })}

                      {/* Airy Gradient Area Wash */}
                      <motion.path
                        d={areaPath}
                        fill={`url(#${gradId})`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.48, delay: 0.12, ease: EASE_OUT_FAST }}
                      />

                      {/* Knockout Surface Halo Beneath Line */}
                      <motion.path
                        d={linePath}
                        fill="none"
                        stroke="var(--surface)"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.64, ease: EASE_CHART }}
                      />

                      {/* Crisp Monotone Non-Scaling Curve */}
                      <motion.path
                        d={linePath}
                        fill="none"
                        stroke={metric.stroke}
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.64, ease: EASE_CHART }}
                      />
                    </svg>

                    {/* Velocity-Preserving Ola Crosshair */}
                    {isScrubbing && (
                      <div
                        aria-hidden="true"
                        style={{
                          left: `${leftPct}%`,
                          top: `${(PAD_TOP / SVG_H) * 100}%`,
                          bottom: `${(PAD_BOTTOM / SVG_H) * 100}%`,
                        }}
                        className="pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/45 dark:border-zinc-400/45"
                      />
                    )}

                    {/* Velocity-Preserving Hollow Ring Dot */}
                    <div
                      aria-hidden="true"
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        borderColor: metric.stroke,
                        opacity: isScrubbing ? 1 : 0.9,
                      }}
                      className="pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]"
                    />

                    {/* Auto-Flipping Floating Tooltip Popover on Active Metric */}
                    {showPopover && (
                      <div
                        style={{
                          left:
                            tooltipSide === 'left'
                              ? `calc(${leftPct}% - 12px)`
                              : `calc(${leftPct}% + 12px)`,
                          top: '2px',
                          transform:
                            tooltipSide === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                        }}
                        className="chart-tooltip-popover pointer-events-none absolute z-30 min-w-[132px] px-2.5 py-2 text-[11px]"
                      >
                        <div className="text-[10px] text-[var(--fg-subtle)]">{activeTimestamp}</div>
                        <div className="mt-1 flex items-center justify-between gap-2.5">
                          <span className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: metric.stroke }}
                            />
                            {metric.formatCompact(value)}
                          </span>
                          <span
                            className={cn(
                              'text-[10px] font-medium',
                              deltaPct === 0
                                ? 'text-[var(--fg-subtle)]'
                                : (deltaPct > 0) === deltaPositiveIsGood
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-300'
                            )}
                          >
                            {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Flat Hairline-Separated Range Strip */}
                  <div className="mt-2.5 grid grid-cols-3 gap-1 border-t border-[var(--hairline)] pt-2 text-[10.5px]">
                    <div className="flex items-center justify-between sm:block">
                      <span className="text-[var(--fg-subtle)]">Low </span>
                      <span className="font-medium text-[var(--fg-muted)]">
                        {metric.formatCompact(min)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between sm:block sm:text-center">
                      <span className="text-[var(--fg-subtle)]">Avg </span>
                      <span className="font-medium text-[var(--fg-muted)]">
                        {metric.formatCompact(avg)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between sm:block sm:text-right">
                      <span className="text-[var(--fg-subtle)]">Peak </span>
                      <span className="font-medium text-[var(--fg)]">
                        {metric.formatCompact(max)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }
          )}
        </div>
      </div>
    </LayoutGroup>
  );
};
