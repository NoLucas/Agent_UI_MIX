<script lang="ts">
  import { Check, Copy, Plug, RefreshCw, Wrench } from 'lucide-svelte';
  import { silkyFly } from '../foundation/motion';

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

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  let servers = $state<McpServer[]>([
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
  ]);

  let openSchemaId = $state<string | null>(null);
  let copiedToolKey = $state<string | null>(null);

  const timers = new Map<string, number[]>();
  let copyTimer: number | undefined;
  let tick = 0;

  const enabledServers = $derived(servers.filter((s) => s.enabled));
  const exposedTools = $derived(
    enabledServers.reduce((sum, s) => sum + (s.health === 'reconnecting' ? 0 : s.toolCount), 0)
  );
  const hasDegraded = $derived(servers.some((s) => s.enabled && s.health === 'degraded'));

  // Subtle live latency drift
  $effect(() => {
    const interval = window.setInterval(() => {
      tick += 1;
      servers.forEach((srv, idx) => {
        if (!srv.enabled || srv.health === 'reconnecting') return;
        const wave = ((tick + idx * 3) % 5) - 2;
        const anchor = srv.health === 'degraded' ? 178 : srv.baseLatencyMs;
        srv.latencyMs = Math.max(11, anchor + wave * (srv.health === 'degraded' ? 6 : 2));
      });
    }, 2400);

    return () => {
      window.clearInterval(interval);
      timers.forEach((ids) => ids.forEach((id) => window.clearTimeout(id)));
      timers.clear();
      if (copyTimer) window.clearTimeout(copyTimer);
    };
  });

  function clearServerTimers(id: string) {
    const ids = timers.get(id);
    if (!ids) return;
    ids.forEach((t) => window.clearTimeout(t));
    timers.delete(id);
  }

  function reconnectServer(id: string) {
    clearServerTimers(id);
    const srv = servers.find((s) => s.id === id);
    if (!srv) return;
    srv.enabled = true;
    srv.health = 'reconnecting';

    const t1 = window.setTimeout(() => {
      srv.health = 'reconnected';
      srv.latencyMs = Math.max(12, srv.baseLatencyMs - 2);
    }, 920);

    const t2 = window.setTimeout(() => {
      if (srv.health === 'reconnected') {
        srv.health = 'connected';
        srv.latencyMs = srv.baseLatencyMs;
      }
      timers.delete(id);
    }, 2350);

    timers.set(id, [t1, t2]);
  }

  function toggleServer(id: string) {
    const srv = servers.find((s) => s.id === id);
    if (!srv) return;
    clearServerTimers(id);
    if (srv.enabled) {
      srv.enabled = false;
      srv.health = 'connected';
      return;
    }
    reconnectServer(id);
  }

  function healAllDegraded() {
    servers
      .filter((s) => s.enabled && s.health === 'degraded')
      .forEach((s) => reconnectServer(s.id));
  }

  function copyTool(serverId: string, tool: string) {
    const key = `${serverId}.${tool}`;
    navigator.clipboard?.writeText(`${key}()`)?.catch(() => {});
    copiedToolKey = key;
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => (copiedToolKey = null), 1500);
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape') openSchemaId = null;
  }}
/>

