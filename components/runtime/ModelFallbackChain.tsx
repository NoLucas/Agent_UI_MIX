import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Route,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import {
  AnimatedCount,
  Button,
  DrawCheckCircle,
  RaySpinner,
  ShimmerText,
  Tooltip,
} from '../../foundations/components/ui/primitives';

interface FallbackModel {
  id: string;
  name: string;
  provider: string;
  ttftMs: number;
  contextWindow: string;
  costLabel: string;
}

const INITIAL_CHAIN: FallbackModel[] = [
  {
    id: 'opus-5-5',
    name: 'Opus 5.5',
    provider: 'Anthropic',
    ttftMs: 310,
    contextWindow: '200k',
    costLabel: '$15/1M',
  },
  {
    id: 'gpt-6-sui',
    name: 'GPT-6 Sui',
    provider: 'OpenAI',
    ttftMs: 245,
    contextWindow: '256k',
    costLabel: '$12/1M',
  },
  {
    id: 'gemini-3-8-pro',
    name: 'Gemini 3.8 Pro',
    provider: 'Google',
    ttftMs: 215,
    contextWindow: '1M',
    costLabel: '$9/1M',
  },
];

export const ModelFallbackChain: React.FC<{ className?: string }> = ({ className }) => {
  const [chain, setChain] = useState<FallbackModel[]>(INITIAL_CHAIN);
  const [outageModelId, setOutageModelId] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);
  const [failoverMs, setFailoverMs] = useState(0);
  const switchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  const moveModel = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= chain.length) return;
    setChain((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const togglePrimaryOutage = () => {
    if (switchTimerRef.current !== null) {
      window.clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }

    if (outageModelId !== null) {
      setOutageModelId(null);
      setSwitching(false);
      setFailoverMs(0);
      return;
    }

    const primaryId = chain[0].id;
    setSwitching(true);
    setOutageModelId(primaryId);

    switchTimerRef.current = window.setTimeout(() => {
      setSwitching(false);
      setFailoverMs(114);
      switchTimerRef.current = null;
    }, 360);
  };

  const activeIndex = chain.findIndex((m) => m.id !== outageModelId);
  const activeModel = chain[activeIndex] ?? chain[0];
  const isFailoverActive = outageModelId !== null && activeIndex > 0;

  return (
    <LayoutGroup id="model-fallback-chain">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Route className="h-3.5 w-3.5 text-sky-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Model Fallback Chain
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={switching ? 'switching' : isFailoverActive ? 'failover' : 'primary'}
                initial={{ opacity: 0, y: 2 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.16, ease: EASE_OUT_FAST },
                }}
                exit={{
                  opacity: 0,
                  y: -2,
                  transition: { duration: 0.1, ease: EASE_OUT_FAST },
                }}
                className={cn(
                  'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1.5px] text-[10px] font-medium',
                  switching
                    ? 'bg-sky-500/[0.1] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400'
                    : isFailoverActive
                      ? 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                      : 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                )}
              >
                {switching ? (
                  <>
                    <RaySpinner size={10} />
                    <ShimmerText active>Rerouting…</ShimmerText>
                  </>
                ) : isFailoverActive ? (
                  <>Failover → #{activeIndex + 1}</>
                ) : (
                  <>Primary healthy</>
                )}
              </motion.span>
            </AnimatePresence>
          </div>

          <Button
            size="xs"
            variant={outageModelId !== null ? 'sky' : 'amber'}
            onClick={togglePrimaryOutage}
          >
            {outageModelId !== null ? (
              <>
                <RotateCcw className="h-3 w-3" />
                Restore primary
              </>
            ) : (
              <>
                <AlertTriangle className="h-3 w-3" />
                Simulate outage
              </>
            )}
          </Button>
        </div>

        {/* Single Flat Surface-Inset Chain Stack (zero nested cards, zero rank tile boxes) */}
        <div className="surface-inset divide-y divide-[var(--hairline)] overflow-hidden">
          {chain.map((model, idx) => {
            const isOutage = model.id === outageModelId;
            const isServing = idx === activeIndex && !switching;
            const isReceivingTraffic = idx === activeIndex;

            return (
              <motion.div
                key={model.id}
                layout="position"
                transition={SPRING_CRISP}
                className={cn(
                  'px-3.5 py-3 transition-colors duration-150',
                  isReceivingTraffic && 'bg-[var(--surface-hover)]/70'
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Tabular Rank Numeral & Model Identity */}
                  <div className="flex min-w-0 flex-1 items-baseline gap-3">
                    <span
                      className={cn(
                        'font-mono-num shrink-0 text-[11px] font-medium',
                        isOutage
                          ? 'text-rose-500'
                          : isReceivingTraffic
                            ? 'text-[var(--fg)]'
                            : 'text-[var(--fg-subtle)]'
                      )}
                    >
                      0{idx + 1}
                    </span>

                    <div className={cn('min-w-0 flex-1', isOutage && 'opacity-65')}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            'text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]',
                            isOutage && 'line-through decoration-rose-400/60'
                          )}
                        >
                          {model.name}
                        </span>
                        <span className="text-[11px] text-[var(--fg-subtle)]">
                          {model.provider}
                        </span>
                      </div>

                      <div className="font-mono-num mt-0.5 flex flex-wrap items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]">
                        <span>TTFT {model.ttftMs}ms</span>
                        <span>·</span>
                        <span>{model.contextWindow} ctx</span>
                        <span>·</span>
                        <span>{model.costLabel}</span>
                      </div>
                    </div>
                  </div>

                  {/* Route Status + Flat Reorder Controls */}
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="relative flex min-w-[100px] justify-end">
                      {isOutage ? (
                        <span className="inline-flex items-center gap-1 rounded-[5px] bg-rose-500/[0.1] px-1.5 py-[1.5px] text-[10px] font-medium text-rose-600 dark:bg-rose-400/15 dark:text-rose-400">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          503 Outage
                        </span>
                      ) : isReceivingTraffic ? (
                        <motion.span
                          layoutId="fallback-active-traffic"
                          transition={SPRING_CRISP}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-[5px] px-2 py-[1.5px] text-[10px] font-medium whitespace-nowrap',
                            isFailoverActive
                              ? 'bg-sky-500/[0.11] text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                              : 'bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                          )}
                        >
                          {switching ? (
                            <RaySpinner size={10} />
                          ) : (
                            <DrawCheckCircle
                              checked={isServing}
                              size={11}
                              className={
                                isFailoverActive
                                  ? 'bg-[var(--chart-blue)]'
                                  : 'bg-emerald-500 dark:bg-emerald-500'
                              }
                            />
                          )}
                          {isServing
                            ? isFailoverActive
                              ? 'Failover 100%'
                              : 'Serving 100%'
                            : 'Acquiring'}
                        </motion.span>
                      ) : (
                        <span className="inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1.5px] text-[10px] font-medium text-[var(--fg-subtle)]">
                          Standby
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5 rounded-[7px] bg-[var(--surface-muted)] p-[2px]">
                      <Tooltip content="Move priority up">
                        <button
                          type="button"
                          aria-label={`Move ${model.name} up`}
                          disabled={idx === 0}
                          onClick={() => moveModel(idx, -1)}
                          className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--fg)] disabled:pointer-events-none disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
                        >
                          <ChevronUp className="h-3 w-3" />
                        </button>
                      </Tooltip>
                      <Tooltip content="Move priority down">
                        <button
                          type="button"
                          aria-label={`Move ${model.name} down`}
                          disabled={idx === chain.length - 1}
                          onClick={() => moveModel(idx, 1)}
                          className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--fg)] disabled:pointer-events-none disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
                        >
                          <ChevronDown className="h-3 w-3" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>
                </div>

                {/* Inline Fallback Trigger Note */}
                {idx < chain.length - 1 && (
                  <div className="mt-2 flex items-center gap-1.5 pl-6 text-[10px] text-[var(--fg-subtle)]">
                    <ArrowDown
                      className={cn(
                        'h-2.5 w-2.5 transition-colors duration-200',
                        isOutage && idx + 1 === activeIndex
                          ? 'text-sky-500'
                          : 'text-[var(--fg-subtle)]/60'
                      )}
                    />
                    <span>
                      {isOutage && idx + 1 === activeIndex
                        ? 'Failover triggered on HTTP 503'
                        : 'On 429 / 5xx or timeout > 1.5s'}
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Quiet Hairline Footer */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 text-[11px] text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="text-[var(--fg-subtle)]">Active route:</span>
            <span className="font-medium text-[var(--fg)]">{activeModel.name}</span>
          </span>
          <span className="font-mono-num text-[var(--fg-subtle)]">
            {isFailoverActive ? (
              <>
                Switchover <AnimatedCount value={failoverMs} suffix="ms" /> · 0 dropped
              </>
            ) : (
              '2 retries · exp backoff'
            )}
          </span>
        </div>
      </div>
    </LayoutGroup>
  );
};
