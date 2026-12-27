import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  LayoutGrid,
  GripVertical,
  CheckCircle2,
  Plus,
  X,
  ArrowRight,
} from 'lucide-react';
import type { DelegateAgent, DelegateBoardProps, DelegateTask } from '../../foundations/types/agent';
import { cn, EASE_OUT_FAST, perceptualSpring } from '../../foundations/lib/utils';
import { SpinnerRing, ToolBadgeCluster, defaultFormatCost } from '../../foundations/components/ToolIcons';
import { AnimatedCost, AnimatedCount, FoldPanel, SpringSwitch } from '../../foundations/components/ui/primitives';

const UNASSIGNED_ZONE_ID = '__unassigned__';

export interface StandaloneDelegateBoardProps extends Partial<DelegateBoardProps> {
  unassigned?: DelegateTask[];
  agents?: DelegateAgent[];
  autoAssign?: boolean;
  onAutoAssignChange?: (enabled: boolean) => void;
  onAssignTask?: (taskId: string, agentId: string) => void;
  onUnassignTask?: (taskId: string, agentId: string) => void;
  onAddTask?: (title: string) => void;
  now?: number;
  formatCost?: (amount: number) => string;
  className?: string;
}

const DEFAULT_UNASSIGNED: DelegateTask[] = [
  {
    id: 'u1',
    title: 'Fix flaky checkout test',
    estimatedMin: 6,
    estimatedCost: 0.24,
    tools: ['github', 'terminal'],
  },
  {
    id: 'u2',
    title: 'Summarize churn calls',
    estimatedMin: 8,
    estimatedCost: 0.32,
    tools: ['doc', 'chart'],
  },
  {
    id: 'u3',
    title: 'Update pricing page',
    estimatedMin: 10,
    estimatedCost: 0.45,
    tools: ['code', 'stripe'],
  },
  {
    id: 'u4',
    title: 'Clean up CRM duplicates',
    estimatedMin: 5,
    estimatedCost: 0.14,
    tools: ['crm'],
  },
];

const DEFAULT_DELEGATE_AGENTS: DelegateAgent[] = [
  {
    id: 'researcher',
    name: 'Researcher',
    model: 'Opus 5.5',
    activeTask: {
      id: 'a1',
      title: 'Competitor scan',
      estimatedMin: 9,
      estimatedCost: 0.62,
      tools: ['search'],
    },
    activeRemainingMin: 9,
    queuedTasks: [],
  },
  {
    id: 'writer',
    name: 'Writer',
    model: 'Sonnet 5.5',
    activeTask: {
      id: 'a2',
      title: 'Write release notes',
      estimatedMin: 15,
      estimatedCost: 0.48,
      tools: ['doc'],
    },
    activeRemainingMin: 15,
    queuedTasks: [],
  },
  {
    id: 'coder',
    name: 'Coder',
    model: 'GPT-6 Sui',
    activeTask: {
      id: 'a3',
      title: 'Refactor auth',
      estimatedMin: 12,
      estimatedCost: 0.74,
      tools: ['code'],
    },
    activeRemainingMin: 12,
    queuedTasks: [
      {
        id: 'a4',
        title: 'Upgrade Stripe SDK',
        estimatedMin: 14,
        estimatedCost: 0.52,
        tools: ['stripe'],
      },
    ],
  },
  {
    id: 'ops',
    name: 'Ops',
    model: 'Gemini 3.8 Flash',
    queuedTasks: [],
  },
];

