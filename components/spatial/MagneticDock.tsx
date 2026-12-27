import React, { useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Cpu,
  Terminal,
  Code2,
  Database,
  Search,
  Shield,
  Command,
} from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  EXIT_RATIO,
  perceptualSpring,
  useCriticallyDampedValue,
} from '../../foundations/lib/utils';
import { BlurSwapLabel, Kbd, Tooltip } from '../../foundations/components/ui/primitives';

interface DockTool {
  id: string;
  label: string;
  shortcut: string;
  statusLine: string;
  metric: string;
  Icon: React.ComponentType<{ className?: string }>;
  activeTint: string;
  dotColor: string;
}

const DOCK_TOOLS: DockTool[] = [
  {
    id: 'orchestrator',
    label: 'Orchestrator',
    shortcut: '1',
    statusLine: 'Coordinating 3 parallel agent branches',
    metric: '12ms dispatch',
    Icon: Cpu,
    activeTint: 'bg-sky-500/10 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'terminal',
    label: 'Terminal',
    shortcut: '2',
    statusLine: 'pnpm test --filter checkout (42/42 green)',
    metric: 'exit 0',
    Icon: Terminal,
    activeTint: 'bg-zinc-900/8 text-zinc-900 dark:bg-white/12 dark:text-zinc-100',
    dotColor: 'bg-zinc-700 dark:bg-zinc-300',
  },
  {
    id: 'code',
    label: 'Codebase',
    shortcut: '3',
    statusLine: 'Indexed 148 TypeScript modules via AST graph',
    metric: '3 diffs open',
    Icon: Code2,
    activeTint: 'bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400',
    dotColor: 'bg-violet-500',
  },
  {
    id: 'postgres',
    label: 'Postgres',
    shortcut: '4',
    statusLine: 'Read-only sandbox replica connected (us-east-1)',
    metric: '4.2ms p50',
    Icon: Database,
    activeTint: 'bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-400',
    dotColor: 'bg-cyan-500',
  },
  {
    id: 'search',
    label: 'Web Search',
    shortcut: '5',
    statusLine: 'Grounded 6 primary documentation citations',
    metric: '99.4% trust',
    Icon: Search,
    activeTint: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'guardrails',
    label: 'Guardrails',
    shortcut: '6',
    statusLine: 'Policy v2.4 active · destructive writes gated',
    metric: '0 violations',
    Icon: Shield,
    activeTint: 'bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
    dotColor: 'bg-amber-500',
  },
];

const MAGNIFY_DISTANCE = 112;
const BASE_SIZE = 38;
const PEAK_SIZE = 52;
const PEAK_LIFT = -5;

