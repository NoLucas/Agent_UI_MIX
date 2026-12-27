import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Activity,
  Check,
  Cpu,
  DollarSign,
  Filter,
  Plus,
  RotateCcw,
  Wrench,
  X,
} from 'lucide-react';
import type { AgentNodeStatus, ToolKind } from '../../foundations/types/agent';
import {
  cn,
  SPRING_CRISP,
  TRANSITION_ENTER,
  TRANSITION_EXIT,
} from '../../foundations/lib/utils';
import {
  AnimatedCount,
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../foundations/components/ui/primitives';
import {
  defaultFormatCost,
  formatDuration,
  StatusPill,
  ToolBadgeCluster,
} from '../../foundations/components/ToolIcons';

type FacetField = 'status' | 'model' | 'cost' | 'tool';

interface ActiveFacet {
  id: string;
  field: FacetField;
  label: string;
  operator: string;
  valueLabel: string;
  value: string;
}

interface AgentRunItem {
  id: string;
  code: string;
  title: string;
  status: AgentNodeStatus;
  modelGroup: 'Opus' | 'Sonnet' | 'GPT-5';
  modelLabel: string;
  cost: number;
  durationSec: number;
  tools: ToolKind[];
}

const AGENT_RUNS: AgentRunItem[] = [
  {
    id: 'r1',
    code: 'run_84a2',
    title: 'Pricing tier reconciliation & Stripe sync',
    status: 'running',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 0.84,
    durationSec: 142,
    tools: ['stripe', 'database', 'code'],
  },
  {
    id: 'r2',
    code: 'run_84a9',
    title: 'Enterprise SSO SAML metadata verifier',
    status: 'running',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 1.26,
    durationSec: 218,
    tools: ['shield', 'terminal', 'github'],
  },
  {
    id: 'r3',
    code: 'run_84b4',
    title: 'Checkout webhook retry test suite',
    status: 'done',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 0.62,
    durationSec: 94,
    tools: ['terminal', 'code'],
  },
  {
    id: 'r4',
    code: 'run_84c1',
    title: 'Onboarding docs changelog sweep',
    status: 'running',
    modelGroup: 'Sonnet',
    modelLabel: 'Sonnet 4.5',
    cost: 0.31,
    durationSec: 64,
    tools: ['doc', 'github'],
  },
  {
    id: 'r5',
    code: 'run_84c8',
    title: 'Production schema index migration gate',
    status: 'needs-you',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 1.48,
    durationSec: 305,
    tools: ['database', 'shield'],
  },
  {
    id: 'r6',
    code: 'run_84d3',
    title: 'Invoice PDF layout regression check',
    status: 'done',
    modelGroup: 'GPT-5',
    modelLabel: 'GPT-5.2',
    cost: 0.19,
    durationSec: 47,
    tools: ['browser', 'code'],
  },
  {
    id: 'r7',
    code: 'run_84e0',
    title: 'Rate-limit fallback chaos probe',
    status: 'failed',
    modelGroup: 'Sonnet',
    modelLabel: 'Sonnet 4.5',
    cost: 0.74,
    durationSec: 112,
    tools: ['terminal', 'chart'],
  },
];

const FACET_CATALOG: {
  group: string;
  field: FacetField;
  options: Omit<ActiveFacet, 'id'>[];
}[] = [
  {
    group: 'Status',
    field: 'status',
    options: [
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Running', value: 'running' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Done', value: 'done' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Needs you', value: 'needs-you' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Failed', value: 'failed' },
    ],
  },
  {
    group: 'Model',
    field: 'model',
    options: [
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'Opus', value: 'Opus' },
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'Sonnet', value: 'Sonnet' },
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'GPT-5', value: 'GPT-5' },
    ],
  },
  {
    group: 'Cost',
    field: 'cost',
    options: [
      { field: 'cost', label: 'Cost', operator: '>', valueLabel: '$0.50', value: 'gt:0.5' },
      { field: 'cost', label: 'Cost', operator: '>', valueLabel: '$1.00', value: 'gt:1.0' },
      { field: 'cost', label: 'Cost', operator: '<', valueLabel: '$0.50', value: 'lt:0.5' },
    ],
  },
  {
    group: 'Tool',
    field: 'tool',
    options: [
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Terminal', value: 'terminal' },
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Database', value: 'database' },
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Shield', value: 'shield' },
    ],
  },
];

