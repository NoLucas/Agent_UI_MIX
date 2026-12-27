import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Brain, ChevronRight, RotateCcw } from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  laggedStagger,
  perceptualSpring,
  prefersReducedMotion,
} from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  BlurSwapLabel,
  Button,
  CopyMorphButton,
  DrawCheckCircle,
  FoldPanel,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

const THOUGHT_STEPS = [
  {
    phase: 'Comparing 5 competitor tiers',
    detail: 'Comparing annual vs. monthly conversion rates across the 5 competitor tiers…',
    elapsed: 0.6,
  },
  {
    phase: 'Checking Stripe proration rules',
    detail: 'Checking Stripe proration rules when WELCOME20 stacks with annual billing…',
    elapsed: 1.9,
  },
  {
    phase: 'Drafting tier positioning',
    detail: 'Drafting concise tier positioning that keeps enterprise custom-quoted.',
    elapsed: 3.2,
  },
];

const ANSWER_TEXT =
  'Lead with annual savings (20% off) in the billing toggle while keeping monthly pricing transparent below. Apply WELCOME20 after annual proration so checkout totals match the quoted $79/mo.';

const CALM_SPRING = perceptualSpring(0.46, 0);
const ENTER_SEC = 0.34;
const EXIT_SEC = 0.22;

/**
 * Reasoning Accordion — serene AI streaming UX:
 * Streams open while thinking with blur-roll phase swaps and 8-ray optical spinner,
 * then folds calmly via shadow-safe FoldPanel the moment the final answer begins.
 */
