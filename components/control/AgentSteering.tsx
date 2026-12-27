import React, { useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Compass, Zap, X, CornerDownRight, RotateCcw, Send } from 'lucide-react';
import type { AgentSteeringProps, SteeringNote, SteeringStep } from '../../foundations/types/agent';
import { cn, perceptualSpring } from '../../foundations/lib/utils';
import { AnimatedCheck, SpinnerRing, formatDuration } from '../../foundations/components/ToolIcons';
import { Button, DrawCheckCircle, FoldPanel, Kbd, ShimmerText } from '../../foundations/components/ui/primitives';

export interface StandaloneAgentSteeringProps extends Partial<AgentSteeringProps> {
  title?: string;
  model?: string;
  status?: 'running' | 'done' | 'paused';
  elapsedSec?: number;
  steps?: SteeringStep[];
  notes?: SteeringNote[];
  onQueueNote?: (text: string) => void;
  onInterruptNote?: (text: string) => void;
  onPromoteQueuedNote?: (noteId: string) => void;
  onRemoveQueuedNote?: (noteId: string) => void;
  onReset?: () => void;
  className?: string;
}

const DEFAULT_STEERING_STEPS: SteeringStep[] = [
  { id: 'st1', title: 'Read schema and 14 migrations', status: 'done', durationSec: 1.4 },
  { id: 'st2', title: 'Plan the split into accounts and profiles', status: 'done', durationSec: 4.6 },
  { id: 'st3', title: 'Write migration 0042_split_users', status: 'running', durationSec: 1.2 },
  { id: 'st4', title: 'Dry run on staging', status: 'pending' },
  { id: 'st5', title: 'Open a pull request for review', status: 'pending' },
];

const DEFAULT_STEERING_NOTES: SteeringNote[] = [
  {
    id: 'n1',
    text: 'Use Postgres 16 syntax — prod isn’t on 17 yet',
    state: 'queued',
  },
];

const PRESET_STEERS = [
  'Use Postgres 16 syntax — prod isn’t on 17 yet',
  'Keep the old users view for a week',
  'Add a rollback SQL script too',
];