<div class="surface-frame flex flex-col p-5 {className}">
  <!-- Header -->
  <div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <Plug class="h-3.5 w-3.5 text-sky-500" />
      <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
        MCP Server Status
      </span>
      <span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
        · {enabledServers.length}/{servers.length} online
      </span>
    </div>

    <div class="flex items-center gap-1.5">
      <span class="font-mono-num inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2.5px] text-[10.5px] text-[var(--fg-muted)]">
        <Wrench class="h-2.5 w-2.5 text-[var(--fg-subtle)]" />
        {exposedTools} tools
      </span>

      {#if hasDegraded}
        <button
          type="button"
          onclick={healAllDegraded}
          class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-amber-50/80 px-2 text-[11px] font-medium text-amber-800 shadow-[inset_0_0_0_1px_rgba(217,119,6,0.2)] transition-colors hover:bg-amber-100/75 dark:bg-amber-500/10 dark:text-amber-300"
        >
          <RefreshCw class="h-2.5 w-2.5" />
          Heal degraded
        </button>
      {/if}
    </div>
  </div>

  <!-- Hairline-Divided Server Rows -->
  <div class="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
    {#each servers as server (server.id)}
      {@const isReconnecting = server.enabled && server.health === 'reconnecting'}
      {@const isReconnected = server.enabled && server.health === 'reconnected'}
      {@const isDegraded = server.enabled && server.health === 'degraded'}
      {@const statusKey = !server.enabled ? 'disabled' : server.health}

      <div class="flex flex-col gap-2.5 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
        <!-- Server Identity -->
        <div class="min-w-0 flex-1 transition-opacity duration-150 {!server.enabled ? 'opacity-45' : ''}">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              {server.name}
            </span>

            {#key statusKey}
              <span
                in:silkyFly={{ y: 2, duration: 150 }}
                class="inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium whitespace-nowrap {!server.enabled ? 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]' : isReconnecting ? 'bg-sky-500/[0.09] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400' : isReconnected ? 'bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400' : isDegraded ? 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300' : 'bg-emerald-500/[0.08] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'}"
              >
                {#if isReconnecting}
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true" class="ui-ray-spinner">
                    {#each [0, 1, 2, 3, 4, 5, 6, 7] as i}
                      <line x1="8" y1="2.2" x2="8" y2="5.1" transform="rotate({i * 45} 8 8)" style="animation-delay: {(i - 8) * 100}ms" />
                    {/each}
                  </svg>
                  <span class="ui-shimmer-text">Reconnecting</span>
                {:else if isReconnected}
                  <span data-checked="true" class="ui-check-circle inline-grid h-[11px] w-[11px] place-items-center rounded-full bg-emerald-500">
                    <svg viewBox="0 0 24 24" width="8" height="8" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                    </svg>
                  </span>
                  Synced
                {:else}
                  <span class="h-1.5 w-1.5 rounded-full {!server.enabled ? 'bg-zinc-400' : isDegraded ? 'bg-amber-500' : 'bg-emerald-500'}"></span>
                  {!server.enabled ? 'Disabled' : isDegraded ? 'High latency' : 'Connected'}
                {/if}
              </span>
            {/key}
          </div>

          <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
            <span class="font-mono-code truncate">{server.endpoint}</span>
            <span>·</span>
            <span class="font-mono-code">{server.transport}</span>
          </div>
        </div>

        <!-- Metrics & Controls -->
        <div class="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
          <div class="relative flex items-center gap-2">
            <button
              type="button"
              aria-expanded={openSchemaId === server.id}
              onclick={() => (openSchemaId = openSchemaId === server.id ? null : server.id)}
              class="font-mono-num inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-[3px] text-[11px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 {!server.enabled ? 'opacity-50' : ''}"
            >
              <span>{server.toolCount}</span>
              <span class="text-[var(--fg-subtle)]">tools</span>
            </button>

            {#if openSchemaId === server.id}
              <div
                in:silkyFly={{ y: 4, duration: 150 }}
                style="box-shadow: var(--shadow-floating)"
                class="absolute top-full right-0 z-30 mt-1.5 w-[240px] rounded-[11px] bg-[var(--surface-elevated)] p-3 text-[var(--fg)]"
              >
                <div class="mb-1.5 flex items-center justify-between text-[11px]">
                  <span class="font-medium text-[var(--fg)]">{server.name} schema</span>
                  <span class="font-mono-num text-[var(--fg-subtle)]">{server.toolCount} total</span>
                </div>
                <div class="flex flex-col gap-1">
                  {#each server.sampleTools as tool}
                    {@const isToolCopied = copiedToolKey === `${server.id}.${tool}`}
                    <div class="flex items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-1">
                      <span class="font-mono-code truncate text-[10.5px] text-[var(--fg-muted)]">{tool}()</span>
                      <button
                        type="button"
                        onclick={() => copyTool(server.id, tool)}
                        aria-label="Copy {tool}"
                        class="relative grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                      >
                        <Copy class="ui-copy-icon absolute h-2.5 w-2.5" data-hidden={isToolCopied ? 'true' : 'false'} />
                        <Check class="ui-copy-icon absolute h-2.5 w-2.5 text-emerald-600 dark:text-emerald-400" data-hidden={isToolCopied ? 'false' : 'true'} />
                      </button>
                    </div>
                  {/each}
                </div>
              </div>
            {/if}

            <div class="font-mono-num w-[50px] text-right text-[11.5px]">
              {#if !server.enabled}
                <span class="text-[var(--fg-subtle)]">—</span>
              {:else if isReconnecting}
                <span class="text-[var(--fg-subtle)]">···</span>
              {:else}
                <span class="font-medium {isDegraded ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--fg)]'}">
                  {server.latencyMs}ms
                </span>
              {/if}
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              disabled={!server.enabled || isReconnecting}
              onclick={() => reconnectServer(server.id)}
              title="Reconnect {server.name}"
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-40 {isDegraded ? 'bg-amber-50/80 text-amber-800 shadow-[inset_0_0_0_1px_rgba(217,119,6,0.2)] hover:bg-amber-100/75 dark:bg-amber-500/10 dark:text-amber-300' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]'}"
            >
              <RefreshCw class="h-2.5 w-2.5 {isReconnecting ? 'animate-spin' : ''}" />
              Reconnect
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={server.enabled}
              aria-label="Enable {server.name} MCP server"
              onclick={() => toggleServer(server.id)}
              class="relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 {server.enabled ? 'bg-sky-500 shadow-[inset_0_0_0_0.5px_rgba(2,132,199,0.28)]' : 'bg-zinc-200/90 shadow-[inset_0_0_0_0.5px_rgba(15,23,42,0.1)] dark:bg-zinc-700'}"
            >
              <span
                class="block h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-transform duration-200 ease-[var(--ease-silky)]"
                style:transform="translateX({server.enabled ? 15 : 0}px)"
              ></span>
            </button>
          </div>
        </div>
      </div>
    {/each}
  </div>
</div>
