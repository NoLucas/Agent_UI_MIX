import React, { useCallback, useId, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { SlidersHorizontal } from 'lucide-react';
import {
  cn,
  perceptualSpring,
  rubberBandClamp,
  TRANSITION_ENTER,
  TRANSITION_EXIT,
  useCriticallyDampedValue,
} from '../../foundations/lib/utils';
import { BlurSwapLabel } from '../../foundations/components/ui/primitives';

interface DetentPreset {
  value: number;
  label: string;
  title: string;
  effort: string;
  topP: string;
  description: string;
}

const DETENTS: DetentPreset[] = [
  {
    value: 0.0,
    label: '0.0',
    title: 'Deterministic',
    effort: 'Exact',
    topP: '0.10',
    description:
      'Greedy decoding with zero sampling variance. Best for SQL generation, structured JSON, and repeatable code diffs.',
  },
  {
    value: 0.2,
    label: '0.2',
    title: 'Focused',
    effort: 'Strict',
    topP: '0.85',
    description:
      'Tight token distribution with minimal drift. Reliable default for tool calling, patching, and code review.',
  },
  {
    value: 0.5,
    label: '0.5',
    title: 'Balanced',
    effort: 'Standard',
    topP: '0.92',
    description:
      'Natural phrasing with disciplined instruction adherence across multi-step reasoning and summaries.',
  },
  {
    value: 0.7,
    label: '0.7',
    title: 'Exploratory',
    effort: 'Adaptive',
    topP: '0.95',
    description:
      'Broader candidate sampling for architecture tradeoffs, product copy, and edge-case discovery.',
  },
  {
    value: 1.0,
    label: '1.0',
    title: 'Creative',
    effort: 'Unbounded',
    topP: '1.00',
    description:
      'Full logit entropy across completions. Suited for divergent ideation and synthetic test generation.',
  },
];

const SPRING_PILL = perceptualSpring(0.22, 0);

function findNearestDetentIndex(ratio: number): number {
  const clamped = Math.max(0, Math.min(1, ratio));
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < DETENTS.length; i += 1) {
    const dist = Math.abs(DETENTS[i].value - clamped);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export const SteppedRangeSlider: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [selectedIndex, setSelectedIndex] = useState<number>(1); // Default 0.2 Focused
  const [dragging, setDragging] = useState(false);
  const [dragPct, setDragPct] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const active = DETENTS[selectedIndex];
  const snappedPercent = active.value * 100;
  const targetPercent = dragging && dragPct !== null ? dragPct : snappedPercent;

  // Frame-rate-independent critically damped spring (zero overshoot across 60Hz/120Hz)
  const smoothPercent = useCriticallyDampedValue(
    targetPercent,
    dragging ? 0.022 : 0.068,
    0.02
  );
  const clampedSmooth = Math.max(0, Math.min(100, smoothPercent));
  const overscrollPx = (smoothPercent - clampedSmooth) * 1.4;

  const updateFromClientX = useCallback((clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const elasticPct = rubberBandClamp(rawPct, 0, 100, 4.5, 0.35);
    setDragPct(elasticPct);
    setSelectedIndex(findNearestDetentIndex(rawPct / 100));
  }, []);

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic events
    }
    setDragging(false);
    setDragPct(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(DETENTS.length - 1, prev + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSelectedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSelectedIndex(DETENTS.length - 1);
    }
  };

  return (
    <LayoutGroup id={`stepped-range-slider-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
              Model Temperature
            </span>
          </div>

          <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-muted)] px-2 py-[2px] text-[11px] font-medium text-[var(--fg-muted)]">
            <BlurSwapLabel text={active.effort} />
            <span className="text-[var(--fg-subtle)]">·</span>
            <span className="text-[var(--fg-strong)]">{active.label}</span>
          </span>
        </div>

        {/* Slider stage with critically damped floating live readout pill */}
        <div
          className="relative px-2.5 pt-9 pb-2 select-none"
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          {/* Floating live readout pill synced via critically damped spring + rubber-band */}
          <div className="pointer-events-none relative mx-0 h-0">
            <div
              style={{
                left: `${clampedSmooth}%`,
                transform: `translateX(${overscrollPx.toFixed(2)}px)`,
              }}
              className="absolute -top-8 flex w-0 justify-center will-change-transform"
            >
              <motion.div
                animate={{
                  y: dragging ? -3 : hovered ? -1.5 : 0,
                  scale: dragging ? 1.04 : 1,
                }}
                transition={SPRING_PILL}
                className="flex flex-col items-center"
              >
                <div className="font-mono-num flex items-center gap-1 rounded-[7px] bg-zinc-900 px-2 py-[3px] text-[11px] font-medium whitespace-nowrap text-zinc-50 shadow-[0_2px_8px_rgba(0,0,0,0.16)] dark:bg-zinc-100 dark:text-zinc-950">
                  <span className="opacity-65">t=</span>
                  <span>{active.label}</span>
                </div>
                <div className="-mt-[3px] h-1.5 w-1.5 rotate-45 bg-zinc-900 dark:bg-zinc-100" />
              </motion.div>
            </div>
          </div>

          {/* Interactive track */}
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Model temperature"
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={active.value}
            aria-valuetext={`${active.label} ${active.title}`}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={handleTrackPointerUp}
            onPointerCancel={() => {
              setDragging(false);
              setDragPct(null);
            }}
            onKeyDown={handleKeyDown}
            className="relative flex h-7 cursor-pointer touch-none items-center outline-none focus-visible:rounded-[8px] focus-visible:ring-2 focus-visible:ring-sky-500/35"
          >
            {/* Base rail with subtle elastic overscroll tug */}
            <div
              style={{ transform: `translateX(${(overscrollPx * 0.35).toFixed(2)}px)` }}
              className="relative h-[6px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)] will-change-transform"
            >
              {/* Composite-Only Critically Damped Active Rail Fill */}
              <div
                style={{
                  transform: `scaleX(${clampedSmooth / 100})`,
                  transformOrigin: 'left center',
                }}
                className="absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-200"
              />

              {/* Detent tick marks on the track */}
              {DETENTS.map((detent) => {
                const pos = detent.value * 100;
                const passed = pos <= clampedSmooth + 0.5;
                return (
                  <span
                    key={detent.label}
                    aria-hidden="true"
                    style={{ left: `${pos}%` }}
                    className={cn(
                      'pointer-events-none absolute top-1/2 h-2 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150',
                      passed
                        ? 'bg-white/65 dark:bg-zinc-950/60'
                        : 'bg-[var(--fg-subtle)]/40'
                    )}
                  />
                );
              })}
            </div>

            {/* Tactile Critically Damped Thumb */}
            <div
              style={{
                left: `${clampedSmooth}%`,
                transform: `translateX(${overscrollPx.toFixed(2)}px)`,
              }}
              className="pointer-events-none absolute top-1/2 -mt-[9px] -ml-[9px] h-[18px] w-[18px] will-change-transform"
            >
              <motion.div
                animate={{ scale: dragging ? 1.12 : 1 }}
                transition={SPRING_PILL}
                className={cn(
                  'flex h-full w-full items-center justify-center rounded-full bg-[var(--surface-elevated)] transition-shadow duration-150',
                  dragging
                    ? 'shadow-[0_0_0_1.5px_rgba(24,24,27,0.42),0_4px_12px_rgba(0,0,0,0.16)] dark:shadow-[0_0_0_1.5px_rgba(244,244,245,0.6),0_4px_12px_rgba(0,0,0,0.45)]'
                    : 'shadow-[0_0_0_1px_rgba(24,24,27,0.22),0_2px_6px_rgba(0,0,0,0.12)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.28),0_2px_6px_rgba(0,0,0,0.4)]'
                )}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
              </motion.div>
            </div>
          </div>

          {/* Clickable detent tick buttons */}
          <div className="relative mt-1 h-5">
            {DETENTS.map((detent, idx) => {
              const isSelected = idx === selectedIndex;
              const pos = detent.value * 100;
              return (
                <button
                  key={detent.label}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  style={{ left: `${pos}%` }}
                  className={cn(
                    'font-mono-num absolute top-0 -translate-x-1/2 cursor-pointer rounded-[5px] px-1.5 py-0.5 text-[10.5px] transition-[color,background-color,transform] duration-150 active:scale-[0.975] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    isSelected
                      ? 'font-semibold text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {detent.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Flat Inset Preset Description Surface */}
        <div className="surface-inset mt-3 rounded-[10px] px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[var(--fg-strong)]">
              <BlurSwapLabel text={active.title} />
            </span>
            <span className="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">
              top_p {active.topP} · reasoning {active.effort.toLowerCase()}
            </span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={active.label}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
              exit={{ opacity: 0, y: -2, transition: TRANSITION_EXIT }}
              className="mt-1 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]"
            >
              {active.description}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
