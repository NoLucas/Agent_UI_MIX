import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { ChevronRight, ListTree, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST } from '../../foundations/lib/utils';
import {
  AnimatedCount,
  Button,
  DrawCheckCircle,
  FoldPanel,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';
import { ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import type { ToolKind } from '../../foundations/types/agent';

interface SubtaskNode {
  id: string;
  title: string;
  agent: string;
  tools?: ToolKind[];
  spawnStep: number;
  completeStep: number;
  children?: SubtaskNode[];
}

const SUBTASK_TREE: SubtaskNode[] = [
  {
    id: 't-audit',
    title: 'Audit checkout p99 latency spike',
    agent: 'Planner',
    tools: ['chart'],
    spawnStep: 0,
    completeStep: 5,
    children: [
      {
        id: 't-redis',
        title: 'Profile Redis session lookup cache',
        agent: 'Profiler',
        tools: ['database'],
        spawnStep: 1,
        completeStep: 2,
      },
      {
        id: 't-webhook',
        title: 'Trace payment webhook retries',
        agent: 'Tracer',
        tools: ['stripe'],
        spawnStep: 2,
        completeStep: 5,
        children: [
          {
            id: 't-locks',
            title: 'Inspect idempotency key row locks',
            agent: 'DB Agent',
            tools: ['database'],
            spawnStep: 3,
            completeStep: 4,
          },
          {
            id: 't-timeout',
            title: 'Verify Stripe client timeout ceiling',
            agent: 'API Agent',
            tools: ['code'],
            spawnStep: 3,
            completeStep: 5,
          },
        ],
      },
    ],
  },
  {
    id: 't-patch',
    title: 'Ship pool keepalive & verify load',
    agent: 'Coder',
    tools: ['github'],
    spawnStep: 1,
    completeStep: 7,
    children: [
      {
        id: 't-keepalive',
        title: 'Add HTTP keepalive to payment pool',
        agent: 'Coder',
        tools: ['code'],
        spawnStep: 4,
        completeStep: 6,
      },
      {
        id: 't-loadtest',
        title: 'Run 500 RPS synthetic replay check',
        agent: 'QA Agent',
        tools: ['terminal'],
        spawnStep: 5,
        completeStep: 7,
      },
    ],
  },
];

const MAX_STEP = 7;

function collectDescendantIds(node: SubtaskNode, step: number): string[] {
  const ids: string[] = [node.id];
  if (node.children) {
    for (const child of node.children) {
      if (child.spawnStep <= step) {
        ids.push(...collectDescendantIds(child, step));
      }
    }
  }
  return ids;
}

function getLeafRollup(
  node: SubtaskNode,
  step: number,
  manualDone: Record<string, boolean>
): { done: number; total: number } {
  const visibleChildren = (node.children ?? []).filter((c) => c.spawnStep <= step);
  if (visibleChildren.length === 0) {
    const isDone = manualDone[node.id] ?? step >= node.completeStep;
    return { done: isDone ? 1 : 0, total: 1 };
  }
  return visibleChildren.reduce(
    (acc, child) => {
      const sub = getLeafRollup(child, step, manualDone);
      return { done: acc.done + sub.done, total: acc.total + sub.total };
    },
    { done: 0, total: 0 }
  );
}

interface SubtaskRowProps {
  node: SubtaskNode;
  depth: number;
  step: number;
  isPlaying: boolean;
  manualDone: Record<string, boolean>;
  collapsed: Record<string, boolean>;
  onToggleDone: (node: SubtaskNode) => void;
  onToggleCollapse: (id: string) => void;
}

const SubtaskRow: React.FC<SubtaskRowProps> = ({
  node,
  depth,
  step,
  isPlaying,
  manualDone,
  collapsed,
  onToggleDone,
  onToggleCollapse,
}) => {
  const visibleChildren = (node.children ?? []).filter((c) => c.spawnStep <= step);
  const hasVisibleChildren = visibleChildren.length > 0;
  const isCollapsed = collapsed[node.id] ?? false;

  const rollup = getLeafRollup(node, step, manualDone);
  const isDone = hasVisibleChildren
    ? rollup.done === rollup.total
    : (manualDone[node.id] ?? step >= node.completeStep);
  const isRunning = !isDone && isPlaying && step >= node.spawnStep && step < node.completeStep;

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: -3 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
    >
      <div
        className={cn(
          'group flex items-center justify-between gap-2 rounded-[8px] px-2 py-2 transition-colors duration-150 hover:bg-[var(--surface-hover)]',
          depth === 0 && 'py-2.5'
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {hasVisibleChildren ? (
            <button
              type="button"
              onClick={() => onToggleCollapse(node.id)}
              aria-label={isCollapsed ? 'Expand subtasks' : 'Collapse subtasks'}
              className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
            >
              <motion.span
                animate={{ rotate: isCollapsed ? 0 : 90 }}
                transition={{ duration: 0.16, ease: EASE_OUT_FAST }}
                className="inline-flex"
              >
                <ChevronRight className="h-3 w-3" />
              </motion.span>
            </button>
          ) : (
            <span className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}

          {/* Self-drawing check circle or 8-ray optical spinner */}
          <button
            type="button"
            onClick={() => onToggleDone(node)}
            aria-label={`Toggle ${node.title}`}
            className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
          >
            {isRunning ? (
              <RaySpinner size={14} className="text-sky-500" />
            ) : (
              <DrawCheckCircle
                checked={isDone}
                size={15}
                className={isDone ? 'bg-emerald-500 dark:bg-emerald-500' : undefined}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleDone(node)}
            className={cn(
              'truncate cursor-pointer text-left text-[12px] transition-colors',
              depth === 0 ? 'font-medium' : 'font-normal',
              isDone ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
            )}
          >
            {isRunning ? (
              <ShimmerText active>{node.title}</ShimmerText>
            ) : (
              <span className="ui-strike-line" data-done={isDone ? 'true' : 'false'}>
                {node.title}
              </span>
            )}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[10.5px] text-[var(--fg-subtle)] sm:inline">
            {node.agent}
          </span>
          {node.tools && <ToolBadgeCluster tools={node.tools} size="xs" />}
          {hasVisibleChildren && (
            <span
              className={cn(
                'font-mono-num rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                isDone
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
              )}
            >
              {rollup.done}/{rollup.total}
            </span>
          )}
        </div>
      </div>

      {/* Zero-measure Shadow-Safe FoldPanel for nested subtasks */}
      <FoldPanel open={hasVisibleChildren && !isCollapsed}>
        <div className="ml-4 border-l border-[var(--hairline)] pl-3">
          {visibleChildren.map((child) => (
            <SubtaskRow
              key={child.id}
              node={child}
              depth={depth + 1}
              step={step}
              isPlaying={isPlaying}
              manualDone={manualDone}
              collapsed={collapsed}
              onToggleDone={onToggleDone}
              onToggleCollapse={onToggleCollapse}
            />
          ))}
        </div>
      </FoldPanel>
    </motion.div>
  );
};

export const AgentSubtaskQueue: React.FC<{ className?: string }> = ({ className }) => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [manualDone, setManualDone] = useState<Record<string, boolean>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isPlaying) return;
    if (step >= MAX_STEP) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStep((s) => Math.min(MAX_STEP, s + 1));
    }, 820);
    return () => window.clearTimeout(timer);
  }, [step, isPlaying]);

  const visibleRoots = useMemo(
    () => SUBTASK_TREE.filter((root) => root.spawnStep <= step),
    [step]
  );

  const totals = useMemo(() => {
    return visibleRoots.reduce(
      (acc, root) => {
        const sub = getLeafRollup(root, step, manualDone);
        return { done: acc.done + sub.done, total: acc.total + sub.total };
      },
      { done: 0, total: 0 }
    );
  }, [visibleRoots, step, manualDone]);

  const pct = totals.total === 0 ? 0 : Math.round((totals.done / totals.total) * 100);

  const handleToggleDone = (node: SubtaskNode) => {
    setIsPlaying(false);
    const rollup = getLeafRollup(node, step, manualDone);
    const currentlyDone = rollup.done === rollup.total;
    const nextValue = !currentlyDone;
    const affectedIds = collectDescendantIds(node, step);
    setManualDone((prev) => {
      const next = { ...prev };
      for (const id of affectedIds) {
        next[id] = nextValue;
      }
      return next;
    });
  };

  const handleToggleCollapse = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleReplay = () => {
    setManualDone({});
    setCollapsed({});
    setStep(0);
    setIsPlaying(true);
  };

  return (
    <LayoutGroup id="agent-subtask-queue">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListTree className="h-3.5 w-3.5 text-sky-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Subtask Queue
            </span>
            <span className="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
              · <AnimatedCount value={totals.done} />/<AnimatedCount value={totals.total} /> done
            </span>
          </div>

          <Button size="xs" variant="ghost" onClick={handleReplay}>
            <RotateCcw className="h-3 w-3" />
            Replay
          </Button>
        </div>

        {/* Live Rollup Progress Hairline */}
        <div className="mb-3 flex items-center gap-2.5">
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <motion.div
              initial={false}
              animate={{ scaleX: pct / 100 }}
              transition={{ duration: 0.32, ease: EASE_OUT_FAST }}
              className={cn(
                'h-full origin-left rounded-full transition-colors duration-200',
                pct === 100 ? 'bg-emerald-500' : 'bg-sky-500'
              )}
            />
          </div>
          <span className="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">
            <AnimatedCount value={pct} suffix="%" />
          </span>
        </div>

        {/* Flat Hairline-Divided Recursive Task Tree (zero nested cards) */}
        <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
          {visibleRoots.map((root) => (
            <div key={root.id} className="py-1">
              <SubtaskRow
                node={root}
                depth={0}
                step={step}
                isPlaying={isPlaying}
                manualDone={manualDone}
                collapsed={collapsed}
                onToggleDone={handleToggleDone}
                onToggleCollapse={handleToggleCollapse}
              />
            </div>
          ))}
        </div>
      </div>
    </LayoutGroup>
  );
};