const DOT_SPRING = perceptualSpring(0.24, 0);
const READOUT_ENTER = { duration: 0.18, ease: EASE_OUT_FAST };
const READOUT_EXIT = {
  duration: Number((0.18 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};

interface DockItemProps {
  tool: DockTool;
  pointerX: number | null;
  isActive: boolean;
  onSelect: () => void;
}

const DockItem: React.FC<DockItemProps> = ({ tool, pointerX, isActive, onSelect }) => {
  const slotRef = useRef<HTMLDivElement>(null);

  let proximity = 0;
  if (pointerX !== null && slotRef.current) {
    const bounds = slotRef.current.getBoundingClientRect();
    const center = bounds.x + bounds.width / 2;
    const dist = Math.abs(pointerX - center);
    if (dist < MAGNIFY_DISTANCE) {
      // Smooth raised-cosine proximity curve
      proximity = 0.5 * (1 + Math.cos((dist / MAGNIFY_DISTANCE) * Math.PI));
    }
  }

  const targetSize = BASE_SIZE + (PEAK_SIZE - BASE_SIZE) * proximity;
  const targetLift = PEAK_LIFT * proximity;

  // Daniel Holden exact frame-rate-independent critically damped spring (60Hz/120Hz/240Hz identical)
  const size = useCriticallyDampedValue(targetSize, 0.06, 0.03);
  const liftY = useCriticallyDampedValue(targetLift, 0.06, 0.02);
  const iconScale = 1 + ((size - BASE_SIZE) / (PEAK_SIZE - BASE_SIZE)) * 0.22;

  const Icon = tool.Icon;

  return (
    <div ref={slotRef} className="relative flex flex-col items-center">
      <Tooltip
        side="top"
        content={
          <span className="inline-flex items-center gap-1.5">
            <span>{tool.label}</span>
            <span className="font-mono-code text-[10px] opacity-65">⌘{tool.shortcut}</span>
          </span>
        }
      >
        <button
          type="button"
          onClick={onSelect}
          aria-label={tool.label}
          aria-pressed={isActive}
          style={{
            width: `${size.toFixed(2)}px`,
            height: `${size.toFixed(2)}px`,
            transform: `translate3d(0, ${liftY.toFixed(2)}px, 0)`,
          }}
          className={cn(
            'relative flex shrink-0 cursor-pointer items-center justify-center rounded-[8px] transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.95] will-change-transform',
            isActive
              ? cn(tool.activeTint, 'shadow-[var(--shadow-hairline)]')
              : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
          )}
        >
          <span
            style={{ transform: `scale(${iconScale.toFixed(3)})` }}
            className="flex items-center justify-center"
          >
            <Icon className="h-[17px] w-[17px]" />
          </span>
        </button>
      </Tooltip>

      {/* Active Dot Indicator */}
      <div className="mt-1.5 flex h-1.5 items-center justify-center">
        {isActive && (
          <motion.span
            layoutId="magnetic-dock-active-dot"
            transition={DOT_SPRING}
            className={cn('h-1 w-1 rounded-full', tool.dotColor)}
          />
        )}
      </div>
    </div>
  );
};

export const MagneticDock: React.FC<{ className?: string }> = ({ className }) => {
  const [activeId, setActiveId] = useState<string>('orchestrator');
  const [pointerX, setPointerX] = useState<number | null>(null);

  const activeTool = DOCK_TOOLS.find((t) => t.id === activeId) ?? DOCK_TOOLS[0];
  const ActiveIcon = activeTool.Icon;

  return (
    <LayoutGroup id="magnetic-dock">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Command className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Magnetic Dock
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
            <span className={cn('h-1.5 w-1.5 rounded-full', activeTool.dotColor)} />
            <BlurSwapLabel text={activeTool.label} className="font-medium text-[var(--fg)]" />
            <span className="font-mono-num text-[var(--fg-subtle)]">{activeTool.metric}</span>
          </div>
        </div>

        {/* Serene Interactive Stage (14px frame -> 8px inset) */}
        <div className="flex min-h-[208px] flex-col items-center justify-between rounded-[8px] bg-[var(--surface-subtle)] px-4 py-5 shadow-[var(--shadow-hairline)]">
          {/* Active Tool Context Readout */}
          <div className="w-full max-w-[360px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTool.id}
                initial={{ opacity: 0, y: 3 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: READOUT_ENTER,
                }}
                exit={{
                  opacity: 0,
                  y: -3,
                  transition: READOUT_EXIT,
                }}
                className="flex items-center justify-between gap-3 rounded-[8px] bg-[var(--surface)] px-3 py-2 shadow-[var(--shadow-hairline)]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <ActiveIcon className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" />
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium text-[var(--fg)]">
                      {activeTool.label}
                    </p>
                    <p className="truncate text-[11px] text-[var(--fg-subtle)]">
                      {activeTool.statusLine}
                    </p>
                  </div>
                </div>
                <Kbd className="shrink-0">⌘{activeTool.shortcut}</Kbd>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Elevated Pointer-Proximity Dock Bar (14px outer = 8px icon + 6px inset padding) */}
          <div className="mt-6 flex flex-col items-center">
            <div
              onMouseMove={(e) => setPointerX(e.clientX)}
              onMouseLeave={() => setPointerX(null)}
              role="toolbar"
              aria-label="Agent tools dock"
              className="flex h-[62px] items-end gap-2 rounded-[14px] bg-[var(--surface-elevated)] px-2.5 pt-2 pb-1.5 shadow-[var(--shadow-floating)]"
            >
              {DOCK_TOOLS.map((tool) => (
                <DockItem
                  key={tool.id}
                  tool={tool}
                  pointerX={pointerX}
                  isActive={tool.id === activeId}
                  onSelect={() => setActiveId(tool.id)}
                />
              ))}
            </div>

            <p className="mt-3 text-[11px] text-[var(--fg-subtle)]">
              Glide horizontally across icons to magnify · Click to switch active tool
            </p>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
