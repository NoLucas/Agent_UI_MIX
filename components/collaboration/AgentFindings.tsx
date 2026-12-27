import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SearchCheck, GitPullRequest, X, Undo2, ChevronDown, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST, laggedStagger } from '../../foundations/lib/utils';
import { Button, CopyMorphButton, DrawCheckCircle, FoldPanel } from '../../foundations/components/ui/primitives';

type FindingStatus = 'open' | 'pr' | 'dismissed';

interface Finding {
  id: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  file: string;
  snippet: string;
  suggestion: string;
}

const FINDINGS: Finding[] = [
  {
    id: 'fd-1',
    severity: 'high',
    title: 'Missing idempotency key on Stripe checkout creation',
    file: 'src/checkout/stripe.ts:48',
    snippet: 'await stripe.checkout.sessions.create({ mode: "subscription", line_items })',
    suggestion:
      'Pass idempotencyKey derived from orgId + cartHash to prevent double charges on retry.',
  },
  {
    id: 'fd-2',
    severity: 'medium',
    title: 'Unbounded G2 review fetch without timeout signal',
    file: 'src/agents/scraper.ts:91',
    snippet: 'const res = await fetch(endpoint);',
    suggestion: 'Attach AbortSignal.timeout(8000) so stalled upstreams fail fast.',
  },
  {
    id: 'fd-3',
    severity: 'low',
    title: 'Redundant re-render in pricing tier toggle',
    file: 'src/components/PricingToggle.tsx:22',
    snippet: 'onChange={() => setBilling(billing === "mo" ? "yr" : "mo")}',
    suggestion: 'Memoize callback or hoist billing period constants outside render.',
  },
];

const SEV_CHIP: Record<Finding['severity'], string> = {
  high: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  medium: 'bg-amber-500/12 text-amber-700 dark:text-amber-300',
  low: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
};

export const AgentFindings: React.FC<{ className?: string }> = ({ className }) => {
  const [statuses, setStatuses] = useState<Record<string, FindingStatus>>({
    'fd-1': 'open',
    'fd-2': 'open',
    'fd-3': 'open',
  });
  const [expandedId, setExpandedId] = useState<string | null>('fd-1');

  const resolve = (id: string, next: FindingStatus) => {
    setStatuses((prev) => ({ ...prev, [id]: next }));
    if (next !== 'open') {
      const nextOpen = FINDINGS.find(
        (f) => f.id !== id && (statuses[f.id] ?? 'open') === 'open'
      );
      setExpandedId(nextOpen ? nextOpen.id : null);
    } else {
      setExpandedId(id);
    }
  };

  const resetAll = () => {
    setStatuses({ 'fd-1': 'open', 'fd-2': 'open', 'fd-3': 'open' });
    setExpandedId('fd-1');
  };

  const openCount = FINDINGS.filter((f) => (statuses[f.id] ?? 'open') === 'open').length;
  const resolvedCount = FINDINGS.length - openCount;

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SearchCheck className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Agent Findings
          </span>
          <span className="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
            · {openCount} open{resolvedCount > 0 ? ` · ${resolvedCount} resolved` : ''}
          </span>
        </div>

        {resolvedCount > 0 && (
          <Button size="xs" variant="ghost" onClick={resetAll}>
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        )}
      </div>

      {/* Flat Hairline DecisionInbox Rows (zero nested cards, shadow-safe FoldPanel) */}
      <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
        {FINDINGS.map((item, idx) => {
          const status = statuses[item.id] ?? 'open';
          const isOpen = expandedId === item.id && status === 'open';
          const isResolved = status !== 'open';
          const timing = laggedStagger(idx, FINDINGS.length);

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: timing.duration, delay: timing.delay, ease: EASE_OUT_FAST }}
              className="py-2.5 first:pt-3 last:pb-0.5"
            >
              <div className="flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (isResolved) {
                      resolve(item.id, 'open');
                    } else {
                      setExpandedId(isOpen ? null : item.id);
                    }
                  }}
                  aria-expanded={isOpen}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left outline-none"
                >
                  <DrawCheckCircle
                    checked={status === 'pr'}
                    size={15}
                    className={cn(
                      status === 'dismissed' && 'opacity-45'
                    )}
                  />
                  <span
                    className={cn(
                      'shrink-0 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium capitalize',
                      isResolved
                        ? 'bg-[var(--surface-subtle)] text-[var(--fg-subtle)]'
                        : SEV_CHIP[item.severity]
                    )}
                  >
                    {item.severity}
                  </span>
                  <span
                    data-done={status === 'dismissed' ? 'true' : 'false'}
                    className={cn(
                      'ui-strike-line truncate text-[12.5px] font-medium transition-colors duration-200',
                      isResolved ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                    )}
                  >
                    {item.title}
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  {isResolved ? (
                    <>
                      <span
                        className={cn(
                          'rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                          status === 'pr'
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : 'bg-[var(--surface-subtle)] text-[var(--fg-subtle)]'
                        )}
                      >
                        {status === 'pr' ? 'PR drafted' : 'Dismissed'}
                      </span>
                      <button
                        type="button"
                        onClick={() => resolve(item.id, 'open')}
                        aria-label={`Undo ${item.title}`}
                        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 text-[11px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                      >
                        <Undo2 className="h-3 w-3" />
                        Undo
                      </button>
                    </>
                  ) : (
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 text-[var(--fg-subtle)] transition-transform duration-200',
                        isOpen && 'rotate-180'
                      )}
                    />
                  )}
                </div>
              </div>

              <FoldPanel open={isOpen}>
                <div className="mt-2.5 pl-[25px] pb-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[10.5px] text-[var(--fg-subtle)]">
                      {item.file}
                    </span>
                    <CopyMorphButton text={item.snippet} />
                  </div>
                  <pre className="surface-inset font-mono-code mt-1.5 overflow-x-auto rounded-[7px] px-2.5 py-2 text-[11px] text-[var(--fg-muted)]">
                    {item.snippet}
                  </pre>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--fg-muted)]">
                    {item.suggestion}
                  </p>
                  <div className="mt-2.5 flex justify-end gap-1.5">
                    <Button size="xs" variant="ghost" onClick={() => resolve(item.id, 'dismissed')}>
                      <X className="h-3 w-3" />
                      Dismiss
                    </Button>
                    <Button size="xs" variant="primary" onClick={() => resolve(item.id, 'pr')}>
                      <GitPullRequest className="h-3 w-3" />
                      Create PR
                    </Button>
                  </div>
                </div>
              </FoldPanel>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