function formatFinishClock(baseNowMs: number, addMinutes: number): string {
  const d = new Date(baseNowMs + addMinutes * 60_000);
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

function getAgentBusyMinutes(agent: DelegateAgent): number {
  const active = agent.activeTask ? (agent.activeRemainingMin ?? agent.activeTask.estimatedMin) : 0;
  const queued = agent.queuedTasks.reduce((sum, t) => sum + t.estimatedMin, 0);
  return active + queued;
}

function getAgentQueueCost(agent: DelegateAgent): number {
  const active = agent.activeTask ? agent.activeTask.estimatedCost : 0;
  const queued = agent.queuedTasks.reduce((sum, t) => sum + t.estimatedCost, 0);
  return active + queued;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

const TaskCardView: React.FC<{
  task: DelegateTask;
  formatCost: (n: number) => string;
  isOverlay?: boolean;
  isDragging?: boolean;
  agents?: DelegateAgent[];
  quickOpen?: boolean;
  onToggleQuick?: () => void;
  onQuickAssign?: (agentId: string) => void;
}> = ({
  task,
  formatCost,
  isOverlay,
  isDragging,
  agents,
  quickOpen,
  onToggleQuick,
  onQuickAssign,
}) => (
  <div
    className={cn(
      'group relative rounded-[9px] bg-[var(--surface)] px-3 py-2.5 transition-shadow duration-150 select-none',
      isOverlay
        ? 'scale-[1.015] cursor-grabbing'
        : isDragging
          ? 'opacity-30'
          : 'cursor-grab shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] active:cursor-grabbing'
    )}
    style={isOverlay ? { boxShadow: 'var(--shadow-drag)' } : undefined}
  >
    <div className="flex items-start gap-1.5">
      <GripVertical className="mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] opacity-40 transition-opacity group-hover:opacity-80" />
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] font-medium leading-snug text-[var(--fg)]">{task.title}</div>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="font-mono-num flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--fg-subtle)]">
            <ToolBadgeCluster tools={task.tools} size="xs" withTooltips={!isOverlay} />
            <span>~{task.estimatedMin}m</span>
            <span>·</span>
            <span>{formatCost(task.estimatedCost)}</span>
          </div>

          {!isOverlay && onToggleQuick && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleQuick();
              }}
              className="inline-flex cursor-pointer items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium text-sky-600 opacity-0 transition-opacity hover:bg-sky-500/10 group-hover:opacity-100 focus:opacity-100 dark:text-sky-400"
            >
              Assign
              <ArrowRight className="h-2.5 w-2.5" />
            </button>
          )}
        </div>
      </div>
    </div>

    <FoldPanel open={Boolean(!isOverlay && quickOpen && agents && onQuickAssign)}>
      {agents && onQuickAssign && (
        <div className="mt-2 flex flex-wrap gap-1 border-t border-[var(--hairline)] pt-2">
          {agents.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAssign(a.id);
              }}
              className="cursor-pointer rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300"
            >
              {a.name}
            </button>
          ))}
        </div>
      )}
    </FoldPanel>
  </div>
);

const DraggableTaskItem: React.FC<{
  task: DelegateTask;
  formatCost: (n: number) => string;
  agents: DelegateAgent[];
  quickOpen: boolean;
  onToggleQuick: () => void;
  onQuickAssign: (agentId: string) => void;
}> = ({ task, formatCost, agents, quickOpen, onToggleQuick, onQuickAssign }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task, sourceAgentId: null as string | null },
  });

  return (
    <motion.div
      ref={setNodeRef}
      layout="position"
      initial={{ opacity: 0, y: -3 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.13 } }}
      transition={{ layout: perceptualSpring(0.46, 0), duration: 0.3, ease: EASE_OUT_FAST }}
      {...listeners}
      {...attributes}
    >
      <TaskCardView
        task={task}
        formatCost={formatCost}
        isDragging={isDragging}
        agents={agents}
        quickOpen={quickOpen}
        onToggleQuick={onToggleQuick}
        onQuickAssign={onQuickAssign}
      />
    </motion.div>
  );
};

const DraggableQueuedPill: React.FC<{
  task: DelegateTask;
  agentId: string;
  onUnassign?: () => void;
}> = ({ task, agentId, onUnassign }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task, sourceAgentId: agentId },
  });

  return (
    <motion.span
      ref={setNodeRef}
      layout="position"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: isDragging ? 0.3 : 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.12 } }}
      transition={{ layout: perceptualSpring(0.44, 0), duration: 0.28, ease: EASE_OUT_FAST }}
      {...listeners}
      {...attributes}
      className="inline-flex cursor-grab items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] transition-colors hover:text-[var(--fg)] active:cursor-grabbing"
    >
      <ToolBadgeCluster tools={task.tools?.slice(0, 1)} size="xs" withTooltips={false} />
      <span>{task.title}</span>
      {onUnassign && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUnassign();
          }}
          className="relative ml-0.5 cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
          aria-label={`Return ${task.title} to unassigned`}
        >
          <X className="h-2.5 w-2.5" />
        </button>
      )}
    </motion.span>
  );
};

