import { For, Show, createMemo, createSignal, onCleanup, onMount, type Component } from 'solid-js';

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
  { id: 'github', name: 'GitHub', transport: 'stdio · v2.4', endpoint: 'mcp.github.local', baseLatencyMs: 42, latencyMs: 42, toolCount: 14, sampleTools: ['list_pull_requests', 'get_file_contents', 'create_review', 'search_code'], enabled: true, health: 'connected' },
  { id: 'stripe', name: 'Stripe', transport: 'sse · v1.9', endpoint: 'mcp.stripe.com/sse', baseLatencyMs: 68, latencyMs: 68, toolCount: 9, sampleTools: ['list_invoices', 'retrieve_subscription', 'create_credit_note'], enabled: true, health: 'connected' },
  { id: 'postgres', name: 'Postgres', transport: 'stdio · ro', endpoint: 'pg-prod-ro:5432', baseLatencyMs: 19, latencyMs: 19, toolCount: 6, sampleTools: ['query_readonly', 'describe_schema', 'explain_analyze'], enabled: true, health: 'connected' },
  { id: 'linear', name: 'Linear', transport: 'sse · v1.6', endpoint: 'mcp.linear.app/sse', baseLatencyMs: 52, latencyMs: 184, toolCount: 11, sampleTools: ['list_issues', 'update_cycle', 'create_comment', 'search_projects'], enabled: true, health: 'degraded' },
];