const DEFAULT_FACETS: ActiveFacet[] = [
  { id: 'status:running', field: 'status', label: 'Status', operator: 'is', valueLabel: 'Running', value: 'running' },
  { id: 'model:Opus', field: 'model', label: 'Model', operator: 'is', valueLabel: 'Opus', value: 'Opus' },
  { id: 'cost:gt:0.5', field: 'cost', label: 'Cost', operator: '>', valueLabel: '$0.50', value: 'gt:0.5' },
];

function fieldIcon(field: FacetField) {
  switch (field) {
    case 'status':
      return Activity;
    case 'model':
      return Cpu;
    case 'cost':
      return DollarSign;
    case 'tool':
      return Wrench;
  }
}

function matchesFacet(run: AgentRunItem, facet: ActiveFacet): boolean {
  switch (facet.field) {
    case 'status':
      return run.status === facet.value;
    case 'model':
      return run.modelGroup === facet.value;
    case 'cost': {
      const [cmp, raw] = facet.value.split(':');
      const threshold = Number(raw);
      return cmp === 'gt' ? run.cost > threshold : run.cost < threshold;
    }
    case 'tool':
      return run.tools.includes(facet.value as ToolKind);
  }
}

export const FilterFacetBar: React.FC<{ className?: string }> = ({ className }) => {
  const [facets, setFacets] = useState<ActiveFacet[]>(DEFAULT_FACETS);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const toggleFacetOption = (option: Omit<ActiveFacet, 'id'>) => {
    const nextId = `${option.field}:${option.value}`;
    setFacets((prev) => {
      const exactExists = prev.some((f) => f.id === nextId);
      if (exactExists) {
        return prev.filter((f) => f.id !== nextId);
      }
      const withoutSameField = prev.filter((f) => f.field !== option.field);
      return [...withoutSameField, { ...option, id: nextId }];
    });
  };

  const removeFacet = (id: string) => {
    setFacets((prev) => prev.filter((f) => f.id !== id));
  };

  const cycleFacetValue = (facet: ActiveFacet) => {
    const group = FACET_CATALOG.find((g) => g.field === facet.field);
    if (!group) return;
    const currentIdx = group.options.findIndex((o) => o.value === facet.value);
    const nextOption = group.options[(currentIdx + 1) % group.options.length];
    const nextId = `${nextOption.field}:${nextOption.value}`;
    setFacets((prev) =>
      prev.map((f) => (f.id === facet.id ? { ...nextOption, id: nextId } : f))
    );
  };

  const clearAll = () => setFacets([]);
  const resetDefaults = () => setFacets(DEFAULT_FACETS);

  const filteredRuns = useMemo(() => {
    if (facets.length === 0) return AGENT_RUNS;
    return AGENT_RUNS.filter((run) => facets.every((facet) => matchesFacet(run, facet)));
  }, [facets]);

  const isDefaultState =
    facets.length === DEFAULT_FACETS.length &&
    DEFAULT_FACETS.every((d) => facets.some((f) => f.id === d.id));

  return (
    <LayoutGroup id="filter-facet-bar">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Filter Facets
            </span>
            <span className="inline-flex items-center gap-1 text-[11.5px] text-[var(--fg-subtle)]">
              · <AnimatedCount value={filteredRuns.length} className="text-[var(--fg-muted)]" /> of{' '}
              <span className="font-mono-num">{AGENT_RUNS.length}</span> runs
            </span>
          </div>

          <div className="flex items-center gap-1">
            {facets.length > 0 && (
              <Button size="xs" variant="ghost" onClick={clearAll}>
                Clear
              </Button>
            )}
            {!isDefaultState && (
              <Button size="xs" variant="ghost" onClick={resetDefaults}>
                <RotateCcw className="h-3 w-3" />
                Defaults
              </Button>
            )}
          </div>
        </div>

        {/* Single Unified Flat Inset: Facet Strip + Hairline-Divided Run List */}
        <div className="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]">
          {/* Composable Facet Pill Bar */}
          <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-2">
            <AnimatePresence initial={false} mode="popLayout">
              {facets.map((facet) => {
                const Icon = fieldIcon(facet.field);
                return (
                  <motion.div
                    key={facet.id}
                    layout="position"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1, transition: TRANSITION_ENTER }}
                    exit={{ opacity: 0, scale: 0.92, transition: TRANSITION_EXIT }}
                    className="inline-flex h-[26px] items-center overflow-hidden rounded-[7px] bg-[var(--surface)] text-[11.5px] shadow-[var(--shadow-hairline)]"
                  >
                    <span className="inline-flex h-full items-center gap-1 border-r border-[var(--hairline)] px-2 text-[var(--fg-muted)]">
                      <Icon className="h-3 w-3 text-[var(--fg-subtle)]" />
                      <span>{facet.label}</span>
                    </span>

                    <span className="inline-flex h-full items-center border-r border-[var(--hairline)] bg-[var(--surface-subtle)] px-1.5 text-[11px] text-[var(--fg-subtle)]">
                      {facet.operator}
                    </span>

                    <button
                      type="button"
                      onClick={() => cycleFacetValue(facet)}
                      title="Click to cycle value"
                      className="inline-flex h-full cursor-pointer items-center border-r border-[var(--hairline)] px-2 font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-hover)]"
                    >
                      {facet.valueLabel}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFacet(facet.id)}
                      aria-label={`Remove ${facet.label} filter`}
                      className="inline-flex h-full w-6 cursor-pointer items-center justify-center text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* + Filter Popover Trigger */}
            <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
              <PopoverTrigger asChild>
                <Button size="xs" variant="secondary" className="h-[26px] rounded-[7px] px-2">
                  <Plus className="h-3 w-3 text-[var(--fg-subtle)]" />
                  Filter
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" sideOffset={8}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11.5px] font-medium text-[var(--fg)]">
                      Add or toggle facet
                    </span>
                    <span className="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">
                      {facets.length} active
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {FACET_CATALOG.map((group) => {
                      const GroupIcon = fieldIcon(group.field);
                      return (
                        <div key={group.field}>
                          <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-medium text-[var(--fg-subtle)]">
                            <GroupIcon className="h-3 w-3" />
                            <span>{group.group}</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {group.options.map((opt) => {
                              const optionId = `${opt.field}:${opt.value}`;
                              const active = facets.some((f) => f.id === optionId);
                              return (
                                <button
                                  key={optionId}
                                  type="button"
                                  onClick={() => toggleFacetOption(opt)}
                                  className={cn(
                                    'inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] font-medium transition-colors duration-150',
                                    active
                                      ? 'bg-sky-500/12 text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/15 dark:text-sky-300'
                                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                                  )}
                                >
                                  {active && <Check className="h-2.5 w-2.5" />}
                                  <span>
                                    {opt.operator !== 'is' && opt.operator !== 'uses'
                                      ? `${opt.operator} ${opt.valueLabel}`
                                      : opt.valueLabel}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Hairline-Divided Live Filtered Run List (zero nested cards) */}
          <div className="surface-hairline-row flex min-h-[208px] flex-col bg-[var(--surface)]/55">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredRuns.length > 0 ? (
                filteredRuns.map((run, idx) => (
                  <motion.div
                    key={run.id}
                    layout="position"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
                    exit={{ opacity: 0, scale: 0.985, transition: TRANSITION_EXIT }}
                    transition={SPRING_CRISP}
                    className={cn(
                      'flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]/65',
                      idx > 0 && 'surface-hairline-row'
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <StatusPill status={run.status} />
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-medium text-[var(--fg)]">
                          {run.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]">
                          <span className="font-mono-code">{run.code}</span>
                          <span>·</span>
                          <span>{run.modelLabel}</span>
                          <ToolBadgeCluster tools={run.tools} size="xs" />
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 text-[11px]">
                      <span className="font-mono-num text-[var(--fg-subtle)]">
                        {formatDuration(run.durationSec)}
                      </span>
                      <span className="font-mono-num min-w-[42px] text-right font-medium text-[var(--fg)]">
                        {defaultFormatCost(run.cost)}
                      </span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  key="empty-runs"
                  layout="position"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
                  exit={{ opacity: 0, transition: TRANSITION_EXIT }}
                  className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center"
                >
                  <p className="text-[12px] font-medium text-[var(--fg)]">
                    No agent runs match all active facets
                  </p>
                  <p className="mt-1 text-[11.5px] text-[var(--fg-subtle)]">
                    Remove a filter pill or click any value to cycle constraints.
                  </p>
                  <div className="mt-3 flex items-center gap-1.5">
                    <Button size="xs" variant="secondary" onClick={clearAll}>
                      Show all runs
                    </Button>
                    <Button size="xs" variant="ghost" onClick={resetDefaults}>
                      Restore defaults
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
