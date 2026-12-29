import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Check,
  Compass,
  GitFork,
  Eye,
  RotateCcw,
  Square,
  Plus,
  CircleDot,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP, staggerFrom } from '../../foundations/lib/utils';
import { Button, Kbd } from '../../foundations/components/ui/primitives';

type RadialActionId = 'approve' | 'steer' | 'fork' | 'inspect' | 'retry' | 'stop';

interface RadialAction {
  id: RadialActionId;
  label: string;
  shortcut: string;
  receipt: string;
  meta: string;
  Icon: React.ComponentType<{ className?: string }>;
  tintBg: string;
  tintFg: string;
  ringTint: string;
  dotColor: string;
}

const RADIAL_ACTIONS: RadialAction[] = [
  {
    id: 'approve',
    label: 'Approve',
    shortcut: 'A',
    receipt: 'Approved staged migration patch · step 4/6',
    meta: 'Signed · 0.4s',
    Icon: Check,
    tintBg: 'bg-emerald-500/12 dark:bg-emerald-400/15',
    tintFg: 'text-emerald-700 dark:text-emerald-400',
    ringTint: 'rgba(16, 185, 129, 0.34)',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'steer',
    label: 'Steer',
    shortcut: 'S',
    receipt: 'Queued steering note for next tool boundary',
    meta: 'Next step',
    Icon: Compass,
    tintBg: 'bg-sky-500/10 dark:bg-sky-400/14',
    tintFg: 'text-sky-700 dark:text-sky-400',
    ringTint: 'rgba(14, 165, 233, 0.34)',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'fork',
    label: 'Fork',
    shortcut: 'F',
    receipt: 'Branched active run into parallel variant #2',
    meta: 'Branch B',
    Icon: GitFork,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'inspect',
    label: 'Inspect',
    shortcut: 'I',
    receipt: 'Opened live span waterfall & context window',
    meta: '48.2k tok',
    Icon: Eye,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'retry',
    label: 'Retry',
    shortcut: 'R',
    receipt: 'Replaying tool call from verified checkpoint #12',
    meta: 'Attempt 2',
    Icon: RotateCcw,
    tintBg: 'bg-amber-500/12 dark:bg-amber-400/15',
    tintFg: 'text-amber-700 dark:text-amber-300',
    ringTint: 'rgba(245, 158, 11, 0.34)',
    dotColor: 'bg-amber-500',
  },
  {
    id: 'stop',
    label: 'Stop',
    shortcut: 'X',
    receipt: 'Gracefully paused agent loop after active call',
    meta: 'Halted',
    Icon: Square,
    tintBg: 'bg-rose-500/11 dark:bg-rose-400/15',
    tintFg: 'text-rose-700 dark:text-rose-400',
    ringTint: 'rgba(244, 63, 94, 0.34)',
    dotColor: 'bg-rose-500',
  },
];

const WHEEL_RADIUS = 88;
const STAGE_CENTER = 138;

function getRadialCoords(index: number, total: number, radius: number) {
  const angleRad = ((index * (360 / total) - 90) * Math.PI) / 180;
  return {
    x: Math.round(Math.cos(angleRad) * radius * 10) / 10,
    y: Math.round(Math.sin(angleRad) * radius * 10) / 10,
  };
}

