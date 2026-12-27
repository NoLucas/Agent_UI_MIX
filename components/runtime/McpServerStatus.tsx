import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Plug, RefreshCw, Wrench } from 'lucide-react';
import { cn, EASE_OUT_FAST } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  AnimatedCount,
  Button,
  CopyMorphButton,
  DrawCheckCircle,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RaySpinner,
  ShimmerText,
  SpringSwitch,
  Tooltip,
} from '../../foundations/components/ui/primitives';

type ServerHealth = 'connected' | 'degraded' | 'reconnecting' | 'reconnected';

interface McpServer {
  id: string;
  name: string;
  transport: string;
  endpoint: string;
  baseLatencyMs: number;
  latencyMs: number;
  toolCount: number;
  sampleTools: string[];
  enabled: boolean;
  health: ServerHealth;
}

const INITIAL_SERVERS: McpServer[] = [
  {
    id: 'github',
    name: 'GitHub',
    transport: 'stdio · v2.4',
    endpoint: 'mcp.github.local',
    baseLatencyMs: 42,
    latencyMs: 42,
    toolCount: 14,
    sampleTools: ['list_pull_requests', 'get_file_contents', 'create_review', 'search_code'],
    enabled: true,
    health: 'connected',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    transport: 'sse · v1.9',
    endpoint: 'mcp.stripe.com/sse',
    baseLatencyMs: 68,
    latencyMs: 68,
    toolCount: 9,
    sampleTools: ['list_invoices', 'retrieve_subscription', 'create_credit_note'],
    enabled: true,
    health: 'connected',
  },
  {
    id: 'postgres',
    name: 'Postgres',
    transport: 'stdio · ro',
    endpoint: 'pg-prod-ro:5432',
    baseLatencyMs: 19,
    latencyMs: 19,
    toolCount: 6,
    sampleTools: ['query_readonly', 'describe_schema', 'explain_analyze'],
    enabled: true,
    health: 'connected',
  },
  {
    id: 'linear',
    name: 'Linear',
    transport: 'sse · v1.6',
    endpoint: 'mcp.linear.app/sse',
    baseLatencyMs: 52,
    latencyMs: 184,
    toolCount: 11,
    sampleTools: ['list_issues', 'update_cycle', 'create_comment', 'search_projects'],
    enabled: true,
    health: 'degraded',
  },
];

