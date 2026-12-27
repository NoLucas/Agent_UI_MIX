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
  useOlaValue,
} from '../../foundations/lib/utils';
import { AnimatedCount, BlurSwapLabel } from '../../foundations/components/ui/primitives';

type RangeKey = '7d' | '14d' | '30d';
type SeriesFocus = 'all' | 'autonomous' | 'approvals';

interface DayPoint {
  id: string;
  label: string;
  shortLabel: string;
  autonomous: number;
  approvals: number;
}

const RANGE_DATA: Record<RangeKey, { subtitle: string; points: DayPoint[] }> = {
  '7d': {
    subtitle: 'Daily runs · May 10 – May 16',
    points: [
      { id: '7-1', label: 'Sun · May 10', shortLabel: 'Sun', autonomous: 142, approvals: 18 },
      { id: '7-2', label: 'Mon · May 11', shortLabel: 'Mon', autonomous: 218, approvals: 34 },
      { id: '7-3', label: 'Tue · May 12', shortLabel: 'Tue', autonomous: 264, approvals: 29 },
      { id: '7-4', label: 'Wed · May 13', shortLabel: 'Wed', autonomous: 238, approvals: 41 },
      { id: '7-5', label: 'Thu · May 14', shortLabel: 'Thu', autonomous: 312, approvals: 27 },
      { id: '7-6', label: 'Fri · May 15', shortLabel: 'Fri', autonomous: 289, approvals: 22 },
      { id: '7-7', label: 'Sat · May 16', shortLabel: 'Sat', autonomous: 196, approvals: 14 },
    ],
  },
  '14d': {
    subtitle: 'Daily runs · May 3 – May 16',
    points: [
      { id: '14-1', label: 'May 3', shortLabel: '3', autonomous: 128, approvals: 24 },
      { id: '14-2', label: 'May 4', shortLabel: '4', autonomous: 184, approvals: 31 },
      { id: '14-3', label: 'May 5', shortLabel: '5', autonomous: 205, approvals: 36 },
      { id: '14-4', label: 'May 6', shortLabel: '6', autonomous: 192, approvals: 28 },
      { id: '14-5', label: 'May 7', shortLabel: '7', autonomous: 246, approvals: 33 },
      { id: '14-6', label: 'May 8', shortLabel: '8', autonomous: 231, approvals: 26 },
      { id: '14-7', label: 'May 9', shortLabel: '9', autonomous: 164, approvals: 19 },
      { id: '14-8', label: 'May 10', shortLabel: '10', autonomous: 142, approvals: 18 },
      { id: '14-9', label: 'May 11', shortLabel: '11', autonomous: 218, approvals: 34 },
      { id: '14-10', label: 'May 12', shortLabel: '12', autonomous: 264, approvals: 29 },
      { id: '14-11', label: 'May 13', shortLabel: '13', autonomous: 238, approvals: 41 },
      { id: '14-12', label: 'May 14', shortLabel: '14', autonomous: 312, approvals: 27 },
      { id: '14-13', label: 'May 15', shortLabel: '15', autonomous: 289, approvals: 22 },
      { id: '14-14', label: 'May 16', shortLabel: '16', autonomous: 196, approvals: 14 },
    ],
  },
  '30d': {
    subtitle: '3-day rollups · Apr 17 – May 16',
    points: [
      { id: '30-1', label: 'Apr 17 – 19', shortLabel: 'A17', autonomous: 410, approvals: 86 },
      { id: '30-2', label: 'Apr 20 – 22', shortLabel: 'A20', autonomous: 468, approvals: 92 },
      { id: '30-3', label: 'Apr 23 – 25', shortLabel: 'A23', autonomous: 512, approvals: 78 },
      { id: '30-4', label: 'Apr 26 – 28', shortLabel: 'A26', autonomous: 486, approvals: 84 },
      { id: '30-5', label: 'Apr 29 – May 1', shortLabel: 'A29', autonomous: 564, approvals: 74 },
      { id: '30-6', label: 'May 2 – 4', shortLabel: 'M2', autonomous: 618, approvals: 81 },
      { id: '30-7', label: 'May 5 – 7', shortLabel: 'M5', autonomous: 643, approvals: 97 },
      { id: '30-8', label: 'May 8 – 10', shortLabel: 'M8', autonomous: 537, approvals: 63 },
      { id: '30-9', label: 'May 11 – 13', shortLabel: 'M11', autonomous: 720, approvals: 104 },
      { id: '30-10', label: 'May 14 – 16', shortLabel: 'M14', autonomous: 797, approvals: 63 },
    ],
  },
};

