import React, { useEffect, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { AlertTriangle, ChevronRight, Clock, RefreshCw, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST } from '../../foundations/lib/utils';
import {
  AnimatedCount,
  BlurSwapLabel,
  Button,
  CopyMorphButton,
  DrawCheckCircle,
  FoldPanel,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

type Phase =
  | 'primary-calling'
  | 'primary-429'
  | 'backoff-wait'
  | 'retry-calling'
  | 'retry-429'
  | 'fallback-calling'
  | 'fallback-ok';

interface WaterfallRow {
  id: string;
  label: string;
  model: string;
  detail: string;
  traceHeader: string;
  kind: 'primary' | 'backoff' | 'retry' | 'fallback';
}

const ROWS: WaterfallRow[] = [
  {
    id: 'primary',
    label: 'Primary Request',
    model: 'Opus 5.5',
    detail: 'POST /v1/responses · token bucket exhausted',
    traceHeader: 'http=429 · x-ratelimit-remaining-tokens=0 · retry-after=800ms',
    kind: 'primary',
  },
  {
    id: 'backoff',
    label: 'Exponential Backoff',
    model: '0.8s jitter',
    detail: '2^0 × 750ms + 50ms decorrelated jitter',
    traceHeader: 'policy=exp_backoff_v2 · base=750ms · jitter=+50ms',
    kind: 'backoff',
  },
  {
    id: 'retry',
    label: 'Retry Attempt #1',
    model: 'Opus 5.5',
    detail: 'POST /v1/responses · quota window still saturated',
    traceHeader: 'http=429 · attempt=2/2 · circuit=open_to_fallback',
    kind: 'retry',
  },
  {
    id: 'fallback',
    label: 'Model Fallback',
    model: 'Sonnet 5.5',
    detail: 'Context preserved · 1,420 tokens streamed cleanly',
    traceHeader: 'http=200 · fallback_route=sonnet-5.5 · ttft=184ms',
    kind: 'fallback',
  },
];

const BACKOFF_MS = 800;

export const AgentRetryBackoff: React.FC<{ className?: string }> = ({ className }) => {
  const [phase, setPhase] = useState<Phase>('primary-calling');
  const [runId, setRunId] = useState(0);
  const [backoffProgress, setBackoffProgress] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setPhase('primary-calling');
    setBackoffProgress(0);

    const timers: number[] = [];
    let rafId: number | null = null;

    timers.push(window.setTimeout(() => setPhase('primary-429'), 360));

    timers.push(
      window.setTimeout(() => {
        setPhase('backoff-wait');
        const start = performance.now();
        const stepFrame = (now: number) => {
          const ratio = Math.min(1, (now - start) / BACKOFF_MS);
          setBackoffProgress(ratio);
          if (ratio < 1) {
            rafId = window.requestAnimationFrame(stepFrame);
          }
        };
        rafId = window.requestAnimationFrame(stepFrame);
      }, 720)
    );

    timers.push(
      window.setTimeout(() => {
        setBackoffProgress(1);
        setPhase('retry-calling');
      }, 720 + BACKOFF_MS + 60)
    );

    timers.push(window.setTimeout(() => setPhase('retry-429'), 720 + BACKOFF_MS + 460));
    timers.push(window.setTimeout(() => setPhase('fallback-calling'), 720 + BACKOFF_MS + 820));
    timers.push(window.setTimeout(() => setPhase('fallback-ok'), 720 + BACKOFF_MS + 1320));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [runId]);

  const phaseOrder: Record<Phase, number> = {
    'primary-calling': 0,
    'primary-429': 1,
    'backoff-wait': 2,
    'retry-calling': 3,
    'retry-429': 4,
    'fallback-calling': 5,
    'fallback-ok': 6,
  };

  const currentIdx = phaseOrder[phase];
  const remainingSec = Math.max(0, ((1 - backoffProgress) * BACKOFF_MS) / 1000);
  const recovered = phase === 'fallback-ok';

  const getRowState = (kind: WaterfallRow['kind']): 'pending' | 'active' | 'failed' | 'done' => {
    if (kind === 'primary') return currentIdx === 0 ? 'active' : 'failed';
    if (kind === 'backoff') {
      if (currentIdx < 2) return 'pending';
      return currentIdx === 2 ? 'active' : 'done';
    }
    if (kind === 'retry') {
      if (currentIdx < 3) return 'pending';
      return currentIdx === 3 ? 'active' : 'failed';
    }
    if (currentIdx < 5) return 'pending';
    return currentIdx === 5 ? 'active' : 'done';
  };

  const replay = () => {
    setExpandedId(null);
    setRunId((k) => k + 1);
  };

  const headerStatus = recovered
    ? 'Recovered via Sonnet'
    : phase === 'backoff-wait'
      ? `Backoff ${remainingSec.toFixed(1)}s`
      : phase === 'fallback-calling'
        ? 'Routing to fallback…'
        : 'Handling 429 burst…';

  return (
    <LayoutGroup id="agent-retry-backoff">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RefreshCw
              className={cn(
                'h-3.5 w-3.5 transition-colors duration-200',
                recovered
                  ? 'text-emerald-500'
                  : phase === 'backoff-wait'
                    ? 'text-amber-500'
                    : 'text-sky-500'
              )}
            />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Retry &amp; Fallback
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              ·{' '}
              <BlurSwapLabel
                text={headerStatus}
                shimmer={!recovered}
                className="text-[11.5px]"
              />
            </span>
          </div>

          <Button size="xs" variant="secondary" onClick={replay}>
            <RotateCcw className="h-3 w-3" />
            Simulate 429
          </Button>
        </div>

        {/* Hairline-Divided Flat Waterfall List (zero nested cards) */}
        <div className="surface-inset divide-y divide-[var(--hairline)] overflow-hidden">
          {ROWS.map((row) => {
            const state = getRowState(row.kind);
            const isBackoff = row.kind === 'backoff';
            const isExpanded = expandedId === row.id && state !== 'pending';

            const badge =
              state === 'pending' ? (
                <span className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1.5px] text-[10px] text-[var(--fg-subtle)]">
                  QUEUED
                </span>
              ) : state === 'active' ? (
                <span className="inline-flex items-center gap-1 rounded-[5px] bg-sky-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-sky-600 dark:text-sky-400">
                  <RaySpinner size={11} />
                  {isBackoff ? `${remainingSec.toFixed(1)}s` : 'Calling'}
                </span>
              ) : state === 'failed' ? (
                <span className="font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-rose-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-rose-600 dark:text-rose-400">
                  <AlertTriangle className="h-2.5 w-2.5" />
                  429
                </span>
              ) : isBackoff ? (
                <span className="font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-amber-500/12 px-1.5 py-[1.5px] text-[10px] font-medium text-amber-700 dark:text-amber-300">
                  <Clock className="h-2.5 w-2.5" />
                  0.8s
                </span>
              ) : (
                <span className="font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                  <DrawCheckCircle
                    checked
                    size={12}
                    className="bg-emerald-500 dark:bg-emerald-500"
                  />
                  200 OK
                </span>
              );

            const timing =
              state === 'pending'
                ? '—'
                : row.kind === 'primary'
                  ? '142ms'
                  : row.kind === 'backoff'
                    ? state === 'active'
                      ? `${Math.round(backoffProgress * BACKOFF_MS)}ms`
                      : '800ms'
                    : row.kind === 'retry'
                      ? '168ms'
                      : state === 'done'
                        ? '312ms'
                        : '…';

            return (
              <div
                key={row.id}
                className={cn(
                  'relative px-3.5 py-2.5 transition-[background-color,opacity] duration-150',
                  state === 'pending' && 'opacity-50',
                  state === 'active' && 'bg-[var(--surface-hover)]'
                )}
              >
                <button
                  type="button"
                  onClick={() =>
                    state !== 'pending' && setExpandedId((id) => (id === row.id ? null : row.id))
                  }
                  className={cn(
                    'flex w-full items-center justify-between gap-2 text-left outline-none',
                    state !== 'pending' ? 'cursor-pointer' : 'cursor-default'
                  )}
                >
                  <div className="flex min-w-0 items-start gap-2">
                    <motion.span
                      animate={{ rotate: isExpanded ? 90 : 0 }}
                      transition={{ duration: 0.16, ease: EASE_OUT_FAST }}
                      className={cn(
                        'mt-[3px] inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center text-[var(--fg-subtle)]',
                        state === 'pending' && 'opacity-30'
                      )}
                    >
                      <ChevronRight className="h-3 w-3" />
                    </motion.span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[12.5px] font-medium text-[var(--fg)]">
                          {state === 'active' ? (
                            <ShimmerText active>{row.label}</ShimmerText>
                          ) : (
                            row.label
                          )}
                        </span>
                        <span className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)]">
                          {row.model}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-[var(--fg-muted)]">
                        {row.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    {badge}
                    <span className="font-mono-num w-11 text-right text-[11px] text-[var(--fg-subtle)]">
                      {timing}
                    </span>
                  </div>
                </button>

                {/* Animated Exponential Backoff Countdown Bar */}
                {isBackoff && (
                  <div className="mt-2 pl-5.5">
                    <div className="h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                      <motion.div
                        initial={false}
                        animate={{
                          scaleX:
                            state === 'pending'
                              ? 0
                              : state === 'done'
                                ? 1
                                : backoffProgress,
                        }}
                        transition={{ duration: 0.06, ease: 'linear' }}
                        className={cn(
                          'h-full origin-left rounded-full transition-colors duration-200',
                          state === 'done' ? 'bg-amber-500/75' : 'bg-amber-500'
                        )}
                      />
                    </div>
                  </div>
                )}

                {/* Shadow-Safe FoldPanel Trace Header */}
                <FoldPanel open={isExpanded}>
                  <div className="mt-2 ml-5.5 flex items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-muted)] px-2.5 py-1.5">
                    <span className="font-mono-code truncate text-[10.5px] text-[var(--fg-muted)]">
                      {row.traceHeader}
                    </span>
                    <CopyMorphButton text={row.traceHeader} size="xs" />
                  </div>
                </FoldPanel>
              </div>
            );
          })}
        </div>

        {/* Quiet Hairline Summary Footer */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 text-[11px]">
          <span className="text-[var(--fg-muted)]">
            {recovered
              ? 'Zero context lost · fallback circuit verified'
              : 'Automatic fallback armed after 1 primary retry'}
          </span>
          <span className="font-mono-num text-[var(--fg-subtle)]">
            Total <AnimatedCount value={recovered ? 1422 : currentIdx >= 3 ? 1110 : 142} suffix="ms" />
          </span>
        </div>
      </div>
    </LayoutGroup>
  );
};