export const McpServerStatus: Component<{ class?: string }> = (props) => {
  const [servers, setServers] = createSignal<McpServer[]>(INITIAL_SERVERS.map((s) => ({ ...s })));
  const [openSchemaId, setOpenSchemaId] = createSignal<string | null>(null);
  const [copiedKey, setCopiedKey] = createSignal<string | null>(null);

  const timers = new Map<string, number[]>();
  let copyTimer: number | undefined;
  let tick = 0;

  const clearServerTimers = (id: string) => {
    const ids = timers.get(id);
    if (!ids) return;
    ids.forEach((t) => window.clearTimeout(t));
    timers.delete(id);
  };

  onMount(() => {
    const interval = window.setInterval(() => {
      tick += 1;
      setServers((prev) =>
        prev.map((srv, idx) => {
          if (!srv.enabled || srv.health === 'reconnecting') return srv;
          const wave = ((tick + idx * 3) % 5) - 2;
          const anchor = srv.health === 'degraded' ? 178 : srv.baseLatencyMs;
          return { ...srv, latencyMs: Math.max(11, anchor + wave * (srv.health === 'degraded' ? 6 : 2)) };
        })
      );
    }, 2400);

    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenSchemaId(null); };
    const onDocPointer = (e: PointerEvent) => {
      if (openSchemaId() && !(e.target as HTMLElement | null)?.closest('[data-mcp-popover]')) {
        setOpenSchemaId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDocPointer);

    onCleanup(() => {
      window.clearInterval(interval);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDocPointer);
      timers.forEach((ids) => ids.forEach((t) => window.clearTimeout(t)));
      timers.clear();
      if (copyTimer) window.clearTimeout(copyTimer);
    });
  });

  const reconnectServer = (id: string) => {
    clearServerTimers(id);
    setServers((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: true, health: 'reconnecting' } : s)));
    const t1 = window.setTimeout(() => {
      setServers((prev) => prev.map((s) => (s.id === id ? { ...s, health: 'reconnected', latencyMs: Math.max(12, s.baseLatencyMs - 2) } : s)));
    }, 920);
    const t2 = window.setTimeout(() => {
      setServers((prev) => prev.map((s) => (s.id === id && s.health === 'reconnected' ? { ...s, health: 'connected', latencyMs: s.baseLatencyMs } : s)));
      timers.delete(id);
    }, 2350);
    timers.set(id, [t1, t2]);
  };

  const toggleServer = (id: string, checked: boolean) => {
    clearServerTimers(id);
    if (!checked) {
      setServers((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: false, health: 'connected' } : s)));
      return;
    }
    reconnectServer(id);
  };

  const copyTool = (serverId: string, tool: string) => {
    const key = `${serverId}.${tool}()`;
    try { navigator.clipboard?.writeText(key)?.catch(() => {}); } catch { /* noop */ }
    setCopiedKey(key);
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => setCopiedKey(null), 1500);
  };

  const enabledCount = createMemo(() => servers().filter((s) => s.enabled).length);
  const exposedTools = createMemo(() => servers().reduce((sum, s) => sum + (s.enabled && s.health !== 'reconnecting' ? s.toolCount : 0), 0));
  const hasDegraded = createMemo(() => servers().some((s) => s.enabled && s.health === 'degraded'));

  return (
    <div class={`surface-frame flex flex-col p-5 ${props.class ?? ''}`}>
      {/* Header */}
      <div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0190fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 22v-5" /><path d="M9 8V2" /><path d="M15 8V2" /><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">MCP Server Status</span>
          <span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">· {enabledCount()}/{servers().length} online</span>
        </div>

        <div class="flex items-center gap-1.5">
          <span class="font-mono-num inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2.5px] text-[10.5px] text-[var(--fg-muted)]">
            {exposedTools()} tools
          </span>
          <Show when={hasDegraded()}>
            <button
              type="button"
              onClick={() => servers().filter((s) => s.enabled && s.health === 'degraded').forEach((s) => reconnectServer(s.id))}
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[#d97706]/12 px-2 text-[11px] font-medium text-[#d97706] shadow-[inset_0_0_0_0.5px_rgba(217,119,6,0.22)] transition-colors hover:bg-[#d97706]/20"
            >
              Heal degraded
            </button>
          </Show>
        </div>
      </div>

      {/* Hairline-Divided Server Rows */}
      <div class="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
        <For each={servers()}>
          {(server) => {
            const isReconnecting = () => server.enabled && server.health === 'reconnecting';
            const isReconnected = () => server.enabled && server.health === 'reconnected';
            const isDegraded = () => server.enabled && server.health === 'degraded';

            return (
              <div class="relative flex flex-col gap-2.5 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div class="min-w-0 flex-1 transition-opacity duration-150" classList={{ 'opacity-45': !server.enabled }}>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">{server.name}</span>
                    <span
                      class="inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium whitespace-nowrap"
                      classList={{
                        'bg-[var(--surface-muted)] text-[var(--fg-subtle)]': !server.enabled,
                        'bg-[#0190fe]/10 text-[#0190fe]': isReconnecting(),
                        'bg-[#1e9e68]/12 text-[#1e9e68]': server.enabled && (isReconnected() || (!isReconnecting() && !isDegraded())),
                        'bg-[#d97706]/12 text-[#d97706]': isDegraded(),
                      }}
                    >
                      <Show when={isReconnecting()} fallback={
                        <span class="h-1.5 w-1.5 rounded-full" classList={{ 'bg-zinc-400': !server.enabled, 'bg-[#d97706]': isDegraded(), 'bg-[#1e9e68]': server.enabled && !isDegraded() }} />
                      }>
                        <svg width="10" height="10" viewBox="0 0 16 16" fill="none" class="ui-ray-spinner" aria-hidden="true">
                          <For each={[0, 1, 2, 3, 4, 5, 6, 7]}>{(i) => <line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={{ 'animation-delay': `${(i - 8) * 100}ms` }} />}</For>
                        </svg>
                      </Show>
                      <span classList={{ 'ui-shimmer-text': isReconnecting() }}>
                        {!server.enabled ? 'Disabled' : isReconnecting() ? 'Reconnecting' : isReconnected() ? 'Synced' : isDegraded() ? 'High latency' : 'Connected'}
                      </span>
                    </span>
                  </div>
                  <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
                    <span class="font-mono-code truncate">{server.endpoint}</span>
                    <span>·</span>
                    <span class="font-mono-code">{server.transport}</span>
                  </div>
                </div>

                <div class="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
                  <div class="relative flex items-center gap-2" data-mcp-popover>
                    <button
                      type="button"
                      onClick={() => setOpenSchemaId((cur) => (cur === server.id ? null : server.id))}
                      aria-expanded={openSchemaId() === server.id}
                      class="font-mono-num inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-[3px] text-[11px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                      classList={{ 'opacity-50': !server.enabled }}
                    >
                      <span>{server.toolCount}</span>
                      <span class="text-[var(--fg-subtle)]">tools</span>
                    </button>

                    <Show when={openSchemaId() === server.id}>
                      <div class="absolute top-full right-0 z-30 mt-1.5 w-[248px] rounded-[11px] bg-[var(--surface-elevated)] p-3 text-[var(--fg)] shadow-[var(--shadow-floating)]">
                        <div class="mb-1.5 flex items-center justify-between text-[11px]">
                          <span class="font-medium text-[var(--fg-strong)]">{server.name} schema</span>
                          <span class="font-mono-num text-[var(--fg-subtle)]">{server.toolCount} total</span>
                        </div>
                        <div class="flex flex-col gap-1">
                          <For each={server.sampleTools}>
                            {(tool) => {
                              const fullKey = `${server.id}.${tool}()`;
                              return (
                                <button type="button" onClick={() => copyTool(server.id, tool)} class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-1 text-left transition-colors hover:bg-[var(--surface-hover)]">
                                  <span class="font-mono-code truncate text-[10.5px] text-[var(--fg-muted)]">{tool}()</span>
                                  <span class="text-[10px] font-medium" classList={{ 'text-[#1e9e68]': copiedKey() === fullKey, 'text-[var(--fg-subtle)]': copiedKey() !== fullKey }}>
                                    {copiedKey() === fullKey ? 'Copied' : 'Copy'}
                                  </span>
                                </button>
                              );
                            }}
                          </For>
                        </div>
                      </div>
                    </Show>

                    <div class="font-mono-num w-[48px] text-right text-[11.5px]">
                      <Show when={server.enabled && !isReconnecting()} fallback={<span class="text-[var(--fg-subtle)]">{!server.enabled ? '—' : '···'}</span>}>
                        <span class="font-medium" classList={{ 'text-[#d97706]': isDegraded(), 'text-[var(--fg)]': !isDegraded() }}>{server.latencyMs}ms</span>
                      </Show>
                    </div>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!server.enabled || isReconnecting()}
                      onClick={() => reconnectServer(server.id)}
                      class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-40"
                      classList={{
                        'bg-[#d97706]/12 text-[#d97706] hover:bg-[#d97706]/20': isDegraded(),
                        'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]': !isDegraded(),
                      }}
                    >
                      Reconnect
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={server.enabled}
                      aria-label={`Enable ${server.name} MCP server`}
                      onClick={() => toggleServer(server.id, !server.enabled)}
                      class="relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#0190fe]/35"
                      classList={{ 'bg-[#0190fe]': server.enabled, 'bg-zinc-200 dark:bg-zinc-700': !server.enabled }}
                    >
                      <span
                        class="block h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ transform: server.enabled ? 'translateX(15px)' : 'translateX(0px)' }}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
};