const RANGES: RangeKey[] = ['7d', '14d', '30d'];

const W = 540;
const H = 202;
const PAD = { top: 16, right: 12, bottom: 26, left: 38 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const BASELINE_Y = PAD.top + PLOT_H;

export const AnimatedBarChart: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [range, setRange] = useState<RangeKey>('7d');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [seriesFocus, setSeriesFocus] = useState<SeriesFocus>('all');
  const [showTrend, setShowTrend] = useState(true);
  const plotRef = useRef<HTMLDivElement | null>(null);

  const { subtitle, points } = RANGE_DATA[range];

  const stats = useMemo(() => {
    const totalAuto = points.reduce((sum, p) => sum + p.autonomous, 0);
    const totalApprovals = points.reduce((sum, p) => sum + p.approvals, 0);
    const total = totalAuto + totalApprovals;
    const autoPct = total > 0 ? Math.round((totalAuto / total) * 1000) / 10 : 0;
    const peakTotal = Math.max(...points.map((p) => p.autonomous + p.approvals), 1);
    const step = peakTotal > 500 ? 250 : 100;
    const niceCeiling = Math.ceil(peakTotal / step) * step;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceCeiling * f));
    return { totalAuto, totalApprovals, total, autoPct, niceCeiling, yTicks };
  }, [points]);

  const layout = useMemo(() => {
    const n = points.length;
    const slotW = PLOT_W / n;
    const barGap = n >= 14 ? 2 : 3.5;
    const barW = Math.min(18, Math.max(5.5, (slotW * 0.62 - barGap) / 2));

    const yOf = (val: number) => BASELINE_Y - (val / stats.niceCeiling) * PLOT_H;

    const cols = points.map((p, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const autoY = yOf(p.autonomous);
      const autoH = Math.max(2, BASELINE_Y - autoY);
      const appY = yOf(p.approvals);
      const appH = Math.max(2, BASELINE_Y - appY);
      const totalVal = p.autonomous + p.approvals;
      const totalY = yOf(totalVal);

      return {
        ...p,
        i,
        centerX,
        autoX: centerX - barGap / 2 - barW,
        autoY,
        autoH,
        appX: centerX + barGap / 2,
        appY,
        appH,
        totalVal,
        totalY,
        autoPct: totalVal > 0 ? Math.round((p.autonomous / totalVal) * 1000) / 10 : 0,
      };
    });

    const trendPts = cols.map((c) => ({ x: c.centerX, y: c.totalY }));
    const trendPath = buildSmoothPath(trendPts);
    const trendAreaPath =
      trendPts.length > 0
        ? `${trendPath} L ${trendPts[trendPts.length - 1].x.toFixed(2)} ${BASELINE_Y} L ${trendPts[0].x.toFixed(2)} ${BASELINE_Y} Z`
        : '';

    return { cols, barW, slotW, trendPath, trendAreaPath };
  }, [points, stats.niceCeiling]);

  const activeCol = hoverIdx !== null ? layout.cols[hoverIdx] ?? null : null;

  const targetDotY = activeCol
    ? seriesFocus === 'approvals'
      ? activeCol.appY
      : showTrend && seriesFocus === 'all'
        ? activeCol.totalY
        : activeCol.autoY
    : null;

  const lastXRef = useRef(layout.cols[layout.cols.length - 1]?.centerX ?? PAD.left);
  const lastYRef = useRef(layout.cols[layout.cols.length - 1]?.totalY ?? BASELINE_Y);
  if (activeCol && targetDotY !== null) {
    lastXRef.current = activeCol.centerX;
    lastYRef.current = targetDotY;
  }

  const smoothX = useOlaValue(activeCol ? activeCol.centerX : lastXRef.current, 105, 0.05);
  const smoothY = useOlaValue(targetDotY !== null ? targetDotY : lastYRef.current, 105, 0.05);

  const displayTotal = activeCol ? activeCol.totalVal : stats.total;
  const displayAuto = activeCol ? activeCol.autonomous : stats.totalAuto;
  const displayApprovals = activeCol ? activeCol.approvals : stats.totalApprovals;
  const displayAutoPct = activeCol ? activeCol.autoPct : stats.autoPct;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * points.length);
    setHoverIdx(Math.max(0, Math.min(points.length - 1, idx)));
  };

  const handlePlotKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? 0 : Math.min(points.length - 1, prev + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? points.length - 1 : Math.max(0, prev - 1)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHoverIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHoverIdx(points.length - 1);
    } else if (e.key === 'Escape') {
      setHoverIdx(null);
    }
  };

  const toggleSeries = (target: 'autonomous' | 'approvals') => {
    setSeriesFocus((prev) => (prev === target ? 'all' : target));
  };

  const leftPct = (smoothX / W) * 100;
  const dotTopPct = (smoothY / H) * 100;
  const dotColor =
    seriesFocus === 'approvals'
      ? 'var(--chart-amber)'
      : showTrend && seriesFocus === 'all'
        ? 'var(--chart-slate-line)'
        : 'var(--chart-blue)';
  const tooltipSide: 'left' | 'right' = leftPct > 56 ? 'left' : 'right';

  const clipId = `bar-clip-${uid}`;
  const trendFillId = `bar-trend-fill-${uid}`;
  const autoGradId = `bar-auto-grad-${uid}`;
  const appGradId = `bar-app-grad-${uid}`;

  return (
    <LayoutGroup id={`pack09-animated-bar-${uid}`}>
      <div className={cn('surface-frame font-mono-num flex flex-col p-5', className)}>
        {/* Header & Range Switcher */}
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-3.5 w-3.5" style={{ color: 'var(--chart-blue)' }} />
              <span className="text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">
                Autonomy vs. Approvals
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--fg-subtle)]">
              <BlurSwapLabel text={subtitle} />
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Date range"
            className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]"
          >
            {RANGES.map((key) => {
              const active = range === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setRange(key);
                    setHoverIdx(null);
                  }}
                  className={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`pack09-bar-range-pill-${uid}`}
                      transition={SPRING_CRISP}
                      className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <span>{key}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Series Legend */}
        <div className="mb-3 flex flex-wrap items-center gap-1.5 text-[11px]">
          <button
            type="button"
            aria-pressed={seriesFocus !== 'approvals'}
            onClick={() => toggleSeries('autonomous')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              seriesFocus === 'approvals'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )}
          >
            <span
              className="h-2 w-2 rounded-[2.5px]"
              style={{ backgroundColor: 'var(--chart-blue)' }}
            />
            <span className="text-[var(--fg-muted)]">Autonomous</span>
          </button>

          <button
            type="button"
            aria-pressed={seriesFocus !== 'autonomous'}
            onClick={() => toggleSeries('approvals')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              seriesFocus === 'autonomous'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )}
          >
            <span
              className="h-2 w-2 rounded-[2.5px]"
              style={{ backgroundColor: 'var(--chart-amber)' }}
            />
            <span className="text-[var(--fg-muted)]">Approvals</span>
          </button>

          <button
            type="button"
            aria-pressed={showTrend}
            onClick={() => setShowTrend((prev) => !prev)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              showTrend
                ? 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
                : 'opacity-45 hover:opacity-80'
            )}
          >
            <span
              className="h-[2px] w-2.5 rounded-full"
              style={{ backgroundColor: 'var(--chart-slate-line)' }}
            />
            <span className="text-[var(--fg-muted)]">Total trend</span>
          </button>
        </div>

        {/* Interactive SVG Plot (Pointer + Keyboard Arrow Scrub) */}
        <div
          ref={plotRef}
          tabIndex={0}
          role="application"
          aria-label="Autonomy versus approvals chart. Use Left and Right arrow keys to inspect bars."
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          onPointerLeave={() => setHoverIdx(null)}
          onBlur={() => setHoverIdx(null)}
          onKeyDown={handlePlotKeyDown}
          className="relative w-full cursor-crosshair touch-none rounded-[8px] select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
        >
          <svg
            key={range}
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full overflow-visible"
            role="img"
            aria-label="Autonomy versus human approvals grouped bar chart"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} />
              </clipPath>

              <linearGradient id={trendFillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.16" />
                <stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0" />
              </linearGradient>

              <linearGradient id={autoGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.92" />
                <stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0.62" />
              </linearGradient>

              <linearGradient id={appGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-amber)" stopOpacity="0.92" />
                <stop offset="100%" stopColor="var(--chart-amber)" stopOpacity="0.64" />
              </linearGradient>
            </defs>

            {/* Crisp Horizontal Gridlines (zero vertical gridlines) */}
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
                    vectorEffect="non-scaling-stroke"
                  />
                  <text
                    x={PAD.left - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="var(--fg-subtle)"
                    fontSize="10.5"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Airy Gradient Area Wash under Total Trend */}
            {showTrend && (
              <motion.path
                d={layout.trendAreaPath}
                fill={`url(#${trendFillId})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: seriesFocus === 'all' ? 1 : 0.22 }}
                transition={{ duration: 0.42, ease: EASE_OUT_FAST }}
              />
            )}

            {/* Grouped Bars with LaggedStart Choreography */}
            <g clipPath={`url(#${clipId})`}>
              {layout.cols.map((col, idx) => {
                const isHovered = hoverIdx === idx;
                const isDimmed = hoverIdx !== null && !isHovered;
                const { delay, duration } = laggedStagger(idx, layout.cols.length, {
                  lagRatio: 0.12,
                  itemDuration: 0.44,
                  maxTotalDelay: 0.22,
                });

                const autoOpacity =
                  seriesFocus === 'approvals' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;
                const appOpacity =
                  seriesFocus === 'autonomous' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;

                return (
                  <g key={col.id}>
                    <motion.rect
                      x={col.autoX}
                      width={layout.barW}
                      rx={3}
                      fill={`url(#${autoGradId})`}
                      initial={{ y: BASELINE_Y, height: 0, opacity: 0 }}
                      animate={{
                        y: col.autoY,
                        height: col.autoH + 3,
                        opacity: autoOpacity,
                      }}
                      transition={{
                        y: { duration, delay, ease: EASE_CHART },
                        height: { duration, delay, ease: EASE_CHART },
                        opacity: { duration: 0.14, ease: EASE_OUT_FAST },
                      }}
                    />

                    <motion.rect
                      x={col.appX}
                      width={layout.barW}
                      rx={3}
                      fill={`url(#${appGradId})`}
                      initial={{ y: BASELINE_Y, height: 0, opacity: 0 }}
                      animate={{
                        y: col.appY,
                        height: col.appH + 3,
                        opacity: appOpacity,
                      }}
                      transition={{
                        y: { duration, delay: delay + 0.025, ease: EASE_CHART },
                        height: { duration, delay: delay + 0.025, ease: EASE_CHART },
                        opacity: { duration: 0.14, ease: EASE_OUT_FAST },
                      }}
                    />
                  </g>
                );
              })}
            </g>

            {/* Smooth Monotone Total Trend Curve with Knockout Surface Halo */}
            {showTrend && (
              <g
                style={{ opacity: seriesFocus === 'all' ? 1 : 0.25 }}
                className="transition-opacity duration-150"
              >
                <motion.path
                  d={layout.trendPath}
                  fill="none"
                  stroke="var(--surface)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.64, delay: 0.08, ease: EASE_CHART }}
                />
                <motion.path
                  d={layout.trendPath}
                  fill="none"
                  stroke="var(--chart-slate-line)"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.64, delay: 0.08, ease: EASE_CHART }}
                />
              </g>
            )}

            {/* X-Axis Labels */}
            {layout.cols.map((col, idx) => {
              const showLabel =
                range !== '14d' || idx % 2 === 0 || idx === layout.cols.length - 1;
              const isHovered = hoverIdx === idx;
              if (!showLabel && !isHovered) return null;
              return (
                <text
                  key={`x-${col.id}`}
                  x={col.centerX}
                  y={H - 6}
                  textAnchor="middle"
                  fill={isHovered ? 'var(--fg-strong)' : 'var(--fg-subtle)'}
                  fontWeight={isHovered ? 500 : 400}
                  fontSize="10.5"
                >
                  {col.shortLabel}
                </text>
              );
            })}
          </svg>

          {/* Ola C¹ Velocity-Preserving Crosshair + Hollow Ring Dot + Auto-Flipping Tooltip */}
          {activeCol && (
            <>
              <div
                aria-hidden="true"
                style={{
                  left: `${leftPct}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }}
                className="pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/40 dark:border-zinc-400/40"
              />

              <div
                aria-hidden="true"
                style={{
                  left: `${leftPct}%`,
                  top: `${dotTopPct}%`,
                  borderColor: dotColor,
                }}
                className="pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]"
              />

              <div
                style={{
                  left:
                    tooltipSide === 'left'
                      ? `calc(${leftPct}% - 14px)`
                      : `calc(${leftPct}% + 14px)`,
                  top: '12px',
                  transform: tooltipSide === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                }}
                className="chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[168px] px-3 py-2.5 text-[11.5px]"
              >
                <div className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--fg-subtle)]">
                  <span>{activeCol.label}</span>
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">
                    {activeCol.autoPct}% auto
                  </span>
                </div>

                <div className="mt-1.5 space-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
                      <span
                        className="h-2 w-2 rounded-[2px]"
                        style={{ backgroundColor: 'var(--chart-blue)' }}
                      />
                      Autonomous
                    </span>
                    <span className="font-medium text-[var(--fg-strong)]">
                      {activeCol.autonomous.toLocaleString('en-US')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
                      <span
                        className="h-2 w-2 rounded-[2px]"
                        style={{ backgroundColor: 'var(--chart-amber)' }}
                      />
                      Approvals
                    </span>
                    <span className="font-medium text-[var(--fg-strong)]">
                      {activeCol.approvals.toLocaleString('en-US')}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-3 border-t border-[var(--hairline)] pt-1">
                    <span className="text-[var(--fg-subtle)]">Total runs</span>
                    <span className="font-medium text-[var(--fg-strong)]">
                      {activeCol.totalVal.toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 3 Flat KPI Summary Sub-Tiles */}
        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="surface-inset px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--fg-subtle)]">
              {activeCol ? activeCol.label : `Total runs · ${range}`}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]">
                <AnimatedCount value={displayTotal} />
              </span>
              <span className="text-[11px] text-[var(--fg-subtle)]">runs</span>
            </div>
          </div>

          <div className="surface-inset px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--chart-blue)' }}
              />
              <span>Autonomous</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]">
                <AnimatedCount value={displayAuto} />
              </span>
              <span className="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                <AnimatedCount value={displayAutoPct} suffix="%" />
              </span>
            </div>
          </div>

          <div className="surface-inset px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--chart-amber)' }}
              />
              <span>Human approvals</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]">
                <AnimatedCount value={displayApprovals} />
              </span>
              <span className="text-[11px] text-[var(--fg-subtle)]">gates</span>
            </div>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
