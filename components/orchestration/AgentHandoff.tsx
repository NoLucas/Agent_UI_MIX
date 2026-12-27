import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ArrowRightLeft, ArrowRight, RotateCcw, Package } from 'lucide-react';
import { cn, EASE_OUT_FAST, laggedStagger, perceptualSpring } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  AnimatedCount,
  BlurSwapLabel,
  Button,
  DrawCheckCircle,
  RaySpinner,
} from '../../foundations/components/ui/primitives';

interface HandoffStage {
  id: string;
  agent: string;
  model: string;
  role: string;
  tools: string[];
  handoffNote: string;
  contextTokens: number;
  artifacts: string[];
}

const STAGES: HandoffStage[] = [
  {
    id: 'triage',
    agent: 'Triage',
    model: 'Gemini 3.8 Flash',
    role: 'Classified enterprise billing issue & extracted account ID',
    tools: ['slack', 'crm'],
    handoffNote: 'High-priority annual seat proration mismatch for Acme Corp.',
    contextTokens: 1840,
    artifacts: ['ticket-4821.json'],
  },
  {
    id: 'researcher',
    agent: 'Researcher',
    model: 'Sonnet 5.5',
    role: 'Audited Stripe invoices and located coupon stacking edge case',
    tools: ['stripe', 'postgres'],
    handoffNote: 'Found bug in proration_calc.ts line 114 when annual discount stacks.',
    contextTokens: 4320,
    artifacts: ['invoice_trace.sql', 'repro_case.md'],
  },
  {
    id: 'coder',
    agent: 'Coder',
    model: 'GPT-6 Sui',
    role: 'Patched proration ordering and added 4 regression unit tests',
    tools: ['code', 'shell'],
    handoffNote: 'All 42 billing specs pass; ready for security & edge-case review.',
    contextTokens: 6180,
    artifacts: ['proration_calc.ts', 'billing.spec.ts'],
  },
  {
    id: 'reviewer',
    agent: 'Reviewer',
    model: 'Opus 5.5',
    role: 'Verified idempotency keys and approved PR #489 for merge',
    tools: ['github', 'auth'],
    handoffNote: 'Clean diff, zero regression risk — queued for production deploy.',
    contextTokens: 2940,
    artifacts: ['PR #489 Approved'],
  },
];

const CALM_SPRING = perceptualSpring(0.46, 0);

export const AgentHandoff: React.FC<{ className?: string }> = ({ className }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, yieldToUser, resumeAutoPlay } = useAutoPlayState(wrapRef);

  const [activeIdx, setActiveIdx] = useState(0);
  const [completedAll, setCompletedAll] = useState(false);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    if (!active) return;

    if (completedAll) {
      const holdTimer = window.setTimeout(() => {
        setCompletedAll(false);
        setActiveIdx(0);
      }, 3400);
      return () => window.clearTimeout(holdTimer);
    }

    const stepDelay = activeIdx === STAGES.length - 1 ? 2900 : 2700;
    const timer = window.setTimeout(() => {
      if (activeIdx < STAGES.length - 1) {
        setActiveIdx((i) => i + 1);
      } else {
        setCompletedAll(true);
      }
    }, stepDelay);

    return () => window.clearTimeout(timer);
  }, [active, activeIdx, completedAll, runKey]);

  const replay = () => {
    setActiveIdx(0);
    setCompletedAll(false);
    setRunKey((k) => k + 1);
    resumeAutoPlay();
  };

  const selectStage = (idx: number) => {
    yieldToUser();
    setCompletedAll(false);
    setActiveIdx(idx);
  };

  const current = STAGES[activeIdx];
  const statusSummary = completedAll
    ? '4 of 4 complete'
    : `Baton ${activeIdx + 1} of ${STAGES.length}`;

  return (
    <LayoutGroup id="agent-handoff">
      <div
        ref={wrapRef}
        data-self-autoplay="true"
        onPointerDown={yieldToUser}
        className={cn('surface-frame flex flex-col p-5', className)}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Handoff
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">·</span>
            <BlurSwapLabel
              text={statusSummary}
              shimmer={active && !completedAll}
              className="text-[11.5px] text-[var(--fg-subtle)]"
            />
          </div>

          <Button
            size="xs"
            variant="ghost"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={replay}
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </Button>
        </div>

        {/* Flat Inset Relay Track */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STAGES.map((stage, idx) => {
            const isDone = completedAll || idx < activeIdx;
            const isActive = !completedAll && idx === activeIdx;
            const timing = laggedStagger(idx, STAGES.length, { itemDuration: 0.42 });

            return (
              <motion.button
                key={stage.id}
                type="button"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: timing.duration,
                  delay: timing.delay,
                  ease: EASE_OUT_FAST,
                }}
                onClick={() => selectStage(idx)}
                className={cn(
                  'relative flex cursor-pointer flex-col rounded-[8px] p-3 text-left transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isActive
                    ? 'bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.4)]'
                    : 'surface-inset hover:bg-[var(--surface-hover)]'
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[12.5px] font-medium text-[var(--fg)]">{stage.agent}</span>
                  {isDone ? (
                    <DrawCheckCircle checked size={14} className="bg-emerald-500" />
                  ) : isActive ? (
                    <RaySpinner size={13} className="text-sky-500" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  )}
                </div>

                <div className="mt-0.5 text-[10.5px] text-[var(--fg-subtle)]">{stage.model}</div>

                <div className="mt-2.5 flex flex-wrap gap-1">
                  {stage.tools.map((tool) => (
                    <span
                      key={tool}
                      className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>

                {/* Shared layoutId Baton Indicator gliding smoothly between specialists */}
                {isActive ? (
                  <motion.div
                    layoutId="handoff-baton-bar"
                    transition={CALM_SPRING}
                    className="mt-3 flex items-center gap-1 rounded-[5px] bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:text-sky-300"
                  >
                    <Package className="h-2.5 w-2.5 shrink-0" />
                    Holding context
                  </motion.div>
                ) : (
                  <div className="mt-3 h-[19px] text-[10px] leading-[19px] text-[var(--fg-subtle)]">
                    {isDone ? 'Passed →' : 'Waiting'}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Hairline-Separated Context Packet Detail */}
        <div className="mt-3.5 overflow-hidden border-t border-[var(--hairline)] pt-3.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.22, ease: EASE_OUT_FAST } }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--fg)]">
                  <span>{current.agent}</span>
                  {activeIdx < STAGES.length - 1 && (
                    <>
                      <ArrowRight className="h-3 w-3 text-[var(--fg-subtle)]" />
                      <span className="text-[var(--fg-muted)]">{STAGES[activeIdx + 1].agent}</span>
                    </>
                  )}
                </div>
                <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
                  <AnimatedCount value={current.contextTokens} suffix=" ctx tokens" />
                </span>
              </div>

              <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--fg-muted)]">
                {current.handoffNote}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {current.artifacts.map((art) => (
                  <span
                    key={art}
                    className="font-mono-code rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] text-[var(--fg-muted)]"
                  >
                    {art}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
