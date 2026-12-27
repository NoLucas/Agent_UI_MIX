import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Gauge, Pause, Play } from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  SPRING_CRISP,
  useOlaValue,
} from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { AnimatedCount, RaySpinner } from '../../foundations/components/ui/primitives';

type ThroughputMode = 'steady' | 'burst';
type ZoneId = 'nominal' | 'headroom' | 'burst';

interface TelemetrySample {
  tokPerSec: number;
  streams: number;
  ttftMs: number;
  queueDepth: number;
}

interface GaugeZoneDef {
  id: ZoneId;
  label: string;
  rangeLabel: string;
  bandRangePct: string;
  start: number;
  end: number;
  capTokPerSec: number;
  color: string;
  peakColor?: string;
}

const MAX_CAPACITY = 5000;
const THRESHOLD_RATIO = 0.8;

const GAUGE_ZONES: GaugeZoneDef[] = [
  {
    id: 'nominal',
    label: 'Nominal',
    rangeLabel: '0–3k',
    bandRangePct: '0–60% band',
    start: 0,
    end: 0.592,
    capTokPerSec: 3000,
    color: 'var(--chart-blue)',
  },
  {
    id: 'headroom',
    label: 'Headroom',
    rangeLabel: '3k–4k',
    bandRangePct: '60–80% band',
    start: 0.608,
    end: 0.792,
    capTokPerSec: 4000,
    color: 'var(--chart-violet)',
  },
  {
    id: 'burst',
    label: 'Burst',
    rangeLabel: '4k–5k',
    bandRangePct: '80–100% band',
    start: 0.808,
    end: 1,
    capTokPerSec: 5000,
    color: 'var(--chart-amber)',
    peakColor: 'var(--chart-magenta)',
  },
];

const MODE_SAMPLES: Record<ThroughputMode, TelemetrySample[]> = {
  steady: [
    { tokPerSec: 2480, streams: 18, ttftMs: 142, queueDepth: 2 },
    { tokPerSec: 2590, streams: 19, ttftMs: 138, queueDepth: 1 },
    { tokPerSec: 2360, streams: 17, ttftMs: 146, queueDepth: 2 },
    { tokPerSec: 2640, streams: 20, ttftMs: 144, queueDepth: 3 },
    { tokPerSec: 2420, streams: 18, ttftMs: 140, queueDepth: 1 },
  ],
  burst: [
    { tokPerSec: 4320, streams: 42, ttftMs: 214, queueDepth: 11 },
    { tokPerSec: 4580, streams: 46, ttftMs: 228, queueDepth: 14 },
    { tokPerSec: 4160, streams: 39, ttftMs: 198, queueDepth: 9 },
    { tokPerSec: 4490, streams: 44, ttftMs: 222, queueDepth: 13 },
    { tokPerSec: 4240, streams: 41, ttftMs: 206, queueDepth: 10 },
  ],
};

// Semi-circular arc geometry
const CX = 130;
const CY = 126;
const R = 94;
const STROKE_BASE = 11.5;
const STROKE_ACTIVE = 14.5;

function polarOnArch(cx: number, cy: number, r: number, frac: number) {
  const angle = Math.PI * (1 - frac);
  return {
    x: cx + r * Math.cos(angle),
    y: cy - r * Math.sin(angle),
  };
}

