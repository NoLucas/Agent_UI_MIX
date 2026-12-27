import React, { useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Flame, RotateCcw, Shield, ShieldOff } from 'lucide-react';
import { cn, SPRING_CRISP, useOlaValue } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  AnimatedCost,
  BlurSwapLabel,
  Button,
  SpringSwitch,
} from '../../foundations/components/ui/primitives';

const BUDGET_CAPS = [5, 10, 25, 50] as const;
type BudgetCap = (typeof BUDGET_CAPS)[number];

const INITIAL_SPEND = 7.42;
const WARNING_THRESHOLD = 0.8;

export const AgentBudgetGuard: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [cap, setCap] = useState<BudgetCap>(10);
  const [spend, setSpend] = useState<number>(INITIAL_SPEND);
  const [breakerFrozen, setBreakerFrozen] = useState<boolean>(false);

  const isOverCap = spend >= cap;
  const isFrozen = breakerFrozen || isOverCap;

  // Gentle live spend accrual while active and below cap
  useEffect(() => {
    if (isFrozen || !viewportActive) return;
    const interval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setSpend((prev) => Math.min(cap, Number((prev + 0.14).toFixed(2))));
    }, 2100);
    return () => window.clearInterval(interval);
  }, [isFrozen, cap, viewportActive]);

  const handleSelectCap = (nextCap: BudgetCap) => {
    setCap(nextCap);
  };

  const handleToggleBreaker = (checked: boolean) => {
    if (!checked && spend >= cap) {
      const higherCap = BUDGET_CAPS.find((c) => c > spend);
      if (higherCap) {
        setCap(higherCap);
      } else {
        setSpend(Number((cap * 0.72).toFixed(2)));
      }
    }
    setBreakerFrozen(checked);
  };

  const handleReset = () => {
    setCap(10);
    setSpend(INITIAL_SPEND);
    setBreakerFrozen(false);
  };

  const ratio = cap > 0 ? spend / cap : 0;
  const clampedPct = Math.min(100, Math.max(0, ratio * 100));
  const smoothBarPct = useOlaValue(clampedPct, 280, 0.05);
  const usedPctDisplay = Math.round(ratio * 100);
  const isWarning = !isFrozen && ratio >= WARNING_THRESHOLD;
  const burnRatePerHour = isFrozen ? 0 : 4.2;
  const remainingUsd = Math.max(0, cap - spend);
  const remainingMinutes =
    burnRatePerHour > 0 ? Math.round((remainingUsd / burnRatePerHour) * 60) : 0;

  const statusLabel = isFrozen
    ? isOverCap
      ? 'Auto-tripped'
      : 'Frozen'
    : isWarning
      ? 'Near cap'
      : 'Guarded';

  const barTone = isFrozen
    ? isOverCap
      ? 'bg-rose-500/85'
      : 'bg-zinc-400 dark:bg-zinc-600'
    : isWarning
      ? 'bg-amber-500/85'
      : 'bg-sky-500/85';

  return (
    <LayoutGroup id="agent-budget-guard">
      <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isFrozen ? (
              <ShieldOff className="h-3.5 w-3.5 text-rose-500" />
            ) : (
              <Shield className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            )}
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Budget Guard
            </span>
            <span
              className={cn(
                'rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium transition-colors duration-150',
                isFrozen
                  ? 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                  : isWarning
                    ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                    : 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
              )}
            >
              <BlurSwapLabel text={statusLabel} />
            </span>
          </div>

          {(spend !== INITIAL_SPEND || breakerFrozen || cap !== 10) && (
            <Button size="xs" variant="ghost" onClick={handleReset}>
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          )}
        </div>

        {/* Spend & Burn Rate KPI Strip */}
        <div className="mb-3.5 flex items-baseline justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]">
                <AnimatedCost value={spend} />
              </span>
              <span className="font-mono-num text-[12px] text-[var(--fg-subtle)]">
                / ${cap.toFixed(0)} cap ({usedPctDisplay}%)
              </span>
            </div>
            <div className="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">
              {isFrozen
                ? isOverCap
                  ? 'Ceiling reached · Tool & LLM spend halted'
                  : 'Manual freeze active · No tokens billed'
                : isWarning
                  ? `Crossed 80% soft warning · ${remainingMinutes}m runway left`
                  : `Est. ${
                      remainingMinutes >= 60
                        ? `${Math.floor(remainingMinutes / 60)}h ${remainingMinutes % 60}m`
                        : `${remainingMinutes}m`
                    } runway at current pace`}
            </div>
          </div>

          <div className="text-right">
            <div className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[var(--fg)]">
              <Flame
                className={cn(
                  'h-3 w-3 transition-colors duration-150',
                  isFrozen ? 'text-[var(--fg-subtle)]' : 'text-amber-500'
                )}
              />
              <AnimatedCost value={burnRatePerHour} />
              <span className="text-[11px] font-normal text-[var(--fg-subtle)]">/hr</span>
            </div>
            <div className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              <AnimatedCost value={remainingUsd} /> left
            </div>
          </div>
        </div>

        {/* Velocity-Smoothed Proportional Progress Bar with 80% Soft Warning Marker */}
        <div className="relative pt-1 pb-4">
          <div className="relative h-[10px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]">
            <div
              style={{ width: `${smoothBarPct.toFixed(2)}%` }}
              className={cn('h-full rounded-full transition-colors duration-200', barTone)}
            />
          </div>

          {/* 80% Soft Warning Marker */}
          <div
            style={{ left: `${WARNING_THRESHOLD * 100}%` }}
            className="pointer-events-none absolute top-0 flex -translate-x-1/2 flex-col items-center"
          >
            <div className="h-[14px] w-[1.5px] rounded-full bg-amber-500/75 dark:bg-amber-400/75" />
            <span className="font-mono-num mt-0.5 text-[10px] font-medium text-amber-700/90 dark:text-amber-300/85">
              80%
            </span>
          </div>
        </div>

        {/* Stepped Budget Cap Selector */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-medium text-[var(--fg-muted)]">Session cap</span>
          <div
            role="radiogroup"
            aria-label="Session budget cap"
            className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-[2.5px]"
          >
            {BUDGET_CAPS.map((option) => {
              const active = cap === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleSelectCap(option)}
                  className={cn(
                    'font-mono-num relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="budget-cap-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <span className="relative z-10">${option}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tactile Circuit Breaker Control (flat surface-inset) */}
        <div
          className={cn(
            'flex items-center justify-between gap-3 rounded-[10px] px-3.5 py-2.5 transition-colors duration-150',
            isFrozen
              ? 'bg-rose-500/[0.06] shadow-[inset_0_0_0_1px_rgba(225,29,72,0.2)]'
              : 'bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]'
          )}
        >
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-[var(--fg)]">Circuit breaker</div>
            <div className="text-[11px] text-[var(--fg-subtle)]">
              {isFrozen
                ? 'Engaged · Toggle off to resume spend'
                : 'Standby · Flip to freeze all agent spend'}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                'text-[11px] font-medium',
                isFrozen ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--fg-subtle)]'
              )}
            >
              {isFrozen ? 'Frozen' : 'Live'}
            </span>
            <SpringSwitch
              checked={isFrozen}
              onCheckedChange={handleToggleBreaker}
              aria-label="Toggle budget circuit breaker"
            />
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
