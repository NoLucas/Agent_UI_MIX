import React, { useState } from 'react';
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
import type { AgentPlanProps } from '../../foundations/types/agent';
import { cn, EASE_OUT_FAST, perceptualSpring } from '../../foundations/lib/utils';
import { SpinnerRing, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import {
  AnimatedCount,
  Button,
  DrawCheckCircle,
  FoldPanel,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

export const AgentPlan: React.FC<AgentPlanProps> = ({
  title,
  estimatedTime = '~2 min',
  steps,
  phase,
  elapsedSec = 0,
  onRun,
  onCancel,
  onRetryStep,
  onSkipStep,
  onRunAgain,
  onEditStep,
  onRemoveStep,
  onAddStep,
  className,
}) => {
  const [newStepText, setNewStepText] = useState('');
  const [adding, setAdding] = useState(false);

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
    onAddStep?.(trimmed);
    setNewStepText('');
    setAdding(false);
  };

  return (
    <div className={cn('surface-frame relative flex flex-col overflow-hidden', className)}>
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
                  initial={{ opacity: 0, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2, transition: { duration: 0.14 } }}
                  transition={{ layout: perceptualSpring(0.44, 0), duration: 0.3, ease: EASE_OUT_FAST }}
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
                      {phase === 'review' && onEditStep ? (
                        <input
                          type="text"
                          value={step.title}
                          onChange={(e) => onEditStep(step.id, e.target.value)}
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
                        {phase === 'review' && onRemoveStep && steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onRemoveStep(step.id)}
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

        <FoldPanel open={phase === 'review' && Boolean(onAddStep)}>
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
              <Button variant="ghost" size="sm" onClick={onCancel}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={onRun}>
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
              {onSkipStep && (
                <Button size="xs" variant="ghost" onClick={() => onSkipStep(steps[failedIdx].id)}>
                  <FastForward className="h-3 w-3" />
                  Skip
                </Button>
              )}
              {onRetryStep && (
                <Button size="xs" variant="primary" onClick={() => onRetryStep(steps[failedIdx].id)}>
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
            <Button size="xs" variant="secondary" onClick={onRunAgain}>
              <RotateCcw className="h-3 w-3" />
              Run again
            </Button>
          </>
        )}

        {phase === 'cancelled' && (
          <>
            <span className="text-[12px] text-[var(--fg-subtle)]">Plan cancelled</span>
            <Button size="xs" variant="secondary" onClick={onRunAgain}>
              Restore
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
