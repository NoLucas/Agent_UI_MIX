import React, { useEffect, useRef, useState } from 'react';
import { Check, Clock, Inbox, RotateCcw, Undo2, X } from 'lucide-react';
import type { ToolKind } from '../../foundations/types/agent';
import { cn } from '../../foundations/lib/utils';
import { AnimatedCount, Button, DrawCheckCircle, FoldPanel } from '../../foundations/components/ui/primitives';
import { ToolBadgeCluster } from '../../foundations/components/ToolIcons';

type UrgencyLevel = 'urgent' | 'high' | 'normal' | 'low';
type RowPhase = 'open' | 'confirming-approved' | 'confirming-snoozed' | 'folded';

interface HandoffItem {
  id: string;
  agent: string;
  title: string;
  detail: string;
  waiting: string;
  urgency: UrgencyLevel;
  tools: ToolKind[];
}

interface LastAction {
  item: HandoffItem;
  kind: 'approved' | 'snoozed';
}

const INITIAL_QUEUE: HandoffItem[] = [
  {
    id: 'h-deploy',
    agent: 'Deploy Agent',
    title: 'Promote canary v2.14.2 to 100% EU traffic',
    detail: 'p99 steady at 41ms · 0 error regressions over 15m burn-in',
    waiting: '4m',
    urgency: 'urgent',
    tools: ['github', 'terminal'],
  },
  {
    id: 'h-billing',
    agent: 'Billing Agent',
    title: 'Issue $840 prorated credit for Northstar Labs',
    detail: 'Exceeds $500 auto-limit · verified against MSA §4.1',
    waiting: '11m',
    urgency: 'high',
    tools: ['stripe', 'mail'],
  },
  {
    id: 'h-schema',
    agent: 'Schema Agent',
    title: 'Add partial index on sessions(org_id, active)',
    detail: 'CONCURRENTLY lock-free · estimated 1.8s execution',
    waiting: '19m',
    urgency: 'normal',
    tools: ['database', 'code'],
  },
  {
    id: 'h-docs',
    agent: 'Docs Agent',
    title: 'Publish OAuth PKCE migration note to changelog',
    detail: '3 broken anchor links repaired · preview build clean',
    waiting: '34m',
    urgency: 'low',
    tools: ['doc', 'github'],
  },
];

const URGENCY_STYLES: Record<UrgencyLevel, { label: string; cls: string }> = {
  urgent: {
    label: 'Urgent',
    cls: 'bg-rose-500/[0.09] text-rose-700 dark:bg-rose-400/14 dark:text-rose-300',
  },
  high: {
    label: 'High',
    cls: 'bg-amber-500/[0.11] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
  },
  normal: {
    label: 'Normal',
    cls: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
  },
  low: {
    label: 'Low',
    cls: 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]',
  },
};

function buildInitialPhases(): Record<string, RowPhase> {
  const map: Record<string, RowPhase> = {};
  for (const item of INITIAL_QUEUE) {
    map[item.id] = 'open';
  }
  return map;
}