export const ReasoningAccordion: React.FC<{ className?: string }> = ({ className }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, inView, yieldToUser, resumeAutoPlay } = useAutoPlayState(wrapRef);

  const reducedInitial = prefersReducedMotion();
  const [phase, setPhase] = useState<'thinking' | 'answering' | 'done'>(() =>
    reducedInitial ? 'done' : 'thinking'
  );
  const [thoughtCount, setThoughtCount] = useState(() =>
    reducedInitial ? THOUGHT_STEPS.length : 1
  );
  const [expanded, setExpanded] = useState(() => !reducedInitial);
  const [answerChars, setAnswerChars] = useState(() =>
    reducedInitial ? ANSWER_TEXT.length : 0
  );
  const [thoughtSec, setThoughtSec] = useState(() =>
    reducedInitial ? 3.8 : THOUGHT_STEPS[0].elapsed
  );
  const [runKey, setRunKey] = useState(0);

  // Calm viewport-aware progression through thinking -> answering -> serene hold -> loop
  useEffect(() => {
    if (!active) return;

    if (phase === 'thinking') {
      const delay = thoughtCount === 1 ? 2300 : thoughtCount === 2 ? 2400 : 2500;
      const timer = window.setTimeout(() => {
        if (thoughtCount === 1) {
          setThoughtCount(2);
          setThoughtSec(THOUGHT_STEPS[1].elapsed);
        } else if (thoughtCount === 2) {
          setThoughtCount(3);
          setThoughtSec(THOUGHT_STEPS[2].elapsed);
        } else {
          setThoughtSec(3.8);
          setPhase('answering');
          setExpanded(false);
        }
      }, delay);
      return () => window.clearTimeout(timer);
    }

    if (phase === 'done') {
      const holdTimer = window.setTimeout(() => {
        setAnswerChars(0);
        setThoughtCount(1);
        setThoughtSec(THOUGHT_STEPS[0].elapsed);
        setExpanded(true);
        setPhase('thinking');
      }, 3400);
      return () => window.clearTimeout(holdTimer);
    }
  }, [active, phase, thoughtCount, runKey]);

  // Smooth, unhurried answer streaming (finishes sentence gracefully once begun)
  useEffect(() => {
    if (phase !== 'answering' || !inView) return;
    const id = window.setInterval(() => {
      setAnswerChars((c) => {
        if (c >= ANSWER_TEXT.length) {
          setPhase('done');
          window.clearInterval(id);
          return ANSWER_TEXT.length;
        }
        return Math.min(ANSWER_TEXT.length, c + 2);
      });
    }, 36);
    return () => window.clearInterval(id);
  }, [phase, inView]);

  const handleReplay = () => {
    setPhase('thinking');
    setThoughtCount(1);
    setExpanded(true);
    setAnswerChars(0);
    setThoughtSec(THOUGHT_STEPS[0].elapsed);
    setRunKey((k) => k + 1);
    resumeAutoPlay();
  };

  const handleToggleTrace = () => {
    yieldToUser();
    setExpanded((e) => !e);
  };

  const isThinking = phase === 'thinking';
  const isDone = phase === 'done';
  const currentPhaseLabel = isThinking
    ? THOUGHT_STEPS[Math.min(thoughtCount - 1, THOUGHT_STEPS.length - 1)].phase
    : `Thought for ${thoughtSec.toFixed(1)}s`;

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
          <Brain className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
            Reasoning Accordion
          </span>
        </div>

        <div className="flex items-center gap-1">
          <AnimatePresence initial={false}>
            {isDone && (
              <motion.div
                key="copy-answer"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  transition: { duration: ENTER_SEC, ease: EASE_OUT_FAST },
                }}
                exit={{
                  opacity: 0,
                  scale: 0.96,
                  transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                }}
              >
                <CopyMorphButton text={ANSWER_TEXT} label="Copy" />
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            size="xs"
            variant="ghost"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={handleReplay}
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </Button>
        </div>
      </div>

      {/* Flat Inset Reasoning Trace Block */}
      <div className="surface-inset rounded-[8px] px-3.5 py-2.5">
        <button
          type="button"
          onClick={handleToggleTrace}
          aria-expanded={expanded}
          className="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[12px] outline-none"
        >
          <span className="inline-flex min-w-0 flex-1 items-center gap-2 overflow-hidden font-medium">
            <AnimatePresence mode="wait" initial={false}>
              {isThinking ? (
                <motion.span
                  key="ray-spinner"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1, transition: CALM_SPRING }}
                  exit={{
                    opacity: 0,
                    scale: 0.85,
                    transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                  }}
                  className="inline-flex shrink-0"
                >
                  <RaySpinner size={13} className="text-[var(--fg-muted)]" />
                </motion.span>
              ) : (
                <motion.span
                  key="trace-chevron"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: expanded ? 90 : 0,
                    transition: CALM_SPRING,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.85,
                    transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                  }}
                  className="inline-flex shrink-0 text-[var(--fg-subtle)]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </motion.span>
              )}
            </AnimatePresence>

            <span className="min-w-0 truncate">
              <BlurSwapLabel
                text={currentPhaseLabel}
                shimmer={isThinking}
                className={cn(
                  'max-w-full text-[12px] font-medium',
                  isThinking ? 'text-[var(--fg-strong)]' : 'text-[var(--fg-muted)]'
                )}
              />
            </span>

            <AnimatePresence initial={false}>
              {isThinking && (
                <motion.span
                  key="elapsed-chip"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    transition: { duration: ENTER_SEC, ease: EASE_OUT_FAST },
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.94,
                    transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                  }}
                  className="font-mono-num shrink-0 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-subtle)]"
                >
                  {thoughtSec.toFixed(1)}s
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--fg-subtle)] transition-colors duration-200 hover:text-[var(--fg-muted)]">
            {isDone && (
              <DrawCheckCircle
                checked
                size={12}
                className="bg-emerald-600 dark:bg-emerald-500"
              />
            )}
            <span>{expanded ? 'Hide' : 'Show trace'}</span>
          </span>
        </button>

        <FoldPanel open={expanded} calm>
          <div className="mt-2.5 space-y-1.5 border-l border-[var(--hairline-strong)] pl-3 pb-0.5 text-[11.5px] leading-relaxed">
            {THOUGHT_STEPS.slice(0, thoughtCount).map((step, i) => {
              const isLatest = isThinking && i === thoughtCount - 1;
              const timing = laggedStagger(i, THOUGHT_STEPS.length, {
                lagRatio: 0.16,
                itemDuration: 0.42,
              });
              return (
                <motion.p
                  key={step.phase}
                  initial={{ opacity: 0, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: timing.duration,
                    delay: i === thoughtCount - 1 ? 0 : timing.delay,
                    ease: EASE_OUT_FAST,
                  }}
                  className={cn(
                    'transition-colors duration-300',
                    isLatest ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
                  )}
                >
                  {step.detail}
                </motion.p>
              );
            })}
          </div>
        </FoldPanel>
      </div>

      {/* Streamed Final Answer separated by quiet hairline */}
      <div className="mt-3.5 min-h-[64px] border-t border-[var(--hairline)] pt-3.5 text-[13px] leading-relaxed text-[var(--fg-strong)]">
        {answerChars > 0 ? (
          <p>
            {ANSWER_TEXT.slice(0, answerChars)}
            <AnimatePresence initial={false}>
              {phase === 'answering' && (
                <motion.span
                  key="stream-caret"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
                  exit={{ opacity: 0, transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST } }}
                  className="ml-0.5 inline-block h-[13px] w-[1.5px] translate-y-[2px] bg-sky-500"
                />
              )}
            </AnimatePresence>
          </p>
        ) : (
          <ShimmerText active={isThinking} className="text-[12px] text-[var(--fg-subtle)]">
            Synthesizing final recommendation…
          </ShimmerText>
        )}
      </div>
    </div>
  );
};
