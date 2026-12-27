import React, { useId, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { AnimatedCount } from '../../foundations/components/ui/primitives';
import { buildSmoothPath, cn, EASE_CHART, SPRING_CRISP, useOlaValue } from '../../foundations/lib/utils';

type RangeKey = '7D' | '30D';
interface Point { label: string; value: number }

const DATA: Record<RangeKey, { delta: string; points: Point[] }> = {
  '7D': {
    delta: '+11.4%',
    points: [
      { label: 'Mon', value: 4280 }, { label: 'Tue', value: 4920 }, { label: 'Wed', value: 4610 },
      { label: 'Thu', value: 5540 }, { label: 'Fri', value: 6180 }, { label: 'Sat', value: 5390 },
      { label: 'Sun', value: 5860 },
    ],
  },
  '30D': {
    delta: '+24.8%',
    points: [
      { label: 'May 01', value: 3640 }, { label: 'May 04', value: 3980 }, { label: 'May 07', value: 4410 },
      { label: 'May 10', value: 4190 }, { label: 'May 13', value: 4780 }, { label: 'May 16', value: 5120 },
      { label: 'May 19', value: 4860 }, { label: 'May 22', value: 5490 }, { label: 'May 25', value: 5760 },
      { label: 'May 28', value: 5620 }, { label: 'May 30', value: 6240 },
    ],
  },
};

const W = 480;
const H = 152;
const PAD = { top: 12, right: 12, bottom: 22, left: 38 };
const PW = W - PAD.left - PAD.right;
const PH = H - PAD.top - PAD.bottom;
const Y_MAX = 7000;

export const CleanAreaTrendCard: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [range, setRange] = useState<RangeKey>('7D');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const series = DATA[range];

  const { pts, linePath, areaPath } = useMemo(() => {
    const mapped = series.points.map((d, i) => ({
      ...d,
      x: PAD.left + (i / Math.max(1, series.points.length - 1)) * PW,
      y: PAD.top + PH - (d.value / Y_MAX) * PH,
    }));
    const line = buildSmoothPath(mapped);
    const baseY = PAD.top + PH;
    return {
      pts: mapped,
      linePath: line,
      areaPath: `${line} L ${mapped[mapped.length - 1].x.toFixed(2)} ${baseY} L ${mapped[0].x.toFixed(2)} ${baseY} Z`,
    };
  }, [series]);

  const active = pts[hoverIdx !== null ? Math.min(hoverIdx, pts.length - 1) : pts.length - 1];
  const smoothX = useOlaValue(active.x, 85, 0.05);
  const smoothY = useOlaValue(active.y, 85, 0.05);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = Math.max(0, Math.min(1, (((e.clientX - rect.left) / rect.width) * W - PAD.left) / PW));
    setHoverIdx(Math.round(ratio * (pts.length - 1)));
  };

  return (
    <div className={cn('surface-frame font-mono-num p-5', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5" style={{ borderBottom: '0.5px solid var(--hairline)' }}>
        <div>
          <div className="text-[11.5px] font-medium text-[var(--fg-muted)]">Daily completed runs</div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <AnimatedCount value={active.value} className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--fg-strong)]" />
            <span className="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1.5px] text-[11px] font-medium text-emerald-800 dark:text-emerald-300">{series.delta}</span>
            <span className="text-[11.5px] text-[var(--fg-muted)]">{hoverIdx !== null ? active.label : `Latest · ${active.label}`}</span>
          </div>
        </div>

        <LayoutGroup id={`area-range-${uid}`}>
          <div role="tablist" aria-label="Timeframe" className="surface-inset inline-flex p-0.5 text-[11px]">
            {(['7D', '30D'] as const).map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={range === r}
                onClick={() => { setRange(r); setHoverIdx(null); }}
                className={cn(
                  'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                  range === r ? 'text-[var(--fg-strong)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                )}
              >
                {range === r && <motion.span layoutId={`area-pill-${uid}`} transition={SPRING_CRISP} className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />}
                {r}
              </button>
            ))}
          </div>
        </LayoutGroup>
      </div>

      <div
        ref={wrapRef}
        tabIndex={0}
        role="group"
        aria-label={`Daily completed runs ${range} area trend`}
        onPointerMove={onMove}
        onPointerLeave={() => setHoverIdx(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') setHoverIdx((p) => (p === null ? 0 : Math.min(pts.length - 1, p + 1)));
          if (e.key === 'ArrowLeft') setHoverIdx((p) => (p === null ? pts.length - 1 : Math.max(0, p - 1)));
          if (e.key === 'Escape') setHoverIdx(null);
        }}
        className="surface-inset relative mt-3.5 px-2.5 pt-2.5 pb-1.5 outline-none select-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
        style={{ boxShadow: 'inset 0 0 0 0.5px var(--hairline)' }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible">
          <defs>
            <linearGradient id={`clean-area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {[0, 3500, 7000].map((t) => {
            const y = PAD.top + PH - (t / Y_MAX) * PH;
            return (
              <g key={t}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke={t === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'} strokeWidth="0.75" shapeRendering="crispEdges" />
                <text x={PAD.left - 8} y={y + 3.5} textAnchor="end" fill="var(--fg-muted)" fontSize="10">{t === 0 ? '0' : `${(t / 1000).toFixed(1)}k`}</text>
              </g>
            );
          })}
          <motion.path key={`a-${range}`} d={areaPath} fill={`url(#clean-area-${uid})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.36, ease: EASE_CHART }} />
          <motion.path key={`l-${range}`} d={linePath} fill="none" stroke="var(--chart-blue)" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.52, ease: EASE_CHART }} />
          {hoverIdx !== null && (
            <g>
              <line x1={smoothX} x2={smoothX} y1={PAD.top} y2={PAD.top + PH} stroke="var(--hairline-strong)" strokeWidth="1" strokeDasharray="2.5 2.5" />
              <circle cx={smoothX} cy={smoothY} r="4" fill="var(--chart-blue)" stroke="var(--surface)" strokeWidth="2" />
            </g>
          )}
          {[0, Math.floor((pts.length - 1) / 2), pts.length - 1].map((idx) => (
            <text key={idx} x={pts[idx].x} y={H - 4} textAnchor={idx === 0 ? 'start' : idx === pts.length - 1 ? 'end' : 'middle'} fill="var(--fg-muted)" fontSize="10">{pts[idx].label}</text>
          ))}
        </svg>
      </div>
    </div>
  );
};
