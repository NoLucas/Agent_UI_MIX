import React from 'react';
import { cva } from 'class-variance-authority';
import { motion } from 'motion/react';
import {
  Search,
  Globe,
  Terminal,
  FileText,
  Table2,
  Presentation,
  Database,
  Mail,
  Shield,
  BarChart3,
  Cpu,
  Code2,
  CreditCard,
  Users,
  MessageSquare,
  GitBranch,
  AlertTriangle,
  Bell,
  Circle,
  Pause,
} from 'lucide-react';
import type { AgentNodeStatus, ToolKind } from '../types/agent';
import { cn, EASE_OUT_FAST } from '../lib/utils';
import { RaySpinner, Tooltip } from './ui/primitives';

/**
 * Whisper-light, optically balanced micro-icons (zero chunky dark boxes)
 */
export const TOOL_META: Record<
  ToolKind,
  { label: string; bg: string; fg: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  github: {
    label: 'GitHub',
    bg: 'bg-zinc-900/7 dark:bg-white/10',
    fg: 'text-zinc-800 dark:text-zinc-200',
    Icon: GitBranch,
  },
  terminal: {
    label: 'Terminal',
    bg: 'bg-zinc-900/7 dark:bg-white/10',
    fg: 'text-zinc-700 dark:text-zinc-300',
    Icon: Terminal,
  },
  search: {
    label: 'Web Search',
    bg: 'bg-sky-500/9 dark:bg-sky-400/14',
    fg: 'text-sky-600 dark:text-sky-400',
    Icon: Search,
  },
  browser: {
    label: 'Browser',
    bg: 'bg-indigo-500/9 dark:bg-indigo-400/14',
    fg: 'text-indigo-600 dark:text-indigo-400',
    Icon: Globe,
  },
  code: {
    label: 'Code',
    bg: 'bg-violet-500/9 dark:bg-violet-400/14',
    fg: 'text-violet-600 dark:text-violet-400',
    Icon: Code2,
  },
  doc: {
    label: 'Docs',
    bg: 'bg-blue-500/9 dark:bg-blue-400/14',
    fg: 'text-blue-600 dark:text-blue-400',
    Icon: FileText,
  },
  sheet: {
    label: 'Sheets',
    bg: 'bg-emerald-500/9 dark:bg-emerald-400/14',
    fg: 'text-emerald-600 dark:text-emerald-400',
    Icon: Table2,
  },
  slides: {
    label: 'Slides',
    bg: 'bg-amber-500/10 dark:bg-amber-400/14',
    fg: 'text-amber-600 dark:text-amber-400',
    Icon: Presentation,
  },
  database: {
    label: 'Postgres',
    bg: 'bg-cyan-500/9 dark:bg-cyan-400/14',
    fg: 'text-cyan-700 dark:text-cyan-400',
    Icon: Database,
  },
  slack: {
    label: 'Slack',
    bg: 'bg-fuchsia-500/9 dark:bg-fuchsia-400/14',
    fg: 'text-fuchsia-600 dark:text-fuchsia-400',
    Icon: MessageSquare,
  },
  mail: {
    label: 'Email',
    bg: 'bg-rose-500/9 dark:bg-rose-400/14',
    fg: 'text-rose-600 dark:text-rose-400',
    Icon: Mail,
  },
  stripe: {
    label: 'Stripe',
    bg: 'bg-indigo-500/10 dark:bg-indigo-400/16',
    fg: 'text-indigo-600 dark:text-indigo-300',
    Icon: CreditCard,
  },
  crm: {
    label: 'CRM',
    bg: 'bg-orange-500/9 dark:bg-orange-400/14',
    fg: 'text-orange-600 dark:text-orange-400',
    Icon: Users,
  },
  shield: {
    label: 'Secrets / Auth',
    bg: 'bg-amber-500/10 dark:bg-amber-400/14',
    fg: 'text-amber-600 dark:text-amber-400',
    Icon: Shield,
  },
  chart: {
    label: 'Analytics',
    bg: 'bg-teal-500/9 dark:bg-teal-400/14',
    fg: 'text-teal-600 dark:text-teal-400',
    Icon: BarChart3,
  },
  sparkle: {
    label: 'Orchestrator',
    bg: 'bg-sky-500/9 dark:bg-sky-400/14',
    fg: 'text-sky-600 dark:text-sky-400',
    Icon: Cpu,
  },
};

