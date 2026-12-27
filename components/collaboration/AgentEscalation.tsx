import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  Clock,
  CornerDownLeft,
  RotateCcw,
  Send,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_ZERO_BOUNCE } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import { Button, DrawCheckCircle, Kbd } from '../../foundations/components/ui/primitives';

interface QuickOption {
  id: string;
  label: string;
  detail: string;
  recommended?: boolean;
}

const INITIAL_SLA_SECONDS = 282; // 04:42

const QUICK_OPTIONS: QuickOption[] = [
  {
    id: 'prorated-credit',
    label: 'Issue prorated credit ($1,180)',
    detail: 'Matches contract §4.2 · Auto-notifies billing contact',
    recommended: true,
  },
  {
    id: 'next-invoice',
    label: 'Roll balance to next invoice',
    detail: 'Preserves cash flow · Requires customer confirmation',
  },
  {
    id: 'hold-ae',
    label: 'Hold & route to account exec',
    detail: 'Pauses Stripe action · Assigns owner in CRM',
  },
];

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export const AgentEscalation: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [slaSeconds, setSlaSeconds] = useState(INITIAL_SLA_SECONDS);
  const [customReply, setCustomReply] = useState('');
  const [resolution, setResolution] = useState<{
    instruction: string;
    via: 'quick-reply' | 'custom';
    respondedInSec: number;
  } | null>(null);

  useEffect(() => {
    if (resolution !== null || !viewportActive) return;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setSlaSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resolution, viewportActive]);

  const isUrgent = slaSeconds <= 90;

  const handleResolve = (instruction: string, via: 'quick-reply' | 'custom') => {
    const trimmed = instruction.trim();
    if (!trimmed) return;
    setResolution({
      instruction: trimmed,
      via,
      respondedInSec: Math.max(1, INITIAL_SLA_SECONDS - slaSeconds),
    });
  };

  const handleReset = () => {
    setResolution(null);
    setCustomReply('');
    setSlaSeconds(INITIAL_SLA_SECONDS);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleResolve(customReply, 'custom');
  };

  return (
    <LayoutGroup id="agent-escalation">
      <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Escalation
            </span>
            <span className="rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] font-medium text-[var(--fg-muted)]">
              P1 · Billing
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {resolution === null ? (
              <span
                className={cn(
                  'font-mono-num inline-flex items-center gap-1 rounded-[5px] px-2 py-[2px] text-[11px] font-medium transition-colors duration-200',
                  isUrgent
                    ? 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                    : 'bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                )}
              >
                <Clock className="h-2.5 w-2.5" />
                SLA {formatClock(slaSeconds)}
              </span>
            ) : (
              <Button size="xs" variant="ghost" onClick={handleReset}>
                <RotateCcw className="h-3 w-3" />
                Replay
              </Button>
            )}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {resolution === null ? (
            <motion.div
              key="brief"
              layout="position"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.13, ease: EASE_OUT_FAST } }}
              className="card-state-needs-you rounded-[10px] bg-[var(--surface-subtle)] p-4"
            >
              {/* Agent & Entity Meta */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ToolBadgeCluster tools={['stripe', 'crm']} size="sm" />
                  <div>
                    <div className="text-[12.5px] font-medium text-[var(--fg)]">
                      Billing Agent blocked on mid-cycle downgrade
                    </div>
                    <div className="text-[11px] text-[var(--fg-subtle)]">
                      Acme Corp · Enterprise Annual ($14,200/yr) · Case #4109
                    </div>
                  </div>
                </div>
                <StatusPill status="needs-you" />
              </div>

              {/* Flat Hairline-Separated Decision Brief (zero nested cards) */}
              <div className="mt-3 grid grid-cols-1 gap-3 border-y border-[var(--hairline)] py-3 text-[11.5px] sm:grid-cols-2 sm:divide-x sm:divide-[var(--hairline)]">
                <div>
                  <div className="text-[10px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase">
                    Blocker
                  </div>
                  <p className="mt-0.5 leading-[1.45] text-[var(--fg-muted)]">
                    Refund exceeds autonomous $500 policy limit after seat reduction from 48 → 30.
                  </p>
                </div>
                <div className="sm:pl-3">
                  <div className="text-[10px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase">
                    Agent Recommendation
                  </div>
                  <p className="mt-0.5 leading-[1.45] text-[var(--fg-muted)]">
                    Prorated credit of{' '}
                    <span className="font-mono-num font-medium text-[var(--fg)]">$1,180.00</span>{' '}
                    aligns with MSA §4.2 (94% confidence).
                  </p>
                </div>
              </div>

              {/* Hairline-Divided Structured Quick Replies */}
              <div className="mt-3 divide-y divide-[var(--hairline)] overflow-hidden rounded-[8px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]">
                {QUICK_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleResolve(opt.label, 'quick-reply')}
                    className="group flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-hover)] active:bg-[var(--surface-muted)] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12px] font-medium text-[var(--fg)]">
                          {opt.label}
                        </span>
                        {opt.recommended && (
                          <span className="rounded-[5px] bg-sky-500/10 px-1.5 py-[1px] text-[10px] font-medium text-sky-700 dark:bg-sky-400/15 dark:text-sky-300">
                            Suggested
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]">
                        {opt.detail}
                      </div>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg)]" />
                  </button>
                ))}
              </div>

              {/* Custom Inline Reply */}
              <form onSubmit={handleCustomSubmit} className="mt-3 flex items-center gap-1.5">
                <div className="relative flex flex-1 items-center">
                  <input
                    type="text"
                    value={customReply}
                    onChange={(e) => setCustomReply(e.target.value)}
                    placeholder="Or write a custom instruction for Billing Agent…"
                    aria-label="Custom instruction"
                    className="h-8 w-full rounded-[8px] bg-[var(--surface)] pr-10 pl-2.5 text-[12px] text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-shadow duration-150 placeholder:text-[var(--fg-subtle)] focus:shadow-[0_0_0_1px_rgba(14,165,233,0.45)] focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-2 hidden sm:inline-flex">
                    <Kbd>
                      <CornerDownLeft className="h-2.5 w-2.5" />
                    </Kbd>
                  </span>
                </div>
                <Button
                  type="submit"
                  size="md"
                  variant="primary"
                  disabled={customReply.trim().length === 0}
                >
                  <Send className="h-3 w-3" />
                  Send
                </Button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="resolved"
              layout="position"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: SPRING_ZERO_BOUNCE }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.13, ease: EASE_OUT_FAST } }}
              className="rounded-[10px] bg-emerald-500/[0.06] p-4 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.24)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <DrawCheckCircle checked size={20} className="mt-0.5" />
                  <div>
                    <div className="text-[13px] font-medium text-emerald-900 dark:text-emerald-200">
                      Handed back to agent
                    </div>
                    <p className="mt-0.5 text-[12px] text-[var(--fg-muted)]">
                      “{resolution.instruction}”
                    </p>
                  </div>
                </div>
                <StatusPill status="running" />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/15 pt-2.5 text-[11px] text-[var(--fg-subtle)]">
                <span className="inline-flex items-center gap-1.5">
                  <ToolBadgeCluster tools={['stripe']} size="xs" withTooltips={false} />
                  Billing Agent resuming Stripe credit note workflow
                </span>
                <span className="font-mono-num">
                  Resolved in {resolution.respondedInSec}s · SLA met
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
};
