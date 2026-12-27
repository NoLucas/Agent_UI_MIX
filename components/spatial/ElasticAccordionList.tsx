import React, { useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { BookOpen, ChevronDown, Terminal, Shield, Activity, Bell } from 'lucide-react';
import type { ToolKind } from '../../foundations/types/agent';
import { cn, SPRING_CRISP } from '../../foundations/lib/utils';
import { AnimatedCount, Button, CopyMorphButton, FoldPanel } from '../../foundations/components/ui/primitives';
import { ToolBadgeCluster } from '../../foundations/components/ToolIcons';

type ExpandMode = 'single' | 'multi';

interface RunbookItem {
  id: string;
  step: string;
  title: string;
  tag: string;
  tagTone: string;
  summary: string;
  command: string;
  sla: string;
  tools: ToolKind[];
  Icon: React.ComponentType<{ className?: string }>;
}

const RUNBOOK_ITEMS: RunbookItem[] = [
  {
    id: 'rb-snapshot',
    step: '01',
    title: 'Pre-flight Schema Snapshot',
    tag: 'Verified',
    tagTone: 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400',
    summary:
      'Capture a consistent point-in-time snapshot before any DDL or index rewrite runs against the staging replica.',
    command: 'pg_dump --schema-only --snapshot=chk_18 us-east-1',
    sla: 'Rollback <= 12s',
    tools: ['database', 'shield'],
    Icon: Terminal,
  },
  {
    id: 'rb-egress',
    step: '02',
    title: 'Scoped Egress & Spend Guardrail',
    tag: 'Enforced',
    tagTone: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
    summary:
      'Restrict container outbound calls to allowlisted endpoints and attach a deterministic $4.00 run circuit breaker.',
    command: 'policy.egress(["api.github.com", "api.stripe.com"]) · cap=$4.00',
    sla: '0ms overhead',
    tools: ['shield', 'stripe'],
    Icon: Shield,
  },
  {
    id: 'rb-canary',
    step: '03',
    title: 'Canary Telemetry Verification',
    tag: 'Automated',
    tagTone: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
    summary:
      'Shift 5% production traffic for 4 minutes and auto-halt promotion if p99 latency exceeds 240ms or 5xx climbs above 0.2%.',
    command: 'canary.watch({ weight: 0.05, maxP99Ms: 240, maxErr: 0.002 })',
    sla: '4m soak',
    tools: ['chart', 'browser'],
    Icon: Activity,
  },
  {
    id: 'rb-escalation',
    step: '04',
    title: 'Human Escalation Fallback',
    tag: 'On-call',
    tagTone: 'bg-amber-500/[0.11] text-amber-700 dark:bg-amber-400/14 dark:text-amber-300',
    summary:
      'Pause mutating tool calls after 2 consecutive retries and post the failing trace diff to #agent-ops with a one-click resume link.',
    command: 'escalate.channel("#agent-ops", { attachTrace: true, retries: 2 })',
    sla: 'SLA 5m',
    tools: ['slack', 'mail'],
    Icon: Bell,
  },
];

export const ElasticAccordionList: React.FC<{ className?: string }> = ({ className }) => {
  const [mode, setMode] = useState<ExpandMode>('single');
  const [openIds, setOpenIds] = useState<string[]>(['rb-snapshot']);

  const handleModeChange = (nextMode: ExpandMode) => {
    setMode(nextMode);
    if (nextMode === 'single') {
      setOpenIds((prev) => (prev.length > 1 ? [prev[prev.length - 1]] : prev));
    }
  };

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (mode === 'single') {
        return isOpen ? [] : [id];
      }
      return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const allExpanded = openIds.length === RUNBOOK_ITEMS.length;

  const toggleAllMulti = () => {
    setOpenIds(allExpanded ? [] : RUNBOOK_ITEMS.map((item) => item.id));
  };

  return (
    <LayoutGroup id="elastic-accordion-list">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Runbook
            </span>
            <span className="inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-full bg-[var(--surface-muted)] px-1.5 text-[10.5px] font-medium text-[var(--fg-muted)]">
              <AnimatedCount value={openIds.length} />
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {mode === 'multi' && (
              <Button size="xs" variant="ghost" onClick={toggleAllMulti}>
                {allExpanded ? 'Collapse all' : 'Expand all'}
              </Button>
            )}

            {/* Single / Multi Segmented Toggle */}
            <div
              role="group"
              aria-label="Accordion expand mode"
              className="relative inline-flex items-center rounded-[8px] bg-[var(--surface-subtle)] p-[2px] shadow-[var(--shadow-hairline)]"
            >
              {(['single', 'multi'] as const).map((option) => {
                const active = mode === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleModeChange(option)}
                    className={cn(
                      'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 text-[11px] font-medium capitalize transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                      active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="elastic-accordion-mode-pill"
                        transition={SPRING_CRISP}
                        className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                      />
                    )}
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Single Unified Flat Hairline-Divided Disclosure List (zero nested cards) */}
        <div className="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]">
          {RUNBOOK_ITEMS.map((item, idx) => {
            const isOpen = openIds.includes(item.id);
            const Icon = item.Icon;
            const panelId = `${item.id}-panel`;
            const triggerId = `${item.id}-trigger`;

            return (
              <div
                key={item.id}
                className={cn(
                  'transition-colors duration-150',
                  idx > 0 && 'surface-hairline-row',
                  isOpen ? 'bg-[var(--surface)]/65' : 'hover:bg-[var(--surface-hover)]/45'
                )}
              >
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] transition-colors duration-150',
                        isOpen
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]'
                      )}
                    >
                      <Icon className="h-3 w-3" />
                    </span>

                    <span className="font-mono-num shrink-0 text-[10.5px] font-medium text-[var(--fg-subtle)]">
                      {item.step}
                    </span>

                    <span className="truncate text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                      {item.title}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={cn(
                        'hidden rounded-full px-2 py-[2px] text-[10.5px] font-medium sm:inline-flex',
                        item.tagTone
                      )}
                    >
                      {item.tag}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={SPRING_CRISP}
                      className="flex h-5 w-5 items-center justify-center text-[var(--fg-subtle)]"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </motion.span>
                  </div>
                </button>

                {/* Shadow-Safe Zero-Measure FoldPanel */}
                <FoldPanel open={isOpen}>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className="px-3.5 pb-3.5 pt-0.5"
                  >
                    <div className="surface-hairline-row pt-2.5">
                      <p className="text-[12px] leading-[1.5] text-[var(--fg-muted)]">
                        {item.summary}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface)] px-2.5 py-1.5 shadow-[var(--shadow-hairline)]">
                        <code className="font-mono-code min-w-0 flex-1 truncate text-[11px] text-[var(--fg)]">
                          {item.command}
                        </code>
                        <CopyMorphButton text={item.command} size="xs" />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <ToolBadgeCluster tools={item.tools} size="xs" />
                        <span className="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">
                          {item.sla}
                        </span>
                      </div>
                    </div>
                  </div>
                </FoldPanel>
              </div>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
};
