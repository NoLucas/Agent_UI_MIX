import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { GitBranch, GitMerge, RotateCcw, Check } from 'lucide-react';
import {
  cn,
  EASE_CHART,
  EASE_OUT_FAST,
  laggedStagger,
  perceptualSpring,
} from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { AnimatedCost, BlurSwapLabel, Button, DrawCheckCircle } from '../../foundations/components/ui/primitives';

interface BranchRun {
  id: string;
  label: string;
  strategy: string;
  model: string;
  summary: string;
  latencySec: number;
  cost: number;
  score: number;
  tags: string[];
  tradeoff: string;
}

const BRANCHES: BranchRun[] = [
  {
    id: 'br-a',
    label: 'Branch A',
    strategy: 'Conservative SQL migration',
    model: 'Opus 5.5',
    summary: 'Adds nullable columns first, backfills in 5k batches, then enforces NOT NULL.',
    latencySec: 4.8,
    cost: 0.31,
    score: 94,
    tags: ['postgres', 'auth-guard'],
    tradeoff: 'Zero table lock · 2 deploy phases',
  },
  {
    id: 'br-b',
    label: 'Branch B',
    strategy: 'Shadow table dual-write',
    model: 'GPT-6 Sui',
    summary: 'Creates accounts_v2 table with trigger sync and atomic table rename swap.',
    latencySec: 3.9,
    cost: 0.26,
    score: 88,
    tags: ['postgres', 'codegen'],
    tradeoff: 'Single cutover · higher write overhead',
  },
];

const CALM_SPRING = perceptualSpring(0.46, 0);

// 0: parallel overview, 1: compare A, 2: compare B, 3: merged winner hold
const DEMO_HOLD_MS = [2400, 2400, 2400, 3400] as const;