export const AgentSteering: React.FC<StandaloneAgentSteeringProps> = ({
  title = 'Migrate users table',
  model = 'Opus 5.5',
  status: controlledStatus = undefined,
  elapsedSec: controlledElapsedSec = undefined,
  steps: controlledSteps = undefined,
  notes: controlledNotes = undefined,
  onQueueNote,
  onInterruptNote,
  onPromoteQueuedNote,
  onRemoveQueuedNote,
  onReset,
  className,
} = {}) => {
  const isUncontrolled = controlledSteps === undefined && controlledNotes === undefined;
  const [internalSteps, setInternalSteps] = useState<SteeringStep[]>(DEFAULT_STEERING_STEPS);
  const [internalNotes, setInternalNotes] = useState<SteeringNote[]>(DEFAULT_STEERING_NOTES);
  const [internalStatus, setInternalStatus] = useState<'running' | 'done' | 'paused'>('running');

  const steps = controlledSteps ?? internalSteps;
  const notes = controlledNotes ?? internalNotes;
  const status = controlledStatus ?? internalStatus;
  const elapsedSec = controlledElapsedSec ?? 128;

  const [draft, setDraft] = useState('');

  const runningIdx = steps.findIndex((s) => s.status === 'running');
  const doneCount = steps.filter((s) => s.status === 'done').length;
  const currentStepNum =
    runningIdx >= 0 ? runningIdx + 1 : Math.min(steps.length, Math.max(1, doneCount));

  const queuedNotes = notes.filter((n) => n.state === 'queued');

  const adaptInternalRunningStep = (text: string) => {
    if (/postgres\s*16/i.test(text)) {
      setInternalSteps((prev) =>
        prev.map((s) =>
          s.status === 'running' && s.id === 'st3'
            ? { ...s, adaptedTitle: 'Write migration 0042 for Postgres 16' }
            : s
        )
      );
    }
  };

  const handleQueue = (text: string) => {
    if (isUncontrolled) {
      setInternalNotes((prev) => [...prev, { id: `note-${Date.now()}`, text, state: 'queued' }]);
    }
    onQueueNote?.(text);
  };

  const handleInterrupt = (text: string) => {
    if (isUncontrolled) {
      const running = steps.find((s) => s.status === 'running');
      if (running) {
        adaptInternalRunningStep(text);
        setInternalNotes((prev) => [
          ...prev,
          { id: `note-${Date.now()}`, text, state: 'interrupted', attachedStepId: running.id },
        ]);
      }
    }
    onInterruptNote?.(text);
  };

  const handlePromote = (noteId: string) => {
    if (isUncontrolled) {
      const running = steps.find((s) => s.status === 'running');
      const target = notes.find((n) => n.id === noteId);
      if (running && target) {
        adaptInternalRunningStep(target.text);
        setInternalNotes((prev) =>
          prev.map((n) =>
            n.id === noteId ? { ...n, state: 'picked-up', attachedStepId: running.id } : n
          )
        );
      }
    }
    onPromoteQueuedNote?.(noteId);
  };

  const handleRemove = (noteId: string) => {
    if (isUncontrolled) {
      setInternalNotes((prev) => prev.filter((n) => n.id !== noteId));
    }
    onRemoveQueuedNote?.(noteId);
  };

  const effectiveOnReset = isUncontrolled
    ? () => {
        setInternalSteps(DEFAULT_STEERING_STEPS.map((s) => ({ ...s })));
        setInternalNotes(DEFAULT_STEERING_NOTES.map((n) => ({ ...n })));
        setInternalStatus('running');
        onReset?.();
      }
    : onReset;

  const submitQueue = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    handleQueue(trimmed);
    setDraft('');
  };

  const submitInterrupt = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    handleInterrupt(trimmed);
    setDraft('');
  };

  return (
    <LayoutGroup id="agent-steering">
      <div className={cn('surface-frame flex flex-col overflow-hidden', className)}>
        {/* Header — clean monochrome glyph without icon-box clutter */}
        <div className="flex flex-wrap items-start justify-between gap-2 px-5 pt-5 pb-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" />
              <h3 className="truncate text-[14px] font-medium leading-tight tracking-[-0.015em] text-[var(--fg)]">
                {title}
              </h3>
            </div>
            <div className="mt-1 text-[11.5px] text-[var(--fg-subtle)]">
              {model} · Step {currentStepNum} of {steps.length}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {status === 'running' ? (
              <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-sky-500/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400">
                <SpinnerRing className="h-2.5 w-2.5" />
                <ShimmerText active>Running · {formatDuration(elapsedSec)}</ShimmerText>
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-emerald-500/[0.09] px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">
                  <AnimatedCheck className="h-2.5 w-2.5" />
                  Done · {formatDuration(elapsedSec)}
                </span>
                {effectiveOnReset && (
                  <Button size="xs" variant="secondary" onClick={effectiveOnReset}>
                    <RotateCcw className="h-3 w-3" />
                    Replay
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Live Steps + Zero-Distortion layout="position" Steering Notes */}
        <div className="flex-1 px-4 py-1">
          <ul className="space-y-0.5">
            {steps.map((step) => {
              const isDone = step.status === 'done';
              const isRunning = step.status === 'running';
              const attachedNotes = notes.filter(
                (n) => n.attachedStepId === step.id && n.state !== 'queued'
              );

              return (
                <li key={step.id}>
                  <div
                    className={cn(
                      'flex items-center justify-between gap-3 rounded-[7px] px-2 py-1.5 transition-colors duration-150',
                      isRunning && 'bg-sky-500/[0.055] dark:bg-sky-400/[0.08]'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {isDone ? (
                        <DrawCheckCircle checked size={15} />
                      ) : isRunning ? (
                        <SpinnerRing className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                      ) : (
                        <span className="h-3 w-3 shrink-0 rounded-full border border-zinc-300 dark:border-zinc-700" />
                      )}

                      <span
                        className={cn(
                          'truncate text-[13px] transition-colors',
                          isDone
                            ? 'text-[var(--fg-muted)]'
                            : isRunning
                              ? 'font-medium text-[var(--fg)]'
                              : 'text-[var(--fg-subtle)]'
                        )}
                      >
                        {step.adaptedTitle ?? step.title}
                      </span>
                    </div>

                    {step.durationSec !== undefined && (isDone || isRunning) && (
                      <span className="font-mono-num shrink-0 text-[11px] text-[var(--fg-subtle)]">
                        {step.durationSec.toFixed(1)}s
                      </span>
                    )}
                  </div>

                  {attachedNotes.length > 0 && (
                    <div className="mt-1 space-y-1 pl-6 pr-2">
                      {attachedNotes.map((note) => {
                        const isInterrupted = note.state === 'interrupted';
                        return (
                          <motion.div
                            key={note.id}
                            layout="position"
                            layoutId={`steer-note-${note.id}`}
                            transition={perceptualSpring(0.48, 0)}
                            className="flex items-center justify-between gap-2 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[11.5px]"
                          >
                            <div className="flex min-w-0 items-center gap-1.5 text-[var(--fg-muted)]">
                              <CornerDownRight className="h-3 w-3 shrink-0 text-[var(--fg-subtle)]" />
                              <span className="truncate">{note.text}</span>
                            </div>
                            {isInterrupted ? (
                              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-sky-500/12 px-2 py-[1px] text-[10px] font-medium text-sky-700 dark:text-sky-300">
                                <Zap className="h-2.5 w-2.5 fill-current" />
                                Interrupted
                              </span>
                            ) : (
                              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-500/10 px-2 py-[1px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                                <AnimatedCheck className="h-2.5 w-2.5" />
                                Picked up
                              </span>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Zero-Measure FoldPanel Queued Notes Tray (hairline rows, zero nested cards) */}
        <FoldPanel open={queuedNotes.length > 0} className={queuedNotes.length > 0 ? 'mx-5 mt-3' : 'mx-5 mt-0'}>
          <div className="surface-inset overflow-hidden border border-[var(--hairline)]">
            <div className="px-3 py-1.5 text-[10px] font-medium tracking-wider text-[var(--fg-subtle)] uppercase">
              Queued for next step
            </div>
            <div className="divide-y divide-[var(--hairline)]">
              {queuedNotes.map((note) => (
                <motion.div
                  key={note.id}
                  layout="position"
                  layoutId={`steer-note-${note.id}`}
                  transition={perceptualSpring(0.48, 0)}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 text-[12px]"
                >
                  <span className="min-w-0 truncate text-[var(--fg)]">{note.text}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      size="xs"
                      variant="sky"
                      onClick={() => handlePromote(note.id)}
                      title="Apply to current step now"
                    >
                      <Zap className="h-2.5 w-2.5 fill-current" />
                      Now
                    </Button>
                    <button
                      type="button"
                      onClick={() => handleRemove(note.id)}
                      aria-label="Remove queued note"
                      className="relative cursor-pointer rounded p-1 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </FoldPanel>

        {/* Bottom Composer */}
        <div className="mt-3 border-t border-[var(--hairline)] px-5 py-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQueue();
            }}
            className="flex items-center gap-2 rounded-[9px] bg-[var(--surface-subtle)] px-3 py-1.5 shadow-[var(--shadow-hairline)] transition-[background-color,box-shadow] duration-150 focus-within:bg-[var(--surface)] focus-within:ring-2 focus-within:ring-sky-500/25"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.shiftKey) {
                  e.preventDefault();
                  submitInterrupt();
                }
              }}
              disabled={status === 'done'}
              placeholder={
                status === 'done' ? 'Run finished — replay to steer again' : 'Steer the agent...'
              }
              className="min-w-0 flex-1 bg-transparent py-0.5 text-[12.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] outline-none disabled:cursor-not-allowed"
            />

            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                size="xs"
                variant="ghost"
                disabled={!draft.trim() || status === 'done'}
                onClick={submitInterrupt}
                className="text-sky-600 hover:bg-sky-500/10 dark:text-sky-400"
                title="Shift+Enter to interrupt now"
              >
                <Zap className="h-3 w-3 fill-current" />
                Now
                <Kbd className="ml-0.5 hidden sm:inline-flex">⇧↵</Kbd>
              </Button>
              <Button
                type="submit"
                size="xs"
                variant="primary"
                disabled={!draft.trim() || status === 'done'}
                title="Enter to queue for next step"
              >
                <Send className="h-3 w-3" />
                Queue
              </Button>
            </div>
          </form>

          {status === 'running' && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {PRESET_STEERS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleQueue(preset)}
                  className="cursor-pointer rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                >
                  + {preset}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </LayoutGroup>
  );
};
