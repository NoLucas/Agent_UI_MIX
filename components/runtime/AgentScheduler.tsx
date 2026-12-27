import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { CalendarClock, Play } from 'lucide-react';
import { cn, EASE_OUT_FAST } from '../../foundations/lib/utils';
import { AnimatedCheck, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import {
  AnimatedCount,
  Button,
  RaySpinner,
  ShimmerText,
  SpringSwitch,
} from '../../foundations/components/ui/primitives';
import type { ToolKind } from '../../foundations/types/agent';

type JobRunState = 'idle' | 'running' | 'ran';

interface ScheduledJob {
  id: string;
  name: string;
  summary: string;
  cron: string;
  cadenceLabel: string;
  nextRunRelative: string;
  tools: ToolKind[];
  enabled: boolean;
  runState: JobRunState;
}

const INITIAL_JOBS: ScheduledJob[] = [
  {
    id: 'morning-digest',
    name: 'Morning digest',
    summary: 'Summarize overnight alerts, deploys & KPI deltas to #founders',
    cron: '0 8 * * 1-5',
    cadenceLabel: 'Weekdays 08:00',
    nextRunRelative: 'in 6h 12m',
    tools: ['slack', 'chart'],
    enabled: true,
    runState: 'idle',
  },
  {
    id: 'pr-triage',
    name: 'PR triage',
    summary: 'Label open pull requests, verify checks & route reviewers',
    cron: '*/15 * * * *',
    cadenceLabel: 'Every 15m',
    nextRunRelative: 'in 9m',
    tools: ['github', 'code'],
    enabled: true,
    runState: 'idle',
  },
  {
    id: 'weekly-audit',
    name: 'Weekly audit',
    summary: 'Inspect secret rotation, IAM drift & dependency advisories',
    cron: '0 9 * * 1',
    cadenceLabel: 'Mondays 09:00',
    nextRunRelative: 'in 2d 4h',
    tools: ['shield', 'database'],
    enabled: true,
    runState: 'idle',
  },
  {
    id: 'billing-sync',
    name: 'Billing sync',
    summary: 'Reconcile Stripe metered usage against workspace seat counts',
    cron: '0 */2 * * *',
    cadenceLabel: 'Every 2h',
    nextRunRelative: 'in 42m',
    tools: ['stripe', 'sheet'],
    enabled: false,
    runState: 'idle',
  },
];

export const AgentScheduler: React.FC<{ className?: string }> = ({ className }) => {
  const [jobs, setJobs] = useState<ScheduledJob[]>(INITIAL_JOBS);
  const [runsToday, setRunsToday] = useState<number>(18);
  const timersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timerId) => window.clearTimeout(timerId));
      map.clear();
    };
  }, []);

  const toggleJob = (id: string, checked: boolean) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === id
          ? {
              ...job,
              enabled: checked,
              runState: !checked && job.runState === 'ran' ? 'idle' : job.runState,
            }
          : job
      )
    );
  };

  const runJobNow = (id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
    }

    setJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, runState: 'running' } : job))
    );

    const finishTimer = window.setTimeout(() => {
      setJobs((prev) =>
        prev.map((job) => (job.id === id ? { ...job, runState: 'ran' } : job))
      );
      setRunsToday((n) => n + 1);
      timersRef.current.delete(id);
    }, 1550);

    timersRef.current.set(id, finishTimer);
  };

  const activeCount = jobs.filter((j) => j.enabled).length;

  return (
    <LayoutGroup id="agent-scheduler">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Scheduler
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              · <AnimatedCount value={activeCount} suffix=" of 4 active" />
            </span>
          </div>

          <span className="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[3px] text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
            <AnimatedCount value={runsToday} suffix=" runs today" />
          </span>
        </div>

        {/* Single Unified Flat Inset Schedule List (zero nested card shadows) */}
        <div className="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          <div className="divide-y divide-[var(--hairline)]">
            {jobs.map((job) => {
              const isRunning = job.runState === 'running';
              const justRan = job.runState === 'ran';

              const pillKey = isRunning
                ? 'running'
                : justRan
                  ? 'ran'
                  : job.enabled
                    ? 'scheduled'
                    : 'paused';

              return (
                <div
                  key={job.id}
                  className={cn(
                    'flex flex-col gap-2.5 px-3.5 py-3 transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between',
                    isRunning
                      ? 'bg-sky-500/[0.045] dark:bg-sky-400/[0.06]'
                      : 'hover:bg-[var(--surface-hover)]'
                  )}
                >
                  {/* Job Identity & Cron Cadence */}
                  <div
                    className={cn(
                      'min-w-0 flex-1 transition-opacity duration-150',
                      !job.enabled && !isRunning && 'opacity-55'
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                        {job.name}
                      </span>
                      <ToolBadgeCluster tools={job.tools} size="xs" />
                    </div>

                    <p className="mt-0.5 truncate text-[11.5px] text-[var(--fg-muted)]">
                      {job.summary}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
                      <span className="font-mono-code rounded-[5px] bg-[var(--surface)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
                        {job.cron}
                      </span>
                      <span>{job.cadenceLabel}</span>
                    </div>
                  </div>

                  {/* Right Controls: Next-Run Pill, Run Now, SpringSwitch */}
                  <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                    <div className="flex min-w-[96px] justify-start sm:justify-end">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={pillKey}
                          initial={{ opacity: 0, y: 3 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.16, ease: EASE_OUT_FAST },
                          }}
                          exit={{
                            opacity: 0,
                            y: -3,
                            transition: { duration: 0.11, ease: EASE_OUT_FAST },
                          }}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-[5px] px-2 py-[2px] text-[11px] font-medium whitespace-nowrap',
                            isRunning
                              ? 'bg-sky-500/[0.09] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400'
                              : justRan
                                ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                                : job.enabled
                                  ? 'font-mono-num bg-[var(--surface-muted)] text-[var(--fg-muted)]'
                                  : 'bg-zinc-500/[0.08] text-[var(--fg-subtle)]'
                          )}
                        >
                          {isRunning && <RaySpinner size={11} />}
                          {justRan && <AnimatedCheck className="h-2.5 w-2.5" />}
                          {isRunning ? (
                            <ShimmerText active>Running</ShimmerText>
                          ) : justRan ? (
                            'Ran just now'
                          ) : job.enabled ? (
                            job.nextRunRelative
                          ) : (
                            'Paused'
                          )}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="xs"
                        variant="secondary"
                        disabled={isRunning}
                        onClick={() => runJobNow(job.id)}
                      >
                        {isRunning ? (
                          <RaySpinner size={11} className="text-sky-500" />
                        ) : (
                          <Play className="h-2.5 w-2.5" />
                        )}
                        Run now
                      </Button>

                      <SpringSwitch
                        checked={job.enabled}
                        onCheckedChange={(checked) => toggleJob(job.id, checked)}
                        aria-label={`Toggle ${job.name} schedule`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
