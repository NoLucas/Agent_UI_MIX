import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Bell, Check, ChevronDown, Orbit } from 'lucide-react';
import { cn, EASE_OUT_FAST, perceptualSpring } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  BlurSwapLabel,
  Button,
  DrawCheckCircle,
  FoldPanel,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

type IslandMode = 'idle' | 'running' | 'approval' | 'done';

const MODES: { id: IslandMode; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'running', label: 'Running' },
  { id: 'approval', label: 'Approval' },
  { id: 'done', label: 'Complete' },
];

const MODE_LABELS: Record<IslandMode, string> = {
  idle: 'All agents idle',
  running: '3 agents running',
  approval: 'Writer needs approval',
  done: 'Pricing launch ready',
};

const ISLAND_SEQUENCE: { mode: IslandMode; expanded: boolean; holdMs: number }[] = [
  { mode: 'running', expanded: false, holdMs: 2400 },
  { mode: 'running', expanded: true, holdMs: 2800 },
  { mode: 'approval', expanded: true, holdMs: 3000 },
  { mode: 'done', expanded: true, holdMs: 2600 },
  { mode: 'done', expanded: false, holdMs: 3200 },
  { mode: 'idle', expanded: false, holdMs: 2200 },
];

const DARK_ISLAND_VARS = {
  '--shimmer-text-base': 'rgba(255, 255, 255, 0.54)',
  '--shimmer-text-peak': 'rgba(255, 255, 255, 0.96)',
  '--fg-muted': 'rgba(255, 255, 255, 0.62)',
} as React.CSSProperties;

const CALM_SPRING = perceptualSpring(0.46, 0);
const EXIT_SEC = 0.22;

/**
 * Dynamic Status Island — serene spatial morphing pill
 * Uses zero-overshoot perceptualSpring(0.46, 0) for weighted water-like geometry morphs,
 * BlurSwapLabel + 8-ray optical spinner for status transitions, and FoldPanel calm for the tray.
 */
