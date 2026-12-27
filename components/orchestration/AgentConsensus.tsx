import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Scale, RotateCcw, Minus } from 'lucide-react';
import {
  cn,
  EASE_CHART,
  EASE_OUT_FAST,
  laggedStagger,
  perceptualSpring,
  prefersReducedMotion,
} from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { AnimatedCheck } from '../../foundations/components/ToolIcons';
import {
  AnimatedCount,
  BlurSwapLabel,
  Button,
  DrawCheckCircle,
  FoldPanel,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

interface ModelVote {
  id: string;
  model: string;
  verdict: 'approve' | 'caution';
  confidence: number;
  rationale: string;
}

const VOTES: ModelVote[] = [
  {
    id: 'v1',
    model: 'Opus 5.5',
    verdict: 'approve',
    confidence: 92,
    rationale: 'Backfill batch size (5,000) stays safely below replication lag threshold.',
  },
  {
    id: 'v2',
    model: 'GPT-6 Sui',
    verdict: 'approve',
    confidence: 88,
    rationale: 'Idempotent constraint check verified; rollback SQL tested clean.',
  },
  {
    id: 'v3',
    model: 'Gemini 3.8 Pro',
    verdict: 'caution',
    confidence: 64,
    rationale: 'Suggests adding statement_timeout = 5s guard on the final NOT NULL check.',
  },
];

const CALM_SPRING = perceptualSpring(0.46, 0);

export const AgentConsensus: React.FC<{ className?: string }> = ({ className }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, yieldToUser, resumeAutoPlay } = useAutoPlayState(wrapRef);

  const [revealedCount, setRevealedCount] = useState(() =>
    prefersReducedMotion() ? VOTES.length : 0
  );
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    if (!active) return;

    if (revealedCount >= VOTES.length) {
      const holdTimer = window.setTimeout(() => {
        setRevealedCount(0);
      }, 3400);
      return () => window.clearTimeout(holdTimer);
    }

    const stepDelay = revealedCount === 0 ? 2200 : 2400;
    const timer = window.setTimeout(() => {
      setRevealedCount((c) => Math.min(VOTES.length, c + 1));
    }, stepDelay);

    return () => window.clearTimeout(timer);
  }, [active, revealedCount, runKey]);

  const handleRevote = () => {
    setRevealedCount(0);
    setRunKey((k) => k + 1);
    resumeAutoPlay();
  };

  const revealed = VOTES.slice(0, revealedCount);
  const approvals = revealed.filter((v) => v.verdict === 'approve').length;
  const done = revealedCount === VOTES.length;
  const quorumPct = Math.round((approvals / VOTES.length) * 100);

  return (
    <div
      ref={wrapRef}
      data-self-autoplay="true"
      onPointerDown={yieldToUser}
      className={cn('surface-frame flex flex-col p-5', className)}
    >
      {/* Header */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Agent Consensus
          </span>
          <span className="text-[11.5px] text-[var(--fg-subtle)]">·</span>
          <BlurSwapLabel
            text={done ? '2/3 quorum reached' : 'Deliberating…'}
            shimmer={active && !done}
            className="text-[11.5px] text-[var(--fg-subtle)]"
          />
        </div>

        <Button
          size="xs"
          variant="ghost"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleRevote}
        >
          <RotateCcw className="h-3 w-3" />
          Re-vote
        </Button>
      </div>

      {/* Flat Inset Proposal Banner */}
      <div className="surface-inset mb-3 rounded-[8px] px-3 py-2 text-[12px] text-[var(--fg)]">
        Deploy migration <span className="font-mono-code text-[11.5px]">0042_split_users</span> to
        production?
      </div>

      {/* Flat Hairline Model Verdict Rows */}
      <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
        {VOTES.map((vote, idx) => {
          const isReady = idx < revealedCount;
          const isApprove = vote.verdict === 'approve';
          const timing = laggedStagger(idx, VOTES.length, { itemDuration: 0.42 });

          return (
            <motion.div
              key={vote.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: timing.duration, delay: timing.delay, ease: EASE_OUT_FAST }}
              onClick={() => {
                yieldToUser();
                if (!isReady) setRevealedCount(idx + 1);
              }}
              className="cursor-pointer py-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-medium text-[var(--fg)]">{vote.model}</span>
                  {isReady ? (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={CALM_SPRING}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                        isApprove
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                      )}
                    >
                      {isApprove ? (
                        <AnimatedCheck className="h-2.5 w-2.5" />
                      ) : (
                        <Minus className="h-2.5 w-2.5" />
                      )}
                      {isApprove ? 'Approve' : 'Caution'}
                    </motion.span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
                      <RaySpinner size={12} className="text-[var(--fg-muted)]" />
                      <ShimmerText active className="text-[11px]">
                        Evaluating
                      </ShimmerText>
                    </span>
                  )}
                </div>

                {isReady && (
                  <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
                    <AnimatedCount value={vote.confidence} suffix="%" />
                  </span>
                )}
              </div>

              <FoldPanel open={isReady} calm>
                <p className="pt-1.5 text-[11.5px] leading-relaxed text-[var(--fg-muted)]">
                  {vote.rationale}
                </p>
              </FoldPanel>
            </motion.div>
          );
        })}
      </div>

      {/* Hairline-Separated Quorum Footer */}
      <div className="mt-1 border-t border-[var(--hairline)] pt-3">
        <div className="flex items-center justify-between gap-2 text-[11.5px]">
          <span className="inline-flex min-w-0 items-center gap-2 font-medium text-[var(--fg)]">
            {done ? (
              <DrawCheckCircle checked size={14} className="bg-emerald-500" />
            ) : (
              <RaySpinner size={13} className="text-[var(--fg-muted)]" />
            )}
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={done ? 'quorum-done' : 'quorum-wait'}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE_OUT_FAST } }}
                exit={{ opacity: 0, y: -3, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
              >
                {done
                  ? 'Proceed with statement_timeout guard adopted'
                  : 'Collecting independent verdicts…'}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="font-mono-num shrink-0 text-[var(--fg-subtle)]">
            <AnimatedCount value={quorumPct} suffix="% agree" />
          </span>
        </div>
        <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
          <motion.div
            animate={{ scaleX: quorumPct / 100 }}
            transition={{ duration: 0.72, ease: EASE_CHART }}
            className="h-full origin-left rounded-full bg-emerald-500/85"
          />
        </div>
      </div>
    </div>
  );
};