const DroppableAgentCard: React.FC<{
  agent: DelegateAgent;
  draggingTask?: DelegateTask;
  draggingSourceAgentId: string | null;
  isActiveDropTarget: boolean;
  now: number;
  formatCost: (n: number) => string;
  onUnassignTask?: (taskId: string, agentId: string) => void;
}> = ({
  agent,
  draggingTask,
  draggingSourceAgentId,
  isActiveDropTarget,
  now,
  formatCost,
  onUnassignTask,
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: agent.id });
  const isDifferentTarget = draggingTask && draggingSourceAgentId !== agent.id;
  const highlighted = Boolean((isOver || isActiveDropTarget) && isDifferentTarget);
  const busyMin = getAgentBusyMinutes(agent);
  const isFree = busyMin === 0;
  const previewBusyMin = draggingTask ? busyMin + draggingTask.estimatedMin : busyMin;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'rounded-[9px] px-3.5 py-2.5 transition-[background-color,box-shadow] duration-150',
        highlighted
          ? 'bg-sky-500/[0.06] shadow-[0_0_0_1.5px_rgba(56,189,248,0.55)] dark:bg-sky-400/[0.09]'
          : 'bg-[var(--surface-subtle)]'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface)] text-[10px] font-semibold tracking-tight text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
            {initialsOf(agent.name)}
          </span>
          <div>
            <div className="text-[12.5px] font-medium leading-tight text-[var(--fg)]">
              {agent.name}
            </div>
            <div className="text-[10.5px] text-[var(--fg-subtle)]">{agent.model}</div>
          </div>
        </div>

        {highlighted && draggingTask ? (
          <span className="font-mono-num inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-2 py-0.5 text-[10.5px] font-medium text-sky-700 dark:text-sky-300">
            +{formatCost(draggingTask.estimatedCost)} · until{' '}
            {formatFinishClock(now, previewBusyMin)}
          </span>
        ) : isFree ? (
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
            Free
          </span>
        ) : (
          <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
            Busy until {formatFinishClock(now, busyMin)}
          </span>
        )}
      </div>

      {(agent.activeTask || agent.queuedTasks.length > 0 || highlighted) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {agent.activeTask && (
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-sky-500/[0.08] px-2 py-1 text-[11px] font-medium text-sky-800 dark:bg-sky-400/12 dark:text-sky-200">
              <SpinnerRing className="h-2.5 w-2.5 text-sky-500" />
              <span>{agent.activeTask.title}</span>
            </span>
          )}

          <AnimatePresence initial={false}>
            {agent.queuedTasks.map((qt) => (
              <DraggableQueuedPill
                key={qt.id}
                task={qt}
                agentId={agent.id}
                onUnassign={onUnassignTask ? () => onUnassignTask(qt.id, agent.id) : undefined}
              />
            ))}
          </AnimatePresence>

          {highlighted && draggingTask && (
            <motion.span
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.14, ease: EASE_OUT_FAST }}
              className="inline-flex items-center gap-1 rounded-[6px] border border-dashed border-sky-400/70 bg-sky-500/[0.07] px-2 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-300"
            >
              + {draggingTask.title}
            </motion.span>
          )}
        </div>
      )}
    </div>
  );
};