function describeSemiArc(cx: number, cy: number, r: number, f0: number, f1: number) {
  const start = polarOnArch(cx, cy, r, f0);
  const end = polarOnArch(cx, cy, r, f1);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

interface GaugeZoneArcProps {
  zone: GaugeZoneDef;
  smoothRatio: number;
  isActive: boolean;
  isDimmed: boolean;
  isPeakLoad: boolean;
  onHover: (id: ZoneId | null) => void;
}

const GaugeZoneArc: React.FC<GaugeZoneArcProps> = ({
  zone,
  smoothRatio,
  isActive,
  isDimmed,
  isPeakLoad,
  onHover,
}) => {
  const zoneLen = (zone.end - zone.start) * Math.PI * R;
  const arcPath = useMemo(
    () => describeSemiArc(CX, CY, R, zone.start, zone.end),
    [zone.start, zone.end]
  );

  const local = Math.max(0, Math.min(1, (smoothRatio - zone.start) / (zone.end - zone.start)));
  const dashOffset = local <= 0.0005 ? zoneLen + 2 : zoneLen * (1 - local);
  const fillOpacity = smoothRatio > zone.start + 0.001 ? 1 : 0;
  const fillColor = isPeakLoad && zone.peakColor ? zone.peakColor : zone.color;

  return (
    <g>
      <motion.path
        d={arcPath}
        fill="none"
        stroke="var(--chart-grid)"
        strokeLinecap="butt"
        animate={{
          strokeWidth: isActive ? STROKE_ACTIVE : STROKE_BASE,
          opacity: isDimmed ? 0.35 : 1,
        }}
        transition={{ duration: 0.18, ease: EASE_OUT_FAST }}
      />

      <motion.path
        d={arcPath}
        fill="none"
        stroke={fillColor}
        strokeLinecap="butt"
        strokeDasharray={`${zoneLen} ${zoneLen + 4}`}
        strokeDashoffset={dashOffset}
        strokeOpacity={fillOpacity}
        style={{
          transition: 'stroke 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        animate={{
          strokeWidth: isActive ? STROKE_ACTIVE : STROKE_BASE,
          opacity: isDimmed ? 0.35 : 1,
        }}
        transition={{ duration: 0.18, ease: EASE_OUT_FAST }}
      />

      <path
        d={arcPath}
        fill="none"
        stroke="transparent"
        strokeWidth={24}
        className="cursor-pointer"
        onMouseEnter={() => onHover(zone.id)}
        onMouseLeave={() => onHover(null)}
      />
    </g>
  );
};

export const AgentThroughputGauge: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [mode, setMode] = useState<ThroughputMode>('steady');
  const [sampleIdx, setSampleIdx] = useState<number>(0);
  const [live, setLive] = useState<boolean>(true);
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!live || !viewportActive) return;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setSampleIdx((prev) => (prev + 1) % MODE_SAMPLES[mode].length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [live, mode, viewportActive]);

  const sample = MODE_SAMPLES[mode][sampleIdx % MODE_SAMPLES[mode].length];
  const ratio = Math.max(0.02, Math.min(1, sample.tokPerSec / MAX_CAPACITY));

  // C¹ Cubic Hermite velocity-preserving interpolation (franciscop/ola)
  // Switching Steady <-> Burst mid-flight preserves momentum with zero discontinuity.
  const smoothRatio = useOlaValue(mounted ? ratio : 0.02, 520, 0.0005);

  const utilizationPct = Math.round(ratio * 100);
  const isHighLoad = smoothRatio >= THRESHOLD_RATIO;
  const isPeakLoad = smoothRatio >= 0.9;

  const liveZoneId: ZoneId =
    smoothRatio >= 0.8 ? 'burst' : smoothRatio >= 0.6 ? 'headroom' : 'nominal';
  const activeZoneDef = useMemo(
    () => (hoveredZone ? GAUGE_ZONES.find((z) => z.id === hoveredZone) ?? null : null),
    [hoveredZone]
  );

  // Tip jewel & calibrated needle pointer derived from velocity-continuous smoothRatio
  const tipPos = polarOnArch(CX, CY, R, smoothRatio);
  const needleTail = polarOnArch(CX, CY, R - 18, smoothRatio);
  const needleTip = polarOnArch(CX, CY, R - 8, smoothRatio);

  const ticks = useMemo(() => {
    const total = 20;
    return Array.from({ length: total + 1 }, (_, i) => {
      const frac = i / total;
      const angle = Math.PI * (1 - frac);
      const isMajor = i % 5 === 0;
      const innerR = R + (isMajor ? 10.5 : 11.5);
      const outerR = R + (isMajor ? 16 : 14);
      return {
        x1: CX + innerR * Math.cos(angle),
        y1: CY - innerR * Math.sin(angle),
        x2: CX + outerR * Math.cos(angle),
        y2: CY - outerR * Math.sin(angle),
        isMajor,
      };
    });
  }, []);

  const ceilingNotch = useMemo(() => {
    const p1 = polarOnArch(CX, CY, R - 9.5, THRESHOLD_RATIO);
    const p2 = polarOnArch(CX, CY, R + 9.5, THRESHOLD_RATIO);
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  }, []);

  const liveAccentColor = isPeakLoad
    ? 'var(--chart-magenta)'
    : isHighLoad
      ? 'var(--chart-amber)'
      : smoothRatio >= 0.6
        ? 'var(--chart-violet)'
        : 'var(--chart-blue)';

  const pillDotColor = activeZoneDef
    ? activeZoneDef.id === 'burst' && isPeakLoad && activeZoneDef.peakColor
      ? activeZoneDef.peakColor
      : activeZoneDef.color
    : liveAccentColor;

  return (
    <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="h-3.5 w-3.5" style={{ color: 'var(--chart-blue)' }} />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Throughput Gauge
          </span>
          <button
            type="button"
            onClick={() => setLive((v) => !v)}
            aria-label={live ? 'Pause live sampling' : 'Resume live sampling'}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
          >
            {live ? (
              <>
                <RaySpinner size={10} className="text-emerald-500" />
                <span>Live</span>
                <Pause className="ml-0.5 h-2.5 w-2.5 opacity-60" />
              </>
            ) : (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--fg-subtle)]" />
                <span>Paused</span>
                <Play className="ml-0.5 h-2.5 w-2.5 opacity-60" />
              </>
            )}
          </button>
        </div>

        {/* Steady / Burst Mode Control */}
        <LayoutGroup id="throughput-mode-toggle">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5">
            {(
              [
                { id: 'steady', label: 'Steady' },
                { id: 'burst', label: 'Burst' },
              ] as const
            ).map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setMode(opt.id);
                    setSampleIdx(0);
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
                      layoutId="throughput-mode-pill"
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

      {/* Semi-Circular Gauge Stage */}
      <div
        className="relative flex flex-col items-center pt-1 pb-2"
        onMouseLeave={() => setHoveredZone(null)}
      >
        <div className="relative w-full max-w-[274px]">
          <svg
            viewBox="0 0 260 146"
            className="h-auto w-full overflow-visible"
            role="img"
            aria-label={`Live throughput ${sample.tokPerSec} tokens per second at ${utilizationPct}% capacity`}
          >
            {/* Calibrated Perimeter Ticks */}
            <g aria-hidden="true" pointerEvents="none">
              {ticks.map((t, idx) => (
                <line
                  key={idx}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={t.isMajor ? 'var(--chart-baseline)' : 'var(--chart-grid)'}
                  strokeWidth={t.isMajor ? 1.2 : 0.9}
                  strokeLinecap="round"
                />
              ))}
            </g>

            {/* Segmented Capacity Bands driven by Ola C¹ Hermite smoothRatio */}
            {GAUGE_ZONES.map((zone) => {
              const isActive = hoveredZone === zone.id;
              const isDimmed = hoveredZone !== null && !isActive;

              return (
                <GaugeZoneArc
                  key={zone.id}
                  zone={zone}
                  smoothRatio={smoothRatio}
                  isActive={isActive}
                  isDimmed={isDimmed}
                  isPeakLoad={isPeakLoad}
                  onHover={setHoveredZone}
                />
              );
            })}

            {/* Delicate 80% Burst Ceiling Notch */}
            <line
              x1={ceilingNotch.x1}
              y1={ceilingNotch.y1}
              x2={ceilingNotch.x2}
              y2={ceilingNotch.y2}
              stroke="var(--chart-amber)"
              strokeOpacity={isHighLoad ? 0.85 : 0.45}
              strokeWidth={1.15}
              strokeLinecap="round"
              pointerEvents="none"
            />

            {/* Velocity-Continuous Radial Pointer + Knockout Tip Jewel */}
            <g
              pointerEvents="none"
              style={{
                opacity: hoveredZone !== null && hoveredZone !== liveZoneId ? 0.35 : 1,
                transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <line
                x1={needleTail.x}
                y1={needleTail.y}
                x2={needleTip.x}
                y2={needleTip.y}
                stroke={liveAccentColor}
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeOpacity={0.75}
              />
              <circle cx={tipPos.x} cy={tipPos.y} r={8} fill="var(--surface)" />
              <circle
                cx={tipPos.x}
                cy={tipPos.y}
                r={4.5}
                fill={liveAccentColor}
                style={{ transition: 'fill 280ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <circle cx={tipPos.x} cy={tipPos.y} r={1.6} fill="var(--surface)" />
            </g>

            {/* Scale Anchors */}
            <text
              x={CX - R}
              y={CY + 16}
              textAnchor="middle"
              className="font-mono-num fill-[var(--fg-subtle)] text-[9.5px]"
            >
              0
            </text>
            <text
              x={CX + R}
              y={CY + 16}
              textAnchor="middle"
              className="font-mono-num fill-[var(--fg-subtle)] text-[9.5px]"
            >
              5k
            </text>
          </svg>

          {/* Center Rolling Readout */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[16px] flex flex-col items-center text-center">
            <AnimatedCount
              value={activeZoneDef ? activeZoneDef.capTokPerSec : sample.tokPerSec}
              className="text-[28px] font-semibold leading-none tracking-[-0.04em] text-[var(--fg)]"
            />
            <span className="mt-1 text-[11px] font-medium text-[var(--fg-subtle)]">
              {activeZoneDef ? `${activeZoneDef.label} ceiling` : 'tok / sec'}
            </span>
            <span className="font-mono-num mt-1.5 inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2px] text-[10px] font-medium text-[var(--fg-muted)]">
              <span
                className="h-1.5 w-1.5 rounded-full transition-colors duration-200"
                style={{ backgroundColor: pillDotColor }}
              />
              {activeZoneDef ? activeZoneDef.bandRangePct : `${utilizationPct}% capacity`}
            </span>
          </div>
        </div>

        {/* Synchronized Micro-Zone Legend */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
          {GAUGE_ZONES.map((zone) => {
            const isActive = hoveredZone === zone.id;
            const isDimmed = hoveredZone !== null && !isActive;
            const swatch =
              zone.id === 'burst' && isPeakLoad && zone.peakColor
                ? zone.peakColor
                : zone.color;

            return (
              <motion.button
                key={zone.id}
                type="button"
                animate={{ opacity: isDimmed ? 0.35 : 1 }}
                transition={{ duration: 0.16, ease: EASE_OUT_FAST }}
                onMouseEnter={() => setHoveredZone(zone.id)}
                onFocus={() => setHoveredZone(zone.id)}
                onBlur={() => setHoveredZone(null)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isActive
                    ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: swatch }}
                />
                <span>{zone.label}</span>
                <span className="font-mono-num text-[9.5px] opacity-75">{zone.rangeLabel}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Hairline-Divided Bottom KPI Strip (zero nested boxes) */}
      <div className="mt-2.5 grid grid-cols-3 divide-x divide-[var(--hairline)] border-t border-[var(--hairline)] pt-3">
        <div className="pr-3">
          <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--chart-blue)' }}
            />
            Streams
          </div>
          <div className="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]">
            <AnimatedCount value={sample.streams} suffix=" active" />
          </div>
        </div>

        <div className="px-3">
          <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--chart-violet)' }}
            />
            Median TTFT
          </div>
          <div className="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]">
            <AnimatedCount value={sample.ttftMs} suffix=" ms" />
          </div>
        </div>

        <div className="pl-3">
          <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: isHighLoad ? 'var(--chart-amber)' : 'var(--chart-green)',
              }}
            />
            Queue
          </div>
          <div className="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]">
            <AnimatedCount value={sample.queueDepth} suffix=" req" />
          </div>
        </div>
      </div>
    </div>
  );
};