export const McpServerStatus: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [servers, setServers] = useState<McpServer[]>(INITIAL_SERVERS);
  const timersRef = useRef<Map<string, number[]>>(new Map());
  const tickRef = useRef(0);

  const clearServerTimers = (id: string) => {
    const ids = timersRef.current.get(id);
    if (!ids) return;
    ids.forEach((timerId) => window.clearTimeout(timerId));
    timersRef.current.delete(id);
  };

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((ids) => ids.forEach((timerId) => window.clearTimeout(timerId)));
      map.clear();
    };
  }, []);

  useEffect(() => {
    if (!viewportActive) return;
    const interval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      tickRef.current += 1;
      const tick = tickRef.current;
      setServers((prev) =>
        prev.map((srv, idx) => {
          if (!srv.enabled || srv.health === 'reconnecting') return srv;
          const wave = ((tick + idx * 3) % 5) - 2;
          const anchor = srv.health === 'degraded' ? 178 : srv.baseLatencyMs;
          const nextLatency = Math.max(11, anchor + wave * (srv.health === 'degraded' ? 6 : 2));
          return { ...srv, latencyMs: nextLatency };
        })
      );
    }, 2400);

    return () => window.clearInterval(interval);
  }, [viewportActive]);

  const reconnectServer = (id: string) => {
    clearServerTimers(id);
    setServers((prev) =>
      prev.map((srv) =>
        srv.id === id ? { ...srv, enabled: true, health: 'reconnecting' } : srv
      )
    );

    const t1 = window.setTimeout(() => {
      setServers((prev) =>
        prev.map((srv) =>
          srv.id === id
            ? {
                ...srv,
                health: 'reconnected',
                latencyMs: Math.max(12, srv.baseLatencyMs - 2),
              }
            : srv
        )
      );
    }, 920);

    const t2 = window.setTimeout(() => {
      setServers((prev) =>
        prev.map((srv) =>
          srv.id === id && srv.health === 'reconnected'
            ? { ...srv, health: 'connected', latencyMs: srv.baseLatencyMs }
            : srv
        )
      );
      timersRef.current.delete(id);
    }, 2350);

    timersRef.current.set(id, [t1, t2]);
  };

  const toggleServer = (id: string, checked: boolean) => {
    clearServerTimers(id);
    if (!checked) {
      setServers((prev) =>
        prev.map((srv) =>
          srv.id === id ? { ...srv, enabled: false, health: 'connected' } : srv
        )
      );
      return;
    }
    reconnectServer(id);
  };

  const enabledServers = servers.filter((s) => s.enabled);
  const exposedTools = enabledServers.reduce(
    (sum, s) => sum + (s.health === 'reconnecting' ? 0 : s.toolCount),
    0
  );
  const hasDegraded = servers.some((s) => s.enabled && s.health === 'degraded');

  return (
    <LayoutGroup id="mcp-server-status">
      <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Plug className="h-3.5 w-3.5 text-sky-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              MCP Server Status
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              · <AnimatedCount value={enabledServers.length} suffix={`/${servers.length} online`} />
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-mono-num inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2.5px] text-[10.5px] text-[var(--fg-muted)]">
              <Wrench className="h-2.5 w-2.5 text-[var(--fg-subtle)]" />
              <AnimatedCount value={exposedTools} suffix=" tools" />
            </span>

            {hasDegraded && (
              <Button
                size="xs"
                variant="amber"
                onClick={() => {
                  servers
                    .filter((s) => s.enabled && s.health === 'degraded')
                    .forEach((s) => reconnectServer(s.id));
                }}
              >
                <RefreshCw className="h-2.5 w-2.5" />
                Heal degraded
              </Button>
            )}
          </div>
        </div>

        {/* Hairline-Divided Server Rows (zero nested cards, zero repetitive colored icon tiles) */}
        <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
          {servers.map((server) => {
            const isReconnecting = server.enabled && server.health === 'reconnecting';
            const isReconnected = server.enabled && server.health === 'reconnected';
            const isDegraded = server.enabled && server.health === 'degraded';

            const statusKey = !server.enabled
              ? 'disabled'
              : isReconnecting
                ? 'reconnecting'
                : isReconnected
                  ? 'reconnected'
                  : isDegraded
                    ? 'degraded'
                    : 'connected';

            return (
              <div
                key={server.id}
                className="flex flex-col gap-2.5 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Server Identity */}
                <div
                  className={cn(
                    'min-w-0 flex-1 transition-opacity duration-150',
                    !server.enabled && 'opacity-45'
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                      {server.name}
                    </span>

                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={statusKey}
                        initial={{ opacity: 0, y: 2 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.15, ease: EASE_OUT_FAST },
                        }}
                        exit={{
                          opacity: 0,
                          y: -2,
                          transition: { duration: 0.1, ease: EASE_OUT_FAST },
                        }}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium whitespace-nowrap',
                          !server.enabled
                            ? 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                            : isReconnecting
                              ? 'bg-sky-500/[0.09] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400'
                              : isReconnected
                                ? 'bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                                : isDegraded
                                  ? 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'bg-emerald-500/[0.08] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                        )}
                      >
                        {isReconnecting ? (
                          <RaySpinner size={10} />
                        ) : isReconnected ? (
                          <DrawCheckCircle
                            checked
                            size={11}
                            className="bg-emerald-500 dark:bg-emerald-500"
                          />
                        ) : (
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              !server.enabled
                                ? 'bg-zinc-400'
                                : isDegraded
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                            )}
                          />
                        )}
                        {isReconnecting ? (
                          <ShimmerText active>Reconnecting</ShimmerText>
                        ) : !server.enabled ? (
                          'Disabled'
                        ) : isReconnected ? (
                          'Synced'
                        ) : isDegraded ? (
                          'High latency'
                        ) : (
                          'Connected'
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
                    <span className="font-mono-code truncate">{server.endpoint}</span>
                    <span>·</span>
                    <span className="font-mono-code">{server.transport}</span>
                  </div>
                </div>

                {/* Metrics & Controls */}
                <div className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
                  <div className="flex items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className={cn(
                            'font-mono-num inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-[3px] text-[11px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                            !server.enabled && 'opacity-50'
                          )}
                        >
                          <span>{server.toolCount}</span>
                          <span className="text-[var(--fg-subtle)]">tools</span>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent align="end">
                        <div className="mb-1.5 flex items-center justify-between text-[11px]">
                          <span className="font-medium text-[var(--fg)]">
                            {server.name} schema
                          </span>
                          <span className="font-mono-num text-[var(--fg-subtle)]">
                            {server.toolCount} total
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          {server.sampleTools.map((tool) => (
                            <div
                              key={tool}
                              className="flex items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-1"
                            >
                              <span className="font-mono-code text-[10.5px] text-[var(--fg-muted)]">
                                {tool}()
                              </span>
                              <CopyMorphButton text={`${server.id}.${tool}()`} size="xs" />
                            </div>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>

                    <div className="font-mono-num w-[50px] text-right text-[11.5px]">
                      {!server.enabled ? (
                        <span className="text-[var(--fg-subtle)]">—</span>
                      ) : isReconnecting ? (
                        <span className="text-[var(--fg-subtle)]">···</span>
                      ) : (
                        <span
                          className={cn(
                            'font-medium',
                            isDegraded
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-[var(--fg)]'
                          )}
                        >
                          <AnimatedCount value={server.latencyMs} suffix="ms" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Tooltip content={`Reconnect ${server.name}`}>
                      <Button
                        size="xs"
                        variant={isDegraded ? 'amber' : 'secondary'}
                        disabled={!server.enabled || isReconnecting}
                        onClick={() => reconnectServer(server.id)}
                      >
                        {isReconnecting ? (
                          <RaySpinner size={11} className="text-sky-500" />
                        ) : (
                          <RefreshCw className="h-2.5 w-2.5" />
                        )}
                        Reconnect
                      </Button>
                    </Tooltip>

                    <SpringSwitch
                      checked={server.enabled}
                      onCheckedChange={(checked) => toggleServer(server.id, checked)}
                      aria-label={`Enable ${server.name} MCP server`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
};
