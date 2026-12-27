import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Play, Terminal } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import type { ToolKind } from '../../foundations/types/agent';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import {
  AnimatedCount,
  Button,
  CopyMorphButton,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

type InspectorTab = 'args' | 'response' | 'schema';

interface ToolCallEntry {
  id: string;
  name: string;
  server: string;
  tool: ToolKind;
  baseLatencyMs: number;
  payloadSize: string;
  args: string;
  response: string;
  schema: string;
}

const TOOL_CALLS: ToolCallEntry[] = [
  {
    id: 'stripe-prices',
    name: 'stripe.prices.list',
    server: 'mcp://stripe-prod',
    tool: 'stripe',
    baseLatencyMs: 142,
    payloadSize: '1.2 KB',
    args: `{
  "product": "prod_annual_pro",
  "active": true,
  "expand": ["data.tiers"],
  "limit": 3
}`,
    response: `{
  "object": "list",
  "has_more": false,
  "data": [
    { "id": "price_1Q9xAnnual", "unit_amount": 7900, "interval": "month" },
    { "id": "price_1Q9xTeam",   "unit_amount": 14900, "interval": "month" }
  ]
}`,
    schema: `{
  "type": "object",
  "required": ["product"],
  "properties": {
    "product": { "type": "string" },
    "active":  { "type": "boolean", "default": true },
    "limit":   { "type": "integer", "maximum": 100 }
  }
}`,
  },
  {
    id: 'pg-query',
    name: 'postgres.query',
    server: 'mcp://analytics-ro',
    tool: 'database',
    baseLatencyMs: 38,
    payloadSize: '640 B',
    args: `{
  "sql": "SELECT org_id, seats, mrr_cents FROM subscriptions WHERE status = $1 LIMIT 5",
  "params": ["active"],
  "read_only": true
}`,
    response: `{
  "rowCount": 2,
  "executionMs": 11.4,
  "rows": [
    { "org_id": "org_acme",  "seats": 30, "mrr_cents": 118300 },
    { "org_id": "org_north", "seats": 18, "mrr_cents": 54000 }
  ]
}`,
    schema: `{
  "type": "object",
  "required": ["sql"],
  "properties": {
    "sql":       { "type": "string" },
    "params":    { "type": "array", "items": { "type": "string" } },
    "read_only": { "type": "boolean", "const": true }
  }
}`,
  },
  {
    id: 'gh-pr',
    name: 'github.create_pr',
    server: 'mcp://github-app',
    tool: 'github',
    baseLatencyMs: 394,
    payloadSize: '1.8 KB',
    args: `{
  "repo": "acme/billing-core",
  "head": "agent/fix-annual-proration",
  "base": "main",
  "title": "Fix annual coupon stacking order",
  "draft": true
}`,
    response: `{
  "number": 1482,
  "state": "open",
  "draft": true,
  "html_url": "https://github.com/acme/billing-core/pull/1482",
  "checks": "pending"
}`,
    schema: `{
  "type": "object",
  "required": ["repo", "head", "base", "title"],
  "properties": {
    "repo":  { "type": "string", "pattern": "^[^/]+/[^/]+$" },
    "head":  { "type": "string" },
    "base":  { "type": "string" },
    "draft": { "type": "boolean", "default": false }
  }
}`,
  },
];

const TABS: { id: InspectorTab; label: string }[] = [
  { id: 'args', label: 'Args' },
  { id: 'response', label: 'Response' },
  { id: 'schema', label: 'Schema' },
];

export const AgentToolInspector: React.FC<{ className?: string }> = ({ className }) => {
  const [selectedId, setSelectedId] = useState<string>(TOOL_CALLS[0].id);
  const [activeTab, setActiveTab] = useState<InspectorTab>('response');
  const [replayingId, setReplayingId] = useState<string | null>(null);
  const [latencies, setLatencies] = useState<Record<string, number>>(() =>
    Object.fromEntries(TOOL_CALLS.map((c) => [c.id, c.baseLatencyMs]))
  );
  const [runCounts, setRunCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(TOOL_CALLS.map((c) => [c.id, 1]))
  );

  const replayTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (replayTimerRef.current !== null) window.clearTimeout(replayTimerRef.current);
    };
  }, []);

  const selectedCall = TOOL_CALLS.find((c) => c.id === selectedId) ?? TOOL_CALLS[0];
  const isReplaying = replayingId === selectedCall.id;
  const currentLatency = latencies[selectedCall.id] ?? selectedCall.baseLatencyMs;
  const currentRuns = runCounts[selectedCall.id] ?? 1;

  const activePayload =
    activeTab === 'args'
      ? selectedCall.args
      : activeTab === 'response'
        ? selectedCall.response
        : selectedCall.schema;

  const handleReplay = () => {
    if (isReplaying) return;
    const target = selectedCall;
    setReplayingId(target.id);
    if (replayTimerRef.current !== null) window.clearTimeout(replayTimerRef.current);

    replayTimerRef.current = window.setTimeout(() => {
      const jitter = Math.round((Math.random() - 0.45) * target.baseLatencyMs * 0.24);
      const freshLatency = Math.max(14, target.baseLatencyMs + jitter);
      setLatencies((prev) => ({ ...prev, [target.id]: freshLatency }));
      setRunCounts((prev) => ({ ...prev, [target.id]: (prev[target.id] ?? 1) + 1 }));
      setReplayingId(null);
    }, 620);
  };

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            MCP Tool Inspector
          </span>
        </div>

        <div className="flex items-center gap-2">
          <StatusPill status={isReplaying ? 'running' : 'done'} />
          <span className="font-mono-num text-[11.5px] text-[var(--fg-muted)]">
            <AnimatedCount value={currentLatency} suffix="ms" />
          </span>
          <Button
            size="xs"
            variant="secondary"
            onClick={handleReplay}
            disabled={isReplaying}
          >
            {isReplaying ? (
              <RaySpinner size={12} className="text-sky-500" />
            ) : (
              <Play className="h-2.5 w-2.5 fill-current" />
            )}
            {isReplaying ? <ShimmerText active>Running…</ShimmerText> : 'Replay call'}
          </Button>
        </div>
      </div>

      {/* Recent Tool Call Selector Strip */}
      <LayoutGroup id="tool-inspector-calls">
        <div
          role="listbox"
          aria-label="Recent tool calls"
          className="mb-3 grid grid-cols-1 gap-1.5 sm:grid-cols-3"
        >
          {TOOL_CALLS.map((call) => {
            const selected = call.id === selectedCall.id;
            const callLatency = latencies[call.id] ?? call.baseLatencyMs;
            const callRunning = replayingId === call.id;

            return (
              <button
                key={call.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => setSelectedId(call.id)}
                className={cn(
                  'relative flex cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  selected
                    ? 'text-[var(--fg)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="tool-call-active-bg"
                    transition={SPRING_CRISP}
                    className="absolute inset-0 rounded-[8px] bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.32)]"
                  />
                )}
                <span className="relative z-10 flex min-w-0 items-center gap-2">
                  <ToolBadgeCluster tools={[call.tool]} size="xs" withTooltips={false} />
                  <span className="font-mono-code truncate text-[11.5px] font-medium">
                    {call.name}
                  </span>
                </span>
                <span className="font-mono-num relative z-10 shrink-0 text-[10.5px] text-[var(--fg-subtle)]">
                  {callRunning ? (
                    <RaySpinner size={11} className="text-sky-500" />
                  ) : (
                    `${callLatency}ms`
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Flat Inset Inspector Panel */}
      <div className="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
        {/* Tabs & Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-3 py-2">
          <LayoutGroup id="tool-inspector-tabs">
            <div
              role="tablist"
              className="inline-flex items-center gap-0.5 rounded-[7px] bg-[var(--surface-muted)] p-[2px]"
            >
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'relative cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none',
                      active
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="tool-inspector-tab-pill"
                        transition={SPRING_CRISP}
                        className="absolute inset-0 rounded-[5px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <div className="flex items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]">
            <span className="font-mono-code hidden sm:inline">{selectedCall.server}</span>
            <span className="font-mono-num">
              {selectedCall.payloadSize} · Run #{currentRuns}
            </span>
            <CopyMorphButton
              text={activePayload}
              label="Copy"
              copiedLabel="Copied"
              size="xs"
            />
          </div>
        </div>

        {/* Payload Body */}
        <div className="relative min-h-[146px] p-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.pre
              key={`${selectedCall.id}-${activeTab}`}
              initial={{ opacity: 0, y: 3 }}
              animate={{
                opacity: isReplaying ? 0.45 : 1,
                y: 0,
                transition: { duration: 0.16, ease: EASE_OUT_FAST },
              }}
              exit={{ opacity: 0, y: -3, transition: { duration: 0.11, ease: EASE_OUT_FAST } }}
              className="font-mono-code overflow-x-auto text-[11.5px] leading-[1.6] text-[var(--fg-muted)]"
            >
              <code>{activePayload}</code>
            </motion.pre>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