export const ToolBadgeCluster: React.FC<{
  tools?: ToolKind[];
  size?: 'xs' | 'sm';
  withTooltips?: boolean;
  className?: string;
}> = ({ tools, size = 'sm', withTooltips = true, className }) => {
  if (!tools || tools.length === 0) return null;
  const boxCls = size === 'xs' ? 'h-[15px] w-[15px] rounded-[4px]' : 'h-[17px] w-[17px] rounded-[5px]';
  const iconCls = size === 'xs' ? 'h-2.5 w-2.5' : 'h-[10.5px] w-[10.5px]';

  return (
    <span className={cn('inline-flex items-center gap-[3px] align-[-3px]', className)}>
      {tools.map((tool, i) => {
        const meta = TOOL_META[tool];
        const Icon = meta.Icon;
        const badge = (
          <span
            key={`${tool}-${i}`}
            className={cn(
              'inline-flex items-center justify-center transition-opacity',
              boxCls,
              meta.bg,
              meta.fg
            )}
          >
            <Icon className={iconCls} />
          </span>
        );

        return withTooltips ? (
          <Tooltip key={`${tool}-${i}`} content={meta.label}>
            {badge}
          </Tooltip>
        ) : (
          badge
        );
      })}
    </span>
  );
};

/**
 * Upgraded to affectUI's 8-ray optical spinner (calm sequential fade, zero dizzy rotation)
 */
export const SpinnerRing: React.FC<{ className?: string }> = ({ className = 'h-3 w-3' }) => (
  <RaySpinner size={14} className={className} />
);

export const AnimatedCheck: React.FC<{ className?: string }> = ({ className = 'h-2.5 w-2.5' }) => (
  <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
    <motion.path
      d="M2.8 7.3L5.6 10.2L11.4 3.8"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0.5 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.24, ease: EASE_OUT_FAST }}
    />
  </svg>
);

/* Feather-light status pills matching affectUI / Linear quiet tone */
const statusPillVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium leading-4 tracking-[-0.01em] select-none whitespace-nowrap transition-colors duration-150',
  {
    variants: {
      status: {
        running: 'bg-sky-500/[0.08] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400',
        done: 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400',
        'needs-you':
          'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
        failed: 'bg-rose-500/[0.1] text-rose-600 dark:bg-rose-400/15 dark:text-rose-400',
        stopped: 'bg-zinc-500/[0.09] text-zinc-600 dark:bg-zinc-400/12 dark:text-zinc-400',
        queued: 'bg-zinc-500/[0.07] text-zinc-500 dark:bg-zinc-400/10 dark:text-zinc-400',
      },
      interactive: {
        true: 'cursor-pointer hover:brightness-95 active:scale-[0.98]',
        false: '',
      },
    },
  }
);

export const StatusPill = React.forwardRef<
  HTMLButtonElement,
  {
    status: AgentNodeStatus;
    interactive?: boolean;
    onClick?: (e: React.MouseEvent) => void;
  }
>(({ status, interactive = false, onClick }, ref) => {
  const icon =
    status === 'running' ? (
      <SpinnerRing className="h-2.5 w-2.5" />
    ) : status === 'done' ? (
      <AnimatedCheck className="h-2.5 w-2.5" />
    ) : status === 'needs-you' ? (
      <Bell className="h-2.5 w-2.5 stroke-[2.1]" />
    ) : status === 'failed' ? (
      <AlertTriangle className="h-2.5 w-2.5 stroke-[2.1]" />
    ) : status === 'stopped' ? (
      <Pause className="h-2.5 w-2.5" />
    ) : (
      <Circle className="h-2 w-2" />
    );

  const label =
    status === 'running'
      ? 'Running'
      : status === 'done'
        ? 'Done'
        : status === 'needs-you'
          ? 'Needs you'
          : status === 'failed'
            ? 'Failed'
            : status === 'stopped'
              ? 'Stopped'
              : 'Queued';

  if (interactive) {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={statusPillVariants({ status, interactive: true })}
      >
        {icon}
        {label}
      </button>
    );
  }

  return (
    <span className={statusPillVariants({ status, interactive: false })}>
      {icon}
      {label}
    </span>
  );
});
StatusPill.displayName = 'StatusPill';

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem.toString().padStart(2, '0')}s`;
}

export function defaultFormatCost(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
