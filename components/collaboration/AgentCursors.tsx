import React, { useEffect, useRef, useState } from 'react';
import { MousePointer2, Pause, Play } from 'lucide-react';
import { cn, useOlaPoint } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { Button } from '../../foundations/components/ui/primitives';

interface AgentCursorSpec {
  id: string;
  name: string;
  action: string;
  color: string;
  pillBg: string;
  borderTint: string;
  waypoints: { x: number; y: number; blockId: string }[];
}

const AGENTS: AgentCursorSpec[] = [
  {
    id: 'designer',
    name: 'Designer',
    action: 'Tuning spacing',
    color: '#0ea5e9',
    pillBg: 'bg-sky-500',
    borderTint: 'border-sky-500/45 bg-sky-500/[0.03]',
    waypoints: [
      { x: 18, y: 24, blockId: 'hero' },
      { x: 56, y: 28, blockId: 'hero' },
      { x: 38, y: 68, blockId: 'tier-pro' },
      { x: 50, y: 60, blockId: 'tier-pro' },
    ],
  },
  {
    id: 'writer',
    name: 'Copywriter',
    action: 'Polishing copy',
    color: '#8b5cf6',
    pillBg: 'bg-violet-500',
    borderTint: 'border-violet-500/45 bg-violet-500/[0.03]',
    waypoints: [
      { x: 68, y: 30, blockId: 'hero' },
      { x: 74, y: 66, blockId: 'tier-ent' },
      { x: 66, y: 74, blockId: 'tier-ent' },
      { x: 36, y: 28, blockId: 'hero' },
    ],
  },
  {
    id: 'qa',
    name: 'QA',
    action: 'Checking contrast',
    color: '#10b981',
    pillBg: 'bg-emerald-500',
    borderTint: 'border-emerald-500/45 bg-emerald-500/[0.03]',
    waypoints: [
      { x: 16, y: 70, blockId: 'tier-free' },
      { x: 46, y: 72, blockId: 'tier-pro' },
      { x: 80, y: 64, blockId: 'tier-ent' },
      { x: 24, y: 66, blockId: 'tier-free' },
    ],
  },
];

const BLOCKS = [
  {
    id: 'hero',
    title: 'Simple, predictable pricing',
    body: 'Start free, scale when your team grows.',
    span: 'col-span-3',
  },
  { id: 'tier-free', title: 'Free', body: '$0 / mo · 3 agents', span: 'col-span-1' },
  { id: 'tier-pro', title: 'Pro', body: '$79 / mo · Unlimited', span: 'col-span-1' },
  { id: 'tier-ent', title: 'Enterprise', body: 'Custom · SSO & Audit', span: 'col-span-1' },
];

const WAYPOINT_COUNT = 4;

/**
 * C¹ velocity-preserving Hermite cursor (franciscop/ola via useOlaPoint).
 * Mid-flight target changes carry current velocity smoothly into the new curve
 * with zero spring bounce or directional kink.
 */
const OlaCursor: React.FC<{
  agent: AgentCursorSpec;
  targetX: number;
  targetY: number;
  durationMs?: number;
}> = ({ agent, targetX, targetY, durationMs = 1080 }) => {
  const pt = useOlaPoint(targetX, targetY, durationMs);

  return (
    <div
      style={{
        transform: `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0)`,
      }}
      className="pointer-events-none absolute top-0 left-0 z-20 will-change-transform"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 18 18"
        fill="none"
        className="-translate-x-1 -translate-y-1"
      >
        <path
          d="M2.5 2L7.4 15.2L9.8 9.9L15.2 7.5L2.5 2Z"
          fill={agent.color}
          stroke="white"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={cn(
          'ml-2.5 -mt-1 inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[2px] text-[10px] font-medium text-white whitespace-nowrap',
          agent.pillBg
        )}
      >
        <span>{agent.name}</span>
        <span className="opacity-75">· {agent.action}</span>
      </span>
    </div>
  );
};