export const HandoffInboxQueue: React.FC<{ className?: string }> = ({ className }) => {
  const [phases, setPhases] = useState<Record<string, RowPhase>>(buildInitialPhases);
  const [lastAction, setLastAction] = useState<LastAction | null>(null);
  const [displayedAction, setDisplayedAction] = useState<LastAction | null>(null);
  const [stats, setStats] = useState({ approved: 0, snoozed: 0 });
  const timersRef = useRef<Map<string, number>>(new Map());

  const clearItemTimer = (id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const openItems = INITIAL_QUEUE.filter((item) => phases[item.id] === 'open');
  const activeVisibleCount = INITIAL_QUEUE.filter((item) => phases[item.id] !== 'folded').length;

  // Calm DecisionInbox cadence: confirm (draw check + strikethrough) -> fold silently
  const handleAction = (item: HandoffItem, kind: 'approved' | 'snoozed') => {
    if (phases[item.id] !== 'open') return;
    clearItemTimer(item.id);

    setPhases((prev) => ({
      ...prev,
      [item.id]: kind === 'approved' ? 'confirming-approved' : 'confirming-snoozed',
    }));
    const actionPayload: LastAction = { item, kind };
    setLastAction(actionPayload);
    setDisplayedAction(actionPayload);
    setStats((prev) => ({
      approved: prev.approved + (kind === 'approved' ? 1 : 0),
      snoozed: prev.snoozed + (kind === 'snoozed' ? 1 : 0),
    }));

    const holdMs = kind === 'approved' ? 460 : 200;
    const timer = window.setTimeout(() => {
      setPhases((prev) => ({ ...prev, [item.id]: 'folded' }));
      timersRef.current.delete(item.id);
    }, holdMs);
    timersRef.current.set(item.id, timer);
  };

  const handleUndo = () => {
    if (!lastAction) return;
    const { item, kind } = lastAction;
    clearItemTimer(item.id);
    setPhases((prev) => ({ ...prev, [item.id]: 'open' }));
    setStats((prev) => ({
      approved: Math.max(0, prev.approved - (kind === 'approved' ? 1 : 0)),
      snoozed: Math.max(0, prev.snoozed - (kind === 'snoozed' ? 1 : 0)),
    }));
    setLastAction(null);
  };

  const handleReset = () => {
    timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    timersRef.current.clear();
    setPhases(buildInitialPhases());
    setLastAction(null);
    setStats({ approved: 0, snoozed: 0 });
  };

  let firstVisibleSeen = false;

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Inbox className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Handoff Inbox
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2 py-[1.5px] text-[10.5px] font-medium text-[var(--fg-muted)]">
            <AnimatedCount value={openItems.length} />
            <span>waiting</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(stats.approved > 0 || stats.snoozed > 0) && (
            <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              {stats.approved} approved · {stats.snoozed} snoozed
            </span>
          )}
          {openItems.length < INITIAL_QUEUE.length && (
            <Button size="xs" variant="ghost" onClick={handleReset}>
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Unified Flat Hairline-Divided Decision Queue with Shadow-Safe Fold */}
      <div className="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]">
        {INITIAL_QUEUE.map((item) => {
          const phase = phases[item.id];
          const isOpenRow = phase !== 'folded';
          const isApproved = phase === 'confirming-approved';
          const isSnoozed = phase === 'confirming-snoozed';
          const isConfirming = isApproved || isSnoozed;
          const urgency = URGENCY_STYLES[item.urgency];

          const needsTopRule = isOpenRow && firstVisibleSeen;
          if (isOpenRow) firstVisibleSeen = true;

          return (
            <FoldPanel key={item.id} open={isOpenRow}>
              <div
                className={cn(
                  'flex flex-col justify-between gap-2.5 px-3.5 py-3 transition-[background-color,opacity] duration-200 sm:flex-row sm:items-center',
                  needsTopRule && 'surface-hairline-row',
                  isSnoozed
                    ? 'opacity-45'
                    : isApproved
                      ? 'bg-emerald-500/[0.04]'
                      : 'hover:bg-[var(--surface-hover)]/55'
                )}
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <button
                    type="button"
                    disabled={isConfirming}
                    onClick={() => handleAction(item, 'approved')}
                    aria-label={`Approve ${item.title}`}
                    className="mt-0.5 shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 disabled:pointer-events-none"
                  >
                    <DrawCheckCircle
                      checked={isApproved}
                      size={16}
                      className="data-[checked=true]:bg-emerald-500"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ToolBadgeCluster tools={item.tools} size="xs" withTooltips={false} />
                      <span className="text-[11px] font-medium text-[var(--fg-muted)]">
                        {item.agent}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-[1px] text-[10px] font-medium',
                          urgency.cls
                        )}
                      >
                        {urgency.label}
                      </span>
                      <span className="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">
                        · {item.waiting}
                      </span>
                    </div>

                    <div className="mt-1 truncate text-[12.5px] font-medium text-[var(--fg)]">
                      <span
                        className={cn(
                          'ui-strike-line',
                          isApproved && 'text-[var(--fg-subtle)]'
                        )}
                        data-done={isApproved ? 'true' : 'false'}
                      >
                        {item.title}
                      </span>
                    </div>

                    <div className="mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]">
                      {item.detail}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  <Button
                    size="xs"
                    variant="ghost"
                    disabled={isConfirming}
                    onClick={() => handleAction(item, 'snoozed')}
                  >
                    <Clock className="h-3 w-3" />
                    Snooze
                  </Button>
                  <Button
                    size="xs"
                    variant="secondary"
                    disabled={isConfirming}
                    onClick={() => handleAction(item, 'approved')}
                  >
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    Approve
                  </Button>
                </div>
              </div>
            </FoldPanel>
          );
        })}

        {/* Calm Inbox-Zero Fold */}
        <FoldPanel open={activeVisibleCount === 0}>
          <div className="flex flex-col items-center justify-center px-4 py-7 text-center">
            <DrawCheckCircle
              checked={activeVisibleCount === 0}
              size={24}
              className="data-[checked=true]:bg-emerald-500"
            />
            <div className="mt-2.5 text-[12.5px] font-medium text-[var(--fg)]">
              All handoffs triaged
            </div>
            <p className="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">
              {stats.approved} approved and handed back · {stats.snoozed} snoozed for 30m
            </p>
            <Button size="xs" variant="secondary" onClick={handleReset} className="mt-3">
              <RotateCcw className="h-3 w-3" />
              Restore demo queue
            </Button>
          </div>
        </FoldPanel>
      </div>

      {/* Shadow-Safe Fold: Flat Inline Undo Strip */}
      <FoldPanel open={lastAction !== null}>
        {displayedAction && (
          <div className="surface-inset mt-3 flex items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-[11.5px] shadow-[var(--shadow-hairline)]">
            <div className="flex min-w-0 items-center gap-2">
              {displayedAction.kind === 'approved' ? (
                <DrawCheckCircle
                  checked
                  size={15}
                  className="data-[checked=true]:bg-emerald-500"
                />
              ) : (
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-muted)]">
                  <Clock className="h-2.5 w-2.5" />
                </span>
              )}
              <span className="truncate text-[var(--fg-muted)]">
                <span className="font-medium text-[var(--fg)]">
                  {displayedAction.kind === 'approved' ? 'Approved' : 'Snoozed 30m'}
                </span>
                {' · '}
                {displayedAction.item.title}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button size="xs" variant="sky" onClick={handleUndo}>
                <Undo2 className="h-3 w-3" />
                Undo
              </Button>
              <button
                type="button"
                onClick={() => setLastAction(null)}
                aria-label="Dismiss undo strip"
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
      </FoldPanel>
    </div>
  );
};