export const DynamicStatusIsland: React.FC<{ className?: string }> = ({ className }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, yieldToUser } = useAutoPlayState(wrapRef);

  const [seqIdx, setSeqIdx] = useState(0);
  const [mode, setMode] = useState<IslandMode>('running');
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!active) return;

    const currentBeat = ISLAND_SEQUENCE[seqIdx];
    const timer = window.setTimeout(() => {
      const nextIdx = (seqIdx + 1) % ISLAND_SEQUENCE.length;
      const nextBeat = ISLAND_SEQUENCE[nextIdx];
      setSeqIdx(nextIdx);
      setMode(nextBeat.mode);
      setExpanded(nextBeat.expanded);
    }, currentBeat.holdMs);

    return () => window.clearTimeout(timer);
  }, [active, seqIdx]);

  const canExpand = mode !== 'idle';
  const showTray = expanded && canExpand;

  const selectMode = (nextMode: IslandMode) => {
    yieldToUser();
    setMode(nextMode);
    if (nextMode === 'idle') setExpanded(false);
  };

  const toggleExpand = () => {
    if (!canExpand) return;
    yieldToUser();
    setExpanded((e) => !e);
  };

  return (
    <LayoutGroup id="dynamic-status-island">
      <div
        ref={wrapRef}
        data-self-autoplay="true"
        onPointerDown={yieldToUser}
        className={cn('surface-frame flex flex-col p-5', className)}
      >
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Orbit className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
              Dynamic Status Island
            </span>
          </div>

          {/* Concentric segmented selector */}
          <div className="surface-inset inline-flex items-center gap-0.5 rounded-[8px] p-[3px] text-[11px]">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMode(m.id)}
                className={cn(
                  'relative z-10 cursor-pointer rounded-[5px] px-2 py-0.5 font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  mode === m.id
                    ? 'text-[var(--fg-strong)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )}
              >
                {mode === m.id && (
                  <motion.span
                    layoutId="island-mode-tab"
                    transition={CALM_SPRING}
                    className="absolute inset-0 -z-10 rounded-[5px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                  />
                )}
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Flat Concentric 8px Inset Stage with Centered Morphing Island */}
        <div className="surface-inset flex min-h-[172px] flex-col items-center justify-center rounded-[8px] p-5">
          <motion.div
            layout="position"
            initial={false}
            animate={{
              minWidth: showTray ? 304 : 176,
              borderRadius: showTray ? 14 : 20,
            }}
            transition={CALM_SPRING}
            style={DARK_ISLAND_VARS}
            className="overflow-hidden bg-zinc-950 text-zinc-100 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.34)] dark:bg-zinc-900 dark:ring-1 dark:ring-white/10"
          >
            {/* Compact Top Pill Row */}
            <button
              type="button"
              onClick={toggleExpand}
              aria-expanded={showTray}
              className={cn(
                'flex w-full items-center justify-between gap-2.5 px-3.5 py-2 text-[12px] font-medium whitespace-nowrap outline-none',
                canExpand ? 'cursor-pointer' : 'cursor-default'
              )}
            >
              <span className="inline-flex items-center gap-2">
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                  <AnimatePresence mode="wait" initial={false}>
                    {mode === 'idle' && (
                      <motion.span
                        key="icon-idle"
                        initial={{ opacity: 0, scale: 0.78 }}
                        animate={{ opacity: 1, scale: 1, transition: CALM_SPRING }}
                        exit={{
                          opacity: 0,
                          scale: 0.78,
                          transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                        }}
                        className="h-2 w-2 rounded-full bg-zinc-500"
                      />
                    )}
                    {mode === 'running' && (
                      <motion.span
                        key="icon-running"
                        initial={{ opacity: 0, scale: 0.78 }}
                        animate={{ opacity: 1, scale: 1, transition: CALM_SPRING }}
                        exit={{
                          opacity: 0,
                          scale: 0.78,
                          transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                        }}
                        className="inline-flex"
                      >
                        <RaySpinner size={13} className="text-sky-400" />
                      </motion.span>
                    )}
                    {mode === 'approval' && (
                      <motion.span
                        key="icon-approval"
                        initial={{ opacity: 0, scale: 0.78 }}
                        animate={{ opacity: 1, scale: 1, transition: CALM_SPRING }}
                        exit={{
                          opacity: 0,
                          scale: 0.78,
                          transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                        }}
                        className="inline-flex"
                      >
                        <Bell className="h-3.5 w-3.5 text-amber-400" />
                      </motion.span>
                    )}
                    {mode === 'done' && (
                      <motion.span
                        key="icon-done"
                        initial={{ opacity: 0, scale: 0.78 }}
                        animate={{ opacity: 1, scale: 1, transition: CALM_SPRING }}
                        exit={{
                          opacity: 0,
                          scale: 0.78,
                          transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                        }}
                        className="inline-flex"
                      >
                        <DrawCheckCircle checked size={15} className="bg-emerald-500" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>

                <BlurSwapLabel
                  text={MODE_LABELS[mode]}
                  shimmer={mode === 'running'}
                  className={cn(
                    'text-[12px] font-medium',
                    mode === 'approval'
                      ? 'text-amber-200'
                      : mode === 'idle'
                        ? 'text-zinc-400'
                        : 'text-zinc-50'
                  )}
                />
              </span>

              <span className="inline-flex items-center gap-2">
                <AnimatePresence initial={false}>
                  {mode === 'running' && (
                    <motion.span
                      key="running-cost"
                      initial={{ opacity: 0, x: 4 }}
                      animate={{ opacity: 1, x: 0, transition: CALM_SPRING }}
                      exit={{
                        opacity: 0,
                        x: 4,
                        transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                      }}
                      className="font-mono-num rounded-[5px] bg-white/8 px-1.5 py-[1px] text-[10.5px] text-zinc-300"
                    >
                      $1.51
                    </motion.span>
                  )}
                </AnimatePresence>
                {canExpand && (
                  <motion.span
                    animate={{ rotate: showTray ? 180 : 0 }}
                    transition={CALM_SPRING}
                    className="inline-flex text-zinc-400"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </motion.span>
                )}
              </span>
            </button>

            {/* Shadow-safe calm FoldPanel Tray */}
            <FoldPanel open={showTray} calm>
              <div className="w-0 min-w-full border-t border-white/10 p-3.5 text-[11.5px] text-zinc-300">
                <AnimatePresence mode="wait" initial={false}>
                  {mode === 'running' && (
                    <motion.div
                      key="tray-running"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0, transition: CALM_SPRING }}
                      exit={{
                        opacity: 0,
                        y: -3,
                        transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                      }}
                      className="space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-100">Researcher</span>
                        <span className="rounded-[5px] bg-emerald-500/15 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-400">
                          Done
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-100">Coder</span>
                        <ShimmerText active className="font-mono-num text-[11px]">
                          Running · 38s
                        </ShimmerText>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-100">Tester</span>
                        <ShimmerText active className="font-mono-num text-[11px]">
                          Running · 12s
                        </ShimmerText>
                      </div>
                    </motion.div>
                  )}
                  {mode === 'approval' && (
                    <motion.div
                      key="tray-approval"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0, transition: CALM_SPRING }}
                      exit={{
                        opacity: 0,
                        y: -3,
                        transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                      }}
                    >
                      <p className="leading-relaxed text-zinc-200">
                        Highlight 20% annual savings in the Pro tier hero headline?
                      </p>
                      <div className="mt-2.5 flex justify-end gap-1.5">
                        <Button
                          size="xs"
                          variant="ghost"
                          className="text-zinc-400 hover:bg-white/10 hover:text-white"
                          onClick={() => {
                            yieldToUser();
                            setExpanded(false);
                          }}
                        >
                          Later
                        </Button>
                        <Button
                          size="xs"
                          className="bg-white text-zinc-950 hover:bg-zinc-200"
                          onClick={() => {
                            yieldToUser();
                            setMode('done');
                            setExpanded(false);
                          }}
                        >
                          <Check className="h-3 w-3" />
                          Approve
                        </Button>
                      </div>
                    </motion.div>
                  )}
                  {mode === 'done' && (
                    <motion.div
                      key="tray-done"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0, transition: CALM_SPRING }}
                      exit={{
                        opacity: 0,
                        y: -3,
                        transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                      }}
                      className="flex items-center justify-between gap-2 text-zinc-300"
                    >
                      <span>8 agents settled · 42/42 specs passed</span>
                      <span className="font-mono-num rounded-[5px] bg-white/8 px-1.5 py-[1px] text-[10.5px] text-zinc-400">
                        $2.15
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </FoldPanel>
          </motion.div>

          <p className="mt-3 text-[11px] text-[var(--fg-subtle)]">
            {mode === 'idle'
              ? 'Standing by — select a live state above'
              : 'Click the pill to expand or switch states above'}
          </p>
        </div>
      </div>
    </LayoutGroup>
  );
};
