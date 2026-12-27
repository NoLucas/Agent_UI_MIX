import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ListChecks,
  AlertCircle,
  Play,
  RotateCcw,
  Plus,
  Trash2,
  FastForward,
} from 'lucide-react';
import type { AgentPlanProps, PlanPhase, PlanStep } from '../../foundations/types/agent';
import { cn, EASE_OUT_FAST, SPRING_SOFT, perceptualSpring, prefersReducedMotion } from '../../foundations/lib/utils';
import { useInViewport } from '../../foundations/lib/useViewportAutoPlay';
import { SpinnerRing, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import {
  AnimatedCount,
  Button,
  DrawCheckCircle,
  FoldPanel,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

export interface StandaloneAgentPlanProps extends Partial<AgentPlanProps> {
  title?: string;
  estimatedTime?: string;
  steps?: PlanStep[];
  phase?: PlanPhase;
  elapsedSec?: number;
  onRun?: () => void;
  onCancel?: () => void;
  onRetryStep?: (stepId: string) => void;
  onSkipStep?: (stepId: string) => void;
  onRunAgain?: () => void;
  onEditStep?: (stepId: string, title: string) => void;
  onRemoveStep?: (stepId: string) => void;
  onAddStep?: (title: string) => void;
  className?: string;
}

const DEFAULT_PLAN_STEPS: PlanStep[] = [
  { id: 's1', title: 'Pull Q3 revenue and ARR', status: 'pending', tools: ['sheet', 'stripe'] },
  { id: 's2', title: 'Summarize product launches', status: 'pending', tools: ['doc'] },
  { id: 's3', title: 'Draft the board memo', status: 'pending', tools: ['doc'] },
  { id: 's4', title: 'Build the KPI slides', status: 'pending', tools: ['slides', 'chart'] },
  { id: 's5', title: 'Send the draft to Maya for review', status: 'pending', tools: ['mail'] },
];

const DEFAULT_STEP_DURATIONS = [1.4, 1.8, 1.6, 1.7, 1.3];

export const AgentPlan: React.FC<StandaloneAgentPlanProps> = ({
  title = 'Prepare the Q3 board update',
  estimatedTime = '~2 min',
  steps: controlledSteps = undefined,
  phase: controlledPhase = undefined,
  elapsedSec: controlledElapsedSec = undefined,
  onRun,
  onCancel,
  onRetryStep,
  onSkipStep,
  onRunAgain,
  onEditStep,
  onRemoveStep,
  onAddStep,
  className,
} = {}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { inView } = useInViewport(rootRef, 0.2);
  const reducedMotion = prefersReducedMotion();
  const isUncontrolled = controlledSteps === undefined && controlledPhase === undefined;
  const [internalSteps, setInternalSteps] = useState<PlanStep[]>(DEFAULT_PLAN_STEPS);
  const [internalPhase, setInternalPhase] = useState<PlanPhase>('review');
  const [internalElapsedSec, setInternalElapsedSec] = useState<number>(0);
  const runStartMsRef = useRef<number>(0);
  const stepStartMsRef = useRef<number>(0);

  const steps = controlledSteps ?? internalSteps;
  const phase = controlledPhase ?? internalPhase;
  const elapsedSec = controlledElapsedSec ?? internalElapsedSec;

  const [newStepText, setNewStepText] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!isUncontrolled || internalPhase !== 'running' || !inView || prefersReducedMotion()) return;
    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = performance.now();
      const dtSec = Math.min(0.25, Math.max(0.01, (now - lastTick) / 1000));
      lastTick = now;
      setInternalElapsedSec((prev) => prev + dtSec);
      setInternalSteps((prev) => {
        const idx = prev.findIndex((s) => s.status === 'running');
        if (idx === -1) return prev;
        const target = DEFAULT_STEP_DURATIONS[idx] ?? 1.5;
        const stepElapsed = (prev[idx].durationSec ?? 0) + dtSec;
        if (stepElapsed < target) {
          return prev.map((s, i) =>
            i === idx ? { ...s, durationSec: Number(stepElapsed.toFixed(1)) } : s
          );
        }
        const nextIdx = prev.findIndex((s, i) => i > idx && s.status === 'pending');
        stepStartMsRef.current = now;
        if (nextIdx === -1) {
          setInternalPhase('done');
          return prev.map((s, i) => (i === idx ? { ...s, status: 'done', durationSec: target } : s));
        }
        return prev.map((s, i) => {
          if (i === idx) return { ...s, status: 'done', durationSec: target };
          if (i === nextIdx) return { ...s, status: 'running', durationSec: 0.0 };
          return s;
        });
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [isUncontrolled, internalPhase, inView]);

  const effectiveOnEditStep = isUncontrolled
    ? (stepId: string, nextTitle: string) => {
        setInternalSteps((prev) => prev.map((s) => (s.id === stepId ? { ...s, title: nextTitle } : s)));
        onEditStep?.(stepId, nextTitle);
      }
    : onEditStep;

  const effectiveOnRemoveStep = isUncontrolled
    ? (stepId: string) => {
        setInternalSteps((prev) => prev.filter((s) => s.id !== stepId));
        onRemoveStep?.(stepId);
      }
    : onRemoveStep;

  const effectiveOnAddStep = isUncontrolled
    ? (stepTitle: string) => {
        setInternalSteps((prev) => [
          ...prev,
          { id: `step-${Date.now()}`, title: stepTitle, status: 'pending', tools: ['sparkle'] },
        ]);
        onAddStep?.(stepTitle);
      }
    : onAddStep;

  const effectiveOnRun = () => {
    if (isUncontrolled) {
      if (prefersReducedMotion()) {
        const totalDur = internalSteps.reduce(
          (acc, _, i) => acc + (DEFAULT_STEP_DURATIONS[i] ?? 1.5),
          0
        );
        setInternalElapsedSec(Number(totalDur.toFixed(1)));
        setInternalSteps((prev) =>
          prev.map((s, i) => ({
            ...s,
            status: 'done',
            durationSec: DEFAULT_STEP_DURATIONS[i] ?? 1.5,
            error: undefined,
          }))
        );
        setInternalPhase('done');
        onRun?.();
        return;
      }
      const now = performance.now();
      runStartMsRef.current = now;
      stepStartMsRef.current = now;
      setInternalElapsedSec(0);
      setInternalPhase('running');
      setInternalSteps((prev) =>
        prev.map((s, i) => ({
          ...s,
          status: i === 0 ? 'running' : 'pending',
          durationSec: i === 0 ? 0.0 : undefined,
          error: undefined,
        }))
      );
    }
    onRun?.();
  };

  const effectiveOnCancel = () => {
    if (isUncontrolled) {
      setInternalPhase('cancelled');
    }
    onCancel?.();
  };

  const effectiveOnRunAgain = () => {
    if (isUncontrolled) {
      setInternalSteps((prev) =>
        prev.map((s) => ({ ...s, status: 'pending', durationSec: undefined, error: undefined }))
      );
      setInternalPhase('review');
      setInternalElapsedSec(0);
    }
    onRunAgain?.();
  };

  const effectiveOnRetryStep = isUncontrolled
    ? (stepId: string) => {
        stepStartMsRef.current = performance.now();
        setInternalSteps((prev) =>
          prev.map((s) =>
            s.id === stepId ? { ...s, status: 'running', durationSec: 0.0, error: undefined } : s
          )
        );
        setInternalPhase('running');
        onRetryStep?.(stepId);
      }
    : onRetryStep;

  const effectiveOnSkipStep = isUncontrolled
    ? (stepId: string) => {
        stepStartMsRef.current = performance.now();
        setInternalSteps((prev) => {
          const idx = prev.findIndex((s) => s.id === stepId);
          const nextPending = prev.findIndex((s, i) => i > idx && s.status === 'pending');
          setInternalPhase(nextPending === -1 ? 'done' : 'running');
          return prev.map((s, i) => {
            if (i === idx) return { ...s, status: 'skipped', error: undefined };
            if (i === nextPending) return { ...s, status: 'running', durationSec: 0.0 };
            return s;
          });
        });
        onSkipStep?.(stepId);
      }
    : onSkipStep;

  const runningIdx = steps.findIndex((s) => s.status === 'running');
  const failedIdx = steps.findIndex((s) => s.status === 'failed');
  const completedCount = steps.filter((s) => s.status === 'done' || s.status === 'skipped').length;
  const activeStepNumber =
    runningIdx >= 0 ? runningIdx + 1 : Math.min(steps.length, completedCount + 1);
  const progressRatio = steps.length > 0 ? completedCount / steps.length : 0;
  const showProgressBar = phase !== 'review' && phase !== 'cancelled';

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStepText.trim();
    if (!trimmed) return;
    effectiveOnAddStep?.(trimmed);
    setNewStepText('');
    setAdding(false);
  };

  return (
    <div ref={rootRef} className={cn('surface-frame relative flex flex-col overflow-hidden', className)}>
      {/* Header */}
      <div className="px-5 pt-4.5 pb-2.5">
        <div className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--fg-subtle)]">
          <span className="inline-flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" />
            Plan · <AnimatedCount value={steps.length} suffix={steps.length === 1 ? ' step' : ' steps'} />
          </span>
          {phase === 'review' ? (
            <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              {estimatedTime}
            </span>
          ) : (
            <span className="font-mono-num text-[11px] text-[var(--fg-muted)]">
              <AnimatedCount value={completedCount} />/{steps.length}
            </span>
          )}
        </div>
        <h3 className="mt-1 text-[14.5px] font-medium tracking-[-0.015em] text-[var(--fg)]">
          {title}
        </h3>

        {/* affectUI ProgressTracker 4px bar with scaleX + traveling shine */}
        <FoldPanel open={showProgressBar} className={showProgressBar ? 'mt-2.5' : 'mt-0'}>
          <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <span
              className={cn(
                'absolute inset-0 origin-left overflow-hidden rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                phase === 'stopped'
                  ? 'bg-rose-500/85'
                  : phase === 'done'
                    ? 'bg-emerald-500/90'
                    : 'bg-[var(--chart-blue)]'
              )}
              style={{ transform: `scaleX(${Math.max(0.05, progressRatio)})` }}
            >
              <span key={completedCount} className="ui-bar-shine absolute inset-0" />
            </span>
          </div>
        </FoldPanel>
      </div>

      {/* Steps */}
      <div className="flex-1 px-4 py-1">
        <ol className="space-y-0.5">
          <AnimatePresence initial={false}>
            {steps.map((step, index) => {
              const isDone = step.status === 'done';
              const isRunning = step.status === 'running';
              const isFailed = step.status === 'failed';
              const isSkipped = step.status === 'skipped';

              return (
                <motion.li
                  key={step.id}
                  layout="position"
                  initial={reducedMotion ? false : { opacity: 0, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -2, transition: { duration: 0.14 } }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { ...SPRING_SOFT, layout: perceptualSpring(0.44, 0), duration: 0.3, ease: EASE_OUT_FAST }
                  }
                  className={cn(
                    'group flex items-start gap-2.5 rounded-[7px] px-2 py-2 transition-colors duration-150',
                    isRunning
                      ? 'bg-sky-500/[0.055] dark:bg-sky-400/[0.08]'
                      : isFailed
                        ? 'bg-rose-500/[0.055] dark:bg-rose-400/[0.08]'
                        : 'hover:bg-[var(--surface-subtle)]'
                  )}
                >
                  {/* Step Marker: self-drawing DrawCheckCircle & 8-ray optical spinner */}
                  <div className="mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center">
                    {isDone ? (
                      <DrawCheckCircle checked size={16} />
                    ) : isRunning ? (
                      <SpinnerRing className="h-3.5 w-3.5 text-sky-500" />
                    ) : isFailed ? (
                      <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                    ) : (
                      <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
                        {index + 1}
                      </span>
                    )}
                  </div>

                  {/* Step Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      {phase === 'review' && effectiveOnEditStep ? (
                        <input
                          type="text"
                          value={step.title}
                          onChange={(e) => effectiveOnEditStep(step.id, e.target.value)}
                          aria-label={`Step ${index + 1}`}
                          className="w-full bg-transparent text-[13px] text-[var(--fg)] outline-none focus:text-sky-700 dark:focus:text-sky-300"
                        />
                      ) : (
                        <span
                          data-done={isDone || isSkipped ? 'true' : 'false'}
                          className={cn(
                            'ui-strike-line text-[13px] leading-snug',
                            isDone
                              ? 'text-[var(--fg-muted)]'
                              : isRunning
                                ? 'font-medium text-[var(--fg)]'
                                : isFailed
                                  ? 'font-medium text-rose-700 dark:text-rose-300'
                                  : isSkipped
                                    ? 'text-[var(--fg-subtle)]'
                                    : 'text-[var(--fg-subtle)]'
                          )}
                        >
                          {step.title}
                        </span>
                      )}

                      <div className="flex shrink-0 items-center gap-2">
                        {phase === 'review' && step.tools && (
                          <ToolBadgeCluster tools={step.tools} size="xs" />
                        )}
                        {phase === 'review' && effectiveOnRemoveStep && steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => effectiveOnRemoveStep(step.id)}
                            aria-label="Remove step"
                            className="relative cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] opacity-0 transition-opacity after:absolute after:-inset-1 hover:text-rose-500 group-hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                        {(isDone || isRunning) && step.durationSec !== undefined && (
                          <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
                            {step.durationSec.toFixed(1)}s
                          </span>
                        )}
                        {isSkipped && (
                          <span className="text-[10.5px] text-[var(--fg-subtle)]">Skipped</span>
                        )}
                      </div>
                    </div>

                    <FoldPanel open={Boolean(isFailed && step.error)}>
                      <p className="mt-1 text-[11.5px] text-rose-600 dark:text-rose-400">
                        {step.error}
                      </p>
                    </FoldPanel>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>

        <FoldPanel open={phase === 'review' && Boolean(effectiveOnAddStep)}>
          <div className="mt-1.5 pl-1.5">
            {adding ? (
              <form onSubmit={handleAddSubmit} className="flex items-center gap-1.5">
                <input
                  type="text"
                  autoFocus
                  value={newStepText}
                  onChange={(e) => setNewStepText(e.target.value)}
                  placeholder="Add a step..."
                  className="flex-1 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[12.5px] text-[var(--fg)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-sky-500/30"
                />
                <Button type="submit" size="xs" variant="primary">
                  Add
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setAdding(false);
                    setNewStepText('');
                  }}
                >
                  Cancel
                </Button>
              </form>
            ) : (
              <Button type="button" size="xs" variant="ghost" onClick={() => setAdding(true)}>
                <Plus className="h-3 w-3" />
                Add step
              </Button>
            )}
          </div>
        </FoldPanel>
      </div>

      {/* Footer — clean actions without explanatory filler */}
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--hairline)] px-5 py-3">
        {phase === 'review' && (
          <>
            <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              Ready · {estimatedTime}
            </span>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={effectiveOnCancel}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={effectiveOnRun}>
                Run plan
                <Play className="h-2.5 w-2.5 translate-x-[0.5px] fill-current" />
              </Button>
            </div>
          </>
        )}

        {phase === 'running' && (
          <>
            <span className="inline-flex items-center gap-2 text-[12px]">
              <SpinnerRing className="h-3 w-3 text-sky-500" />
              <ShimmerText active className="font-medium">
                Running · {activeStepNumber} of {steps.length}
              </ShimmerText>
            </span>
            <span className="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
              <AnimatedCount value={Math.max(1, Math.round(elapsedSec))} suffix="s" />
            </span>
          </>
        )}

        {phase === 'stopped' && failedIdx >= 0 && (
          <>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-3.5 w-3.5" />
              Stopped · step {failedIdx + 1} failed
            </span>
            <div className="flex items-center gap-1.5">
              {effectiveOnSkipStep && (
                <Button size="xs" variant="ghost" onClick={() => effectiveOnSkipStep(steps[failedIdx].id)}>
                  <FastForward className="h-3 w-3" />
                  Skip
                </Button>
              )}
              {effectiveOnRetryStep && (
                <Button size="xs" variant="primary" onClick={() => effectiveOnRetryStep(steps[failedIdx].id)}>
                  <RotateCcw className="h-3 w-3" />
                  Retry step
                </Button>
              )}
            </div>
          </>
        )}

        {phase === 'done' && (
          <>
            <span className="font-mono-num inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
              <DrawCheckCircle checked size={15} />
              Done in <AnimatedCount value={Math.max(1, Math.round(elapsedSec))} suffix="s" />
            </span>
            <Button size="xs" variant="secondary" onClick={effectiveOnRunAgain}>
              <RotateCcw className="h-3 w-3" />
              Run again
            </Button>
          </>
        )}

        {phase === 'cancelled' && (
          <>
            <span className="text-[12px] text-[var(--fg-subtle)]">Plan cancelled</span>
            <Button size="xs" variant="secondary" onClick={effectiveOnRunAgain}>
              Restore
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