export const AgentCursors: React.FC<{ className?: string }> = ({ className }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, yieldToUser, resumeAutoPlay } = useAutoPlayState(wrapRef);

  const [step, setStep] = useState(0);
  const [manualTarget, setManualTarget] = useState<{ x: number; y: number; blockId: string } | null>(
    null
  );
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ w: 520, h: 210 });

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    const update = () => {
      const nextW = el.clientWidth;
      const nextH = el.clientHeight;
      if (nextW > 0 && nextH > 0) {
        setCanvasSize((prev) =>
          Math.abs(prev.w - nextW) > 2 || Math.abs(prev.h - nextH) > 2
            ? { w: nextW, h: nextH }
            : prev
        );
      }
    };

    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;

    const beatDelay = step === WAYPOINT_COUNT - 1 ? 3200 : 2600;
    const timer = window.setTimeout(() => {
      setManualTarget(null);
      setStep((s) => (s + 1) % WAYPOINT_COUNT);
    }, beatDelay);

    return () => window.clearTimeout(timer);
  }, [active, step]);

  const handleTogglePlay = () => {
    if (active) {
      yieldToUser();
    } else {
      setManualTarget(null);
      resumeAutoPlay();
    }
  };

  const handleBlockClick = (blockId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    yieldToUser();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const xPct = Math.max(6, Math.min(86, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(10, Math.min(84, ((e.clientY - rect.top) / rect.height) * 100));
    setManualTarget({ x: xPct, y: yPct, blockId });
  };

  const activeBlockByAgent: Record<string, AgentCursorSpec> = {};
  for (const agent of AGENTS) {
    const wp = agent.id === 'designer' && manualTarget ? manualTarget : agent.waypoints[step];
    activeBlockByAgent[wp.blockId] = agent;
  }

  return (
    <div
      ref={wrapRef}
      data-self-autoplay="true"
      onPointerDown={yieldToUser}
      className={cn('surface-frame flex flex-col p-5', className)}
    >
      {/* Header */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MousePointer2 className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Agent Cursors
          </span>
          <span className="text-[11.5px] text-[var(--fg-subtle)]">
            · 3 live · click a block to steer
          </span>
        </div>

        <Button
          size="xs"
          variant="ghost"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleTogglePlay}
        >
          {active ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {active ? 'Pause' : 'Play'}
        </Button>
      </div>

      {/* Flat Inset Multi-Agent Canvas */}
      <div
        ref={canvasRef}
        className="surface-inset relative h-[212px] overflow-hidden rounded-[10px] p-3.5"
      >
        <div className="grid h-full grid-cols-3 gap-2">
          {BLOCKS.map((b) => {
            const editor = activeBlockByAgent[b.id];
            return (
              <button
                key={b.id}
                type="button"
                onClick={(e) => handleBlockClick(b.id, e)}
                className={cn(
                  'flex cursor-pointer flex-col justify-center rounded-[8px] border px-3 py-2.5 text-left transition-[border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  b.span,
                  editor
                    ? editor.borderTint
                    : 'border-[var(--hairline)] bg-[var(--surface)]/75 hover:border-[var(--hairline-strong)]'
                )}
              >
                <div className="text-[12px] font-medium text-[var(--fg)]">{b.title}</div>
                <div className="mt-0.5 text-[11px] text-[var(--fg-subtle)]">{b.body}</div>
              </button>
            );
          })}
        </div>

        {AGENTS.map((agent, idx) => {
          const wp =
            agent.id === 'designer' && manualTarget ? manualTarget : agent.waypoints[step];
          return (
            <OlaCursor
              key={agent.id}
              agent={agent}
              targetX={(wp.x / 100) * canvasSize.w}
              targetY={(wp.y / 100) * canvasSize.h}
              durationMs={agent.id === 'designer' && manualTarget ? 760 : 1050 + idx * 140}
            />
          );
        })}
      </div>
    </div>
  );
};