export const RadialContextMenu: React.FC<{ className?: string }> = ({ className }) => {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<RadialActionId | null>(null);
  const [hoveredId, setHoveredId] = useState<RadialActionId | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const selectedAction = RADIAL_ACTIONS.find((a) => a.id === selectedId) ?? null;
  const hoveredAction = RADIAL_ACTIONS.find((a) => a.id === hoveredId) ?? null;
  const hoveredIndex = hoveredAction ? RADIAL_ACTIONS.indexOf(hoveredAction) : -1;
  const hoveredCoords =
    hoveredIndex >= 0 ? getRadialCoords(hoveredIndex, RADIAL_ACTIONS.length, WHEEL_RADIUS) : null;

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setHoveredId(null);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      const matched = RADIAL_ACTIONS.find((a) => a.shortcut === key);
      if (matched) {
        e.preventDefault();
        setSelectedId(matched.id);
        setHoveredId(null);
        setOpen(false);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (stageRef.current && !stageRef.current.contains(e.target as Node)) {
        setOpen(false);
        setHoveredId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open]);

  const handleSelect = (action: RadialAction) => {
    setSelectedId(action.id);
    setHoveredId(null);
    setOpen(false);
  };

  const handleReset = () => {
    setSelectedId(null);
    setHoveredId(null);
    setOpen(false);
  };

  const ActiveIcon = selectedAction?.Icon ?? Plus;

  return (
    <LayoutGroup id="radial-context-menu">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CircleDot className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Radial Context Menu
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedAction && (
              <Button size="xs" variant="ghost" onClick={handleReset}>
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full transition-colors duration-150',
                  open
                    ? hoveredAction?.dotColor ?? 'bg-sky-500'
                    : selectedAction?.dotColor ?? 'bg-zinc-400 dark:bg-zinc-500'
                )}
              />
              <span className="font-medium text-[var(--fg)]">
                {open ? hoveredAction?.label ?? 'Select action' : selectedAction?.label ?? 'Ready'}
              </span>
            </span>
          </div>
        </div>

        {/* Serene Radial Stage */}
        <div
          ref={stageRef}
          className="surface-inset flex flex-col items-center justify-between rounded-[10px] px-4 pb-4 pt-3 shadow-[var(--shadow-hairline)]"
        >
          {/* Radial Geometry Arena */}
          <div
            className="relative flex w-full items-center justify-center"
            style={{ height: STAGE_CENTER * 2 }}
          >
            {/* Concentric Guide Ring & Dynamic Hover Spoke */}
            <svg
              width={STAGE_CENTER * 2}
              height={STAGE_CENTER * 2}
              viewBox={`0 0 ${STAGE_CENTER * 2} ${STAGE_CENTER * 2}`}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible"
              aria-hidden="true"
            >
              <circle
                cx={STAGE_CENTER}
                cy={STAGE_CENTER}
                r={40}
                fill="none"
                stroke="var(--hairline)"
                strokeWidth="1"
              />

              <motion.circle
                cx={STAGE_CENTER}
                cy={STAGE_CENTER}
                r={WHEEL_RADIUS}
                fill="none"
                stroke="var(--hairline-strong)"
                strokeDasharray="2 4"
                strokeWidth="1"
                initial={false}
                animate={{
                  scale: open ? 1 : 0.62,
                  opacity: open ? 0.9 : 0,
                }}
                transition={open ? SPRING_CRISP : { duration: 0.14, ease: EASE_OUT_FAST }}
                style={{ transformOrigin: `${STAGE_CENTER}px ${STAGE_CENTER}px`, transformBox: 'view-box' }}
              />

              <AnimatePresence>
                {open && hoveredCoords && hoveredAction && (
                  <motion.line
                    key={hoveredAction.id}
                    x1={STAGE_CENTER}
                    y1={STAGE_CENTER}
                    x2={STAGE_CENTER + hoveredCoords.x * 0.72}
                    y2={STAGE_CENTER + hoveredCoords.y * 0.72}
                    stroke={hoveredAction.ringTint}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    initial={{ opacity: 0, pathLength: 0.25 }}
                    animate={{
                      opacity: 1,
                      pathLength: 1,
                      transition: { duration: 0.16, ease: EASE_OUT_FAST },
                    }}
                    exit={{
                      opacity: 0,
                      transition: { duration: 0.1, ease: EASE_OUT_FAST },
                    }}
                  />
                )}
              </AnimatePresence>
            </svg>

            {/* 6 Radial Action Pills */}
            <AnimatePresence>
              {open &&
                RADIAL_ACTIONS.map((action, index) => {
                  const coords = getRadialCoords(index, RADIAL_ACTIONS.length, WHEEL_RADIUS);
                  const Icon = action.Icon;
                  const isSelected = selectedId === action.id;
                  const isHovered = hoveredId === action.id;

                  return (
                    <motion.div
                      key={action.id}
                      initial={{ opacity: 0, x: 0, y: 0, scale: 0.45 }}
                      animate={{
                        opacity: 1,
                        x: coords.x,
                        y: coords.y,
                        scale: 1,
                        transition: {
                          ...SPRING_CRISP,
                          delay: staggerFrom(index, RADIAL_ACTIONS.length, {
                            from: 'first',
                            step: 0.018,
                            maxDelay: 0.1,
                          }),
                        },
                      }}
                      exit={{
                        opacity: 0,
                        x: coords.x * 0.18,
                        y: coords.y * 0.18,
                        scale: 0.52,
                        transition: {
                          duration: 0.13,
                          ease: EASE_OUT_FAST,
                        },
                      }}
                      className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
                    >
                      <motion.button
                        type="button"
                        onClick={() => handleSelect(action)}
                        onMouseEnter={() => setHoveredId(action.id)}
                        onMouseLeave={() => setHoveredId((prev) => (prev === action.id ? null : prev))}
                        onFocus={() => setHoveredId(action.id)}
                        onBlur={() => setHoveredId((prev) => (prev === action.id ? null : prev))}
                        whileHover={{ scale: 1.07 }}
                        whileTap={{ scale: 0.94 }}
                        transition={SPRING_CRISP}
                        aria-label={action.label}
                        className="group relative flex cursor-pointer flex-col items-center outline-none"
                      >
                        <span
                          className={cn(
                            'flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] transition-[color,box-shadow] duration-150 group-focus-visible:ring-2 group-focus-visible:ring-sky-500/40',
                            isHovered || isSelected
                              ? cn(action.tintFg, 'shadow-[var(--shadow-floating)]')
                              : 'text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] group-hover:text-[var(--fg)]'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150',
                              isHovered || isSelected ? cn(action.tintBg, action.tintFg) : 'bg-transparent'
                            )}
                          >
                            <Icon className="h-[15px] w-[15px]" />
                          </span>
                        </span>
                        <span
                          className={cn(
                            'pointer-events-none mt-1 rounded-full px-1.5 py-[1px] text-[10px] font-medium leading-3 tracking-[-0.01em] transition-colors duration-150',
                            isHovered || isSelected
                              ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                              : 'text-[var(--fg-subtle)] group-hover:text-[var(--fg)]'
                          )}
                        >
                          {action.label}
                        </span>
                      </motion.button>
                    </motion.div>
                  );
                })}
            </AnimatePresence>

            {/* Center Tactile Trigger */}
            <motion.button
              type="button"
              onClick={() => {
                setOpen((prev) => !prev);
                setHoveredId(null);
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_CRISP}
              aria-expanded={open}
              aria-label={open ? 'Close quick action wheel' : 'Open quick action wheel'}
              className={cn(
                'relative z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                open
                  ? 'bg-zinc-900 text-white shadow-[var(--shadow-floating)] dark:bg-zinc-100 dark:text-zinc-950'
                  : selectedAction
                    ? cn('bg-[var(--surface)] shadow-[var(--shadow-card-hover)]', selectedAction.tintFg)
                    : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:shadow-[var(--shadow-card-hover)]'
              )}
            >
              <motion.span
                animate={{ rotate: open ? 45 : 0 }}
                transition={SPRING_CRISP}
                className="flex items-center justify-center"
              >
                {open ? (
                  <Plus className="h-[18px] w-[18px]" />
                ) : (
                  <ActiveIcon className="h-[17px] w-[17px]" />
                )}
              </motion.span>
            </motion.button>
          </div>

          {/* Chosen Action State / Quiet Hint Bar */}
          <div className="mt-1 w-full max-w-[388px]">
            <AnimatePresence mode="wait" initial={false}>
              {open && hoveredAction ? (
                <motion.div
                  key={`preview-${hoveredAction.id}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.1, ease: EASE_OUT_FAST } }}
                  className="flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        hoveredAction.tintBg,
                        hoveredAction.tintFg
                      )}
                    >
                      <hoveredAction.Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-medium text-[var(--fg)]">
                        {hoveredAction.label}
                      </p>
                      <p className="truncate text-[11px] text-[var(--fg-subtle)]">
                        {hoveredAction.receipt}
                      </p>
                    </div>
                  </div>
                  <Kbd className="shrink-0">{hoveredAction.shortcut}</Kbd>
                </motion.div>
              ) : selectedAction ? (
                <motion.div
                  key={`selected-${selectedAction.id}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.11, ease: EASE_OUT_FAST } }}
                  className="flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        selectedAction.tintBg,
                        selectedAction.tintFg
                      )}
                    >
                      <selectedAction.Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-medium text-[var(--fg)]">
                        {selectedAction.label} dispatched
                      </p>
                      <p className="truncate text-[11px] text-[var(--fg-muted)]">
                        {selectedAction.receipt}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-num shrink-0 rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]">
                    {selectedAction.meta}
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="idle-hint"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.1, ease: EASE_OUT_FAST } }}
                  className="flex items-center justify-between gap-2 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]"
                >
                  <span className="text-[11.5px] text-[var(--fg-muted)]">
                    {open
                      ? 'Choose an action around the wheel or press Esc'
                      : 'Click the center node to bloom 6 quick actions'}
                  </span>
                  <Kbd>{open ? 'Esc' : 'Click'}</Kbd>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