export const AgentBranches: React.FC<{ className?: string }> = ({ className }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, yieldToUser } = useAutoPlayState(wrapRef);

  const [mergedId, setMergedId] = useState<string | null>(null);
  const [manualHoverId, setManualHoverId] = useState<string | null>(null);
  const [autoHoverId, setAutoHoverId] = useState<string | null>(null);
  const [demoBeat, setDemoBeat] = useState(0);

  useEffect(() => {
    if (!active) {
      setAutoHoverId(null);
      return;
    }

    const delay = DEMO_HOLD_MS[demoBeat] ?? 2400;
    const timer = window.setTimeout(() => {
      const next = (demoBeat + 1) % 4;
      setDemoBeat(next);
      if (next === 0) {
        setMergedId(null);
        setAutoHoverId(null);
      } else if (next === 1) {
        setMergedId(null);
        setAutoHoverId('br-a');
      } else if (next === 2) {
        setMergedId(null);
        setAutoHoverId('br-b');
      } else {
        setAutoHoverId(null);
        setMergedId('br-a');
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [active, demoBeat]);

  const hoveredId = manualHoverId ?? (active ? autoHoverId : null);
  const visibleBranches = BRANCHES.filter((b) => !mergedId || b.id === mergedId);

  const handleMerge = (id: string) => {
    yieldToUser();
    setAutoHoverId(null);
    setMergedId(id);
  };

  const handleUnmerge = () => {
    yieldToUser();
    setAutoHoverId(null);
    setMergedId(null);
  };

  return (
    <LayoutGroup id="agent-branches">
      <div
        ref={wrapRef}
        data-self-autoplay="true"
        onPointerDown={yieldToUser}
        className={cn('surface-frame flex flex-col p-5', className)}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Branches
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">·</span>
            <BlurSwapLabel
              text={mergedId ? 'Merged into main' : '2 parallel forks'}
              className="text-[11.5px] text-[var(--fg-subtle)]"
            />
          </div>

          <AnimatePresence initial={false}>
            {mergedId && (
              <motion.div
                key="unmerge-btn"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1, transition: CALM_SPRING }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
              >
                <Button size="xs" variant="ghost" onClick={handleUnmerge}>
                  <RotateCcw className="h-3 w-3" />
                  Unmerge
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Flat Inset Fork Origin Bar */}
        <div className="surface-inset flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[12px]">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-mono-code shrink-0 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--fg-muted)]">
              main
            </span>
            <span className="truncate font-medium text-[var(--fg)]">
              Split users table without downtime
            </span>
          </div>
          <span className="shrink-0 text-[11px] text-[var(--fg-subtle)]">Forked at step 2</span>
        </div>

        {/* Clean SVG Fork Connectors */}
        <div className="relative h-6 w-full" aria-hidden="true">
          <svg className="h-full w-full" viewBox="0 0 400 24" preserveAspectRatio="none">
            <motion.path
              initial={false}
              animate={{
                d: mergedId
                  ? 'M 200 0 L 200 10 Q 200 14 200 14 L 200 14 Q 200 14 200 18 L 200 24'
                  : 'M 200 0 L 200 10 Q 200 14 190 14 L 110 14 Q 100 14 100 18 L 100 24',
              }}
              transition={CALM_SPRING}
              fill="none"
              stroke="var(--ui-agtc-link)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            <motion.path
              initial={false}
              d="M 200 0 L 200 10 Q 200 14 210 14 L 290 14 Q 300 14 300 18 L 300 24"
              fill="none"
              stroke="var(--ui-agtc-link)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              animate={{ opacity: mergedId ? 0 : 1 }}
              transition={{ duration: 0.32, ease: EASE_OUT_FAST }}
            />
          </svg>
        </div>

        {/* Flat Inset Branch Panes */}
        <div className={cn('grid gap-2.5', mergedId ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')}>
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleBranches.map((branch, idx) => {
              const isWinner = mergedId === branch.id;
              const isHighlighted = hoveredId === branch.id && !mergedId;
              const isDimmed = hoveredId !== null && hoveredId !== branch.id && !mergedId;
              const timing = laggedStagger(idx, visibleBranches.length, { itemDuration: 0.42 });

              return (
                <motion.div
                  key={branch.id}
                  layout="position"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: isDimmed ? 0.58 : 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.98,
                    transition: { duration: 0.24, ease: EASE_OUT_FAST },
                  }}
                  transition={{
                    layout: CALM_SPRING,
                    opacity: { duration: 0.34, ease: EASE_OUT_FAST },
                    y: { duration: timing.duration, delay: timing.delay, ease: EASE_OUT_FAST },
                  }}
                  onMouseEnter={() => setManualHoverId(branch.id)}
                  onMouseLeave={() => setManualHoverId(null)}
                  className={cn(
                    'flex flex-col rounded-[8px] p-3.5 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isWinner
                      ? 'bg-emerald-500/[0.05] shadow-[inset_0_0_0_0.5px_rgba(16,185,129,0.34)]'
                      : isHighlighted
                        ? 'bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.32)]'
                        : 'surface-inset hover:bg-[var(--surface-hover)]'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[12.5px] font-medium text-[var(--fg)]">
                        {branch.strategy}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-[var(--fg-subtle)]">
                        {branch.label} · {branch.model}
                      </div>
                    </div>

                    {isWinner ? (
                      <span className="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/12 px-1.5 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                        <DrawCheckCircle checked size={12} className="bg-emerald-500" />
                        Merged
                      </span>
                    ) : (
                      <span className="font-mono-num rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[2px] text-[10.5px] font-medium text-[var(--fg-muted)]">
                        {branch.score}/100
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-[12px] leading-relaxed text-[var(--fg-muted)]">
                    {branch.summary}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {branch.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Evaluation Score Bar */}
                  <div className="mt-3">
                    <div className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: branch.score / 100 }}
                        transition={{ duration: 0.72, ease: EASE_CHART }}
                        className={cn(
                          'h-full origin-left rounded-full',
                          isWinner ? 'bg-emerald-500' : 'bg-sky-500/80'
                        )}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]">
                      <span>{branch.tradeoff}</span>
                      <span className="font-mono-num">
                        <AnimatedCost value={branch.cost} /> · {branch.latencySec}s
                      </span>
                    </div>
                  </div>

                  {!isWinner ? (
                    <div className="mt-3 flex justify-end border-t border-[var(--hairline)] pt-2.5">
                      <Button size="xs" variant="secondary" onClick={() => handleMerge(branch.id)}>
                        <GitMerge className="h-3 w-3" />
                        Merge into main
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center gap-1.5 border-t border-emerald-500/15 pt-2 text-[11px] text-emerald-700 dark:text-emerald-400">
                      <Check className="h-3 w-3 shrink-0" />
                      Promoted to active execution path · alternate branch archived
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