export const DelegateBoard: React.FC<StandaloneDelegateBoardProps> = ({
  unassigned: controlledUnassigned = undefined,
  agents: controlledAgents = undefined,
  autoAssign: controlledAutoAssign = undefined,
  onAutoAssignChange,
  onAssignTask,
  onUnassignTask,
  onAddTask,
  now = Date.now(),
  formatCost = defaultFormatCost,
  className,
} = {}) => {
  const isUncontrolled = controlledUnassigned === undefined && controlledAgents === undefined;
  const [internalUnassigned, setInternalUnassigned] = useState<DelegateTask[]>(DEFAULT_UNASSIGNED);
  const [internalAgents, setInternalAgents] = useState<DelegateAgent[]>(DEFAULT_DELEGATE_AGENTS);
  const [internalAutoAssign, setInternalAutoAssign] = useState<boolean>(false);

  const unassigned = controlledUnassigned ?? internalUnassigned;
  const agents = controlledAgents ?? internalAgents;
  const autoAssign = controlledAutoAssign ?? internalAutoAssign;

  const [activeDrag, setActiveDrag] = useState<{
    task: DelegateTask;
    sourceAgentId: string | null;
  } | null>(null);
  const [overZoneId, setOverZoneId] = useState<string | null>(null);
  const [quickAssignTaskId, setQuickAssignTaskId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const effectiveAssignTask = (taskId: string, targetAgentId: string) => {
    if (isUncontrolled) {
      let foundTask = internalUnassigned.find((t) => t.id === taskId);
      let sourceAgentId: string | null = null;
      if (!foundTask) {
        for (const ag of internalAgents) {
          const queued = ag.queuedTasks.find((t) => t.id === taskId);
          if (queued) {
            foundTask = queued;
            sourceAgentId = ag.id;
            break;
          }
        }
      }
      if (foundTask) {
        const task = foundTask;
        if (!sourceAgentId) {
          setInternalUnassigned((prev) => prev.filter((t) => t.id !== taskId));
        }
        setInternalAgents((prev) =>
          prev.map((a) => {
            let nextQueued = a.queuedTasks;
            if (sourceAgentId && a.id === sourceAgentId) {
              nextQueued = nextQueued.filter((t) => t.id !== taskId);
            }
            if (a.id === targetAgentId) {
              if (!a.activeTask) {
                return {
                  ...a,
                  activeTask: task,
                  activeRemainingMin: task.estimatedMin,
                  queuedTasks: nextQueued,
                };
              }
              return { ...a, queuedTasks: [...nextQueued.filter((t) => t.id !== taskId), task] };
            }
            return nextQueued !== a.queuedTasks ? { ...a, queuedTasks: nextQueued } : a;
          })
        );
      }
    }
    onAssignTask?.(taskId, targetAgentId);
  };

  const effectiveUnassignTask =
    isUncontrolled || onUnassignTask
      ? (taskId: string, agentId: string) => {
          if (isUncontrolled) {
            const agent = internalAgents.find((a) => a.id === agentId);
            const task = agent?.queuedTasks.find((t) => t.id === taskId);
            if (task) {
              setInternalAgents((prev) =>
                prev.map((a) =>
                  a.id === agentId
                    ? { ...a, queuedTasks: a.queuedTasks.filter((t) => t.id !== taskId) }
                    : a
                )
              );
              setInternalUnassigned((prev) => [task, ...prev.filter((t) => t.id !== taskId)]);
            }
          }
          onUnassignTask?.(taskId, agentId);
        }
      : undefined;

  const effectiveAddTask =
    isUncontrolled || onAddTask
      ? (taskTitle: string) => {
          if (isUncontrolled) {
            const task: DelegateTask = {
              id: `custom-${Date.now()}`,
              title: taskTitle,
              estimatedMin: 7,
              estimatedCost: 0.25,
              tools: ['sparkle'],
            };
            if (autoAssign && internalAgents.length > 0) {
              const sorted = [...internalAgents].sort(
                (a, b) => getAgentBusyMinutes(a) - getAgentBusyMinutes(b)
              );
              const target = sorted[0];
              setInternalAgents((prev) =>
                prev.map((a) =>
                  a.id !== target.id
                    ? a
                    : !a.activeTask
                      ? { ...a, activeTask: task, activeRemainingMin: task.estimatedMin }
                      : { ...a, queuedTasks: [...a.queuedTasks, task] }
                )
              );
            } else {
              setInternalUnassigned((prev) => [...prev, task]);
            }
          }
          onAddTask?.(taskTitle);
        }
      : undefined;

  const effectiveAutoAssignChange = (enabled: boolean) => {
    if (controlledAutoAssign === undefined) {
      setInternalAutoAssign(enabled);
    }
    onAutoAssignChange?.(enabled);
  };

  const { setNodeRef: setUnassignedDropRef, isOver: isOverUnassigned } = useDroppable({
    id: UNASSIGNED_ZONE_ID,
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const totalQueueCost = useMemo(
    () => agents.reduce((sum, a) => sum + getAgentQueueCost(a), 0),
    [agents]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as
      | { task: DelegateTask; sourceAgentId: string | null }
      | undefined;
    if (data?.task) {
      setActiveDrag(data);
    }
    setQuickAssignTaskId(null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    setOverZoneId(event.over ? String(event.over.id) : null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { over } = event;
    if (over && activeDrag) {
      const targetId = String(over.id);
      if (targetId === UNASSIGNED_ZONE_ID) {
        if (activeDrag.sourceAgentId && effectiveUnassignTask) {
          effectiveUnassignTask(activeDrag.task.id, activeDrag.sourceAgentId);
        }
      } else if (targetId !== activeDrag.sourceAgentId) {
        if (activeDrag.sourceAgentId && effectiveUnassignTask && !isUncontrolled) {
          effectiveUnassignTask(activeDrag.task.id, activeDrag.sourceAgentId);
        }
        effectiveAssignTask(activeDrag.task.id, targetId);
      }
    }
    setActiveDrag(null);
    setOverZoneId(null);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    effectiveAddTask?.(trimmed);
    setNewTaskTitle('');
  };

  const returningToUnassigned = Boolean(
    activeDrag?.sourceAgentId && (isOverUnassigned || overZoneId === UNASSIGNED_ZONE_ID)
  );

  return (
    <LayoutGroup id="delegate-board">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setActiveDrag(null);
          setOverZoneId(null);
        }}
      >
        <div className={cn('surface-frame flex flex-col p-5', className)}>
          {/* Header */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                <LayoutGrid className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
                Delegate
              </span>
              <span className="text-[12px] text-[var(--fg-subtle)]">
                {autoAssign
                  ? 'New tasks route to the first free agent'
                  : 'Drag tasks onto or between agents'}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 select-none">
              <span className="text-[12px] text-[var(--fg-muted)]">Auto</span>
              <SpringSwitch
                checked={autoAssign}
                onCheckedChange={effectiveAutoAssignChange}
                aria-label="Auto assign tasks"
              />
            </div>
          </div>

          {/* Two-Column Board */}
          <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-12">
            {/* Left: Flat Inset Unassigned Drop Zone */}
            <div
              ref={setUnassignedDropRef}
              className={cn(
                'flex flex-col rounded-[10px] p-3 transition-[background-color,box-shadow] duration-150 md:col-span-5',
                returningToUnassigned
                  ? 'bg-sky-500/[0.06] shadow-[0_0_0_1.5px_rgba(56,189,248,0.5)]'
                  : 'bg-[var(--surface-subtle)]'
              )}
            >
              <div className="mb-2.5 flex items-center justify-between px-0.5">
                <span className="text-[11.5px] font-medium text-[var(--fg-muted)]">Unassigned</span>
                <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
                  <AnimatedCount value={unassigned.length} />
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  {unassigned.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.18 }}
                      className="flex flex-1 flex-col items-center justify-center rounded-[8px] border border-dashed border-[var(--hairline-strong)] py-8 text-center"
                    >
                      <CheckCircle2 className="mb-1.5 h-4 w-4 text-emerald-500/80" />
                      <p className="text-[12px] text-[var(--fg-subtle)]">
                        {returningToUnassigned ? 'Drop to unassign' : 'Everything is handed out'}
                      </p>
                    </motion.div>
                  ) : (
                    unassigned.map((task) => (
                      <DraggableTaskItem
                        key={task.id}
                        task={task}
                        formatCost={formatCost}
                        agents={agents}
                        quickOpen={quickAssignTaskId === task.id}
                        onToggleQuick={() =>
                          setQuickAssignTaskId((prev) => (prev === task.id ? null : task.id))
                        }
                        onQuickAssign={(agentId) => {
                          effectiveAssignTask(task.id, agentId);
                          setQuickAssignTaskId(null);
                        }}
                      />
                    ))
                  )}
                </AnimatePresence>
              </div>

              {effectiveAddTask && (
                <form onSubmit={handleAddSubmit} className="mt-2.5 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="+ New task..."
                    className="min-w-0 flex-1 rounded-[7px] bg-[var(--surface)] px-2.5 py-1.5 text-[11.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-sky-500/30"
                  />
                  {newTaskTitle.trim() && (
                    <button
                      type="submit"
                      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                      aria-label="Add task"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  )}
                </form>
              )}
            </div>

            {/* Right: Agents */}
            <div className="flex flex-col md:col-span-7">
              <div className="mb-2.5 flex items-center justify-between px-0.5 text-[11.5px]">
                <span className="font-medium text-[var(--fg-muted)]">Agents</span>
                <span className="font-mono-num text-[var(--fg-subtle)]">
                  <AnimatedCost value={totalQueueCost} /> in queues
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                {agents.map((agent) => (
                  <DroppableAgentCard
                    key={agent.id}
                    agent={agent}
                    draggingTask={activeDrag?.task}
                    draggingSourceAgentId={activeDrag?.sourceAgentId ?? null}
                    isActiveDropTarget={overZoneId === agent.id}
                    now={now}
                    formatCost={formatCost}
                    onUnassignTask={effectiveUnassignTask}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <DragOverlay dropAnimation={{ duration: 190, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
          {activeDrag ? (
            <TaskCardView task={activeDrag.task} formatCost={formatCost} isOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>
    </LayoutGroup>
  );
};
