<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { Check, Copy, Plug, RefreshCw, Wrench } from 'lucide-vue-next';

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

const servers = ref<McpServer[]>(INITIAL_SERVERS.map((s) => ({ ...s })));
const openPopoverId = ref<string | null>(null);
const copiedToolKey = ref<string | null>(null);
const rootRef = ref<HTMLElement | null>(null);

const timers = new Map<string, number[]>();
let jitterInterval: number | null = null;
let copyTimer: number | null = null;
let tickCount = 0;

const clearServerTimers = (id: string) => {
  const ids = timers.get(id);
  if (!ids) return;
  ids.forEach((t) => window.clearTimeout(t));
  timers.delete(id);
};

const handleOutsideClick = (e: MouseEvent) => {
  if (!openPopoverId.value) return;
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    openPopoverId.value = null;
  }
};

const handleEscape = (e: KeyboardEvent) => {
  if (e.key === 'Escape') openPopoverId.value = null;
};

onMounted(() => {
  jitterInterval = window.setInterval(() => {
    tickCount += 1;
    servers.value.forEach((srv, idx) => {
      if (!srv.enabled || srv.health === 'reconnecting') return;
      const wave = ((tickCount + idx * 3) % 5) - 2;
      const anchor = srv.health === 'degraded' ? 178 : srv.baseLatencyMs;
      srv.latencyMs = Math.max(11, anchor + wave * (srv.health === 'degraded' ? 6 : 2));
    });
  }, 2400);

  document.addEventListener('click', handleOutsideClick);
  document.addEventListener('keydown', handleEscape);
});

onUnmounted(() => {
  if (jitterInterval !== null) window.clearInterval(jitterInterval);
  if (copyTimer !== null) window.clearTimeout(copyTimer);
  timers.forEach((ids) => ids.forEach((t) => window.clearTimeout(t)));
  timers.clear();
  document.removeEventListener('click', handleOutsideClick);
  document.removeEventListener('keydown', handleEscape);
});

const reconnectServer = (id: string) => {
  clearServerTimers(id);
  const target = servers.value.find((s) => s.id === id);
  if (!target) return;
  target.enabled = true;
  target.health = 'reconnecting';

  const t1 = window.setTimeout(() => {
    const srv = servers.value.find((s) => s.id === id);
    if (!srv) return;
    srv.health = 'reconnected';
    srv.latencyMs = Math.max(12, srv.baseLatencyMs - 2);
  }, 920);

  const t2 = window.setTimeout(() => {
    const srv = servers.value.find((s) => s.id === id);
    if (srv && srv.health === 'reconnected') {
      srv.health = 'connected';
      srv.latencyMs = srv.baseLatencyMs;
    }
    timers.delete(id);
  }, 2350);

  timers.set(id, [t1, t2]);
};

const toggleServer = (server: McpServer) => {
  clearServerTimers(server.id);
  if (server.enabled) {
    server.enabled = false;
    server.health = 'connected';
    return;
  }
  reconnectServer(server.id);
};

const healDegraded = () => {
  servers.value
    .filter((s) => s.enabled && s.health === 'degraded')
    .forEach((s) => reconnectServer(s.id));
};

const copyToolSignature = (serverId: string, tool: string) => {
  const key = `${serverId}.${tool}`;
  try {
    navigator.clipboard?.writeText(`${key}()`)?.catch(() => {});
  } catch {
    // Ignore clipboard restrictions
  }
  copiedToolKey.value = key;
  if (copyTimer !== null) window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    copiedToolKey.value = null;
  }, 1500);
};

const enabledCount = computed(() => servers.value.filter((s) => s.enabled).length);
const exposedTools = computed(() =>
  servers.value
    .filter((s) => s.enabled && s.health !== 'reconnecting')
    .reduce((sum, s) => sum + s.toolCount, 0)
);
const hasDegraded = computed(() => servers.value.some((s) => s.enabled && s.health === 'degraded'));

const statusKey = (s: McpServer) => (!s.enabled ? 'disabled' : s.health);
</script>

<template>
  <div ref="rootRef" class="surface-frame flex flex-col p-5">
    <!-- Header -->
    <div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <Plug class="h-3.5 w-3.5 text-sky-500" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
          MCP Server Status
        </span>
        <span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
          · {{ enabledCount }}/{{ servers.length }} online
        </span>
      </div>

      <div class="flex items-center gap-1.5">
        <span class="font-mono-num inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2.5px] text-[10.5px] text-[var(--fg-muted)]">
          <Wrench class="h-2.5 w-2.5 text-[var(--fg-subtle)]" />
          {{ exposedTools }} tools
        </span>

        <button
          v-if="hasDegraded"
          type="button"
          class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-amber-50/80 px-2 text-[11px] font-medium text-amber-800 shadow-[inset_0_0_0_1px_rgba(217,119,6,0.2)] transition hover:bg-amber-100/75 active:scale-[0.975] dark:bg-amber-500/10 dark:text-amber-300"
          @click="healDegraded"
        >
          <RefreshCw class="h-2.5 w-2.5" />
          Heal degraded
        </button>
      </div>
    </div>

    <!-- Hairline-Divided Server Rows -->
    <div class="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
      <div
        v-for="server in servers"
        :key="server.id"
        class="flex flex-col gap-2.5 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
      >
        <!-- Identity & Health Badge -->
        <div
          class="min-w-0 flex-1 transition-opacity duration-150"
          :class="!server.enabled && 'opacity-45'"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              {{ server.name }}
            </span>

            <Transition name="ui-swap" mode="out-in">
              <span
                :key="statusKey(server)"
                class="inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium whitespace-nowrap"
                :class="
                  !server.enabled
                    ? 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    : server.health === 'reconnecting'
                      ? 'bg-sky-500/[0.09] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400'
                      : server.health === 'reconnected'
                        ? 'bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                        : server.health === 'degraded'
                          ? 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                          : 'bg-emerald-500/[0.08] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                "
              >
                <svg
                  v-if="server.enabled && server.health === 'reconnecting'"
                  width="10"
                  height="10"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  class="ui-ray-spinner"
                >
                  <line
                    v-for="ray in 8"
                    :key="ray"
                    x1="8"
                    y1="2.2"
                    x2="8"
                    y2="5.1"
                    :transform="`rotate(${(ray - 1) * 45} 8 8)`"
                    :style="{ animationDelay: `${(ray - 9) * 100}ms` }"
                  />
                </svg>
                <span
                  v-else-if="server.enabled && server.health === 'reconnected'"
                  data-checked="true"
                  class="ui-check-circle relative inline-grid h-[11px] w-[11px] place-items-center rounded-full bg-emerald-500"
                >
                  <svg viewBox="0 0 24 24" width="8" height="8" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                  </svg>
                </span>
                <span
                  v-else
                  class="h-1.5 w-1.5 rounded-full"
                  :class="
                    !server.enabled
                      ? 'bg-zinc-400'
                      : server.health === 'degraded'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                  "
                />

                <span v-if="server.enabled && server.health === 'reconnecting'" class="ui-shimmer-text">
                  Reconnecting
                </span>
                <template v-else-if="!server.enabled">Disabled</template>
                <template v-else-if="server.health === 'reconnected'">Synced</template>
                <template v-else-if="server.health === 'degraded'">High latency</template>
                <template v-else>Connected</template>
              </span>
            </Transition>
          </div>

          <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
            <span class="font-mono-code truncate">{{ server.endpoint }}</span>
            <span>·</span>
            <span class="font-mono-code">{{ server.transport }}</span>
          </div>
        </div>

        <!-- Metrics, Tool Schema Popover & Controls -->
        <div class="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
          <div class="flex items-center gap-2">
            <div class="relative">
              <button
                type="button"
                class="font-mono-num inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-[3px] text-[11px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
                :class="!server.enabled && 'opacity-50'"
                @click.stop="openPopoverId = openPopoverId === server.id ? null : server.id"
              >
                <span>{{ server.toolCount }}</span>
                <span class="text-[var(--fg-subtle)]">tools</span>
              </button>

              <Transition name="ui-pop">
                <div
                  v-if="openPopoverId === server.id"
                  class="absolute right-0 z-30 mt-1.5 w-[256px] origin-top-right rounded-[11px] bg-[var(--surface-elevated)] p-3.5 text-[var(--fg)]"
                  style="box-shadow: var(--shadow-floating)"
                  @click.stop
                >
                  <div class="mb-1.5 flex items-center justify-between text-[11px]">
                    <span class="font-medium text-[var(--fg)]">{{ server.name }} schema</span>
                    <span class="font-mono-num text-[var(--fg-subtle)]">{{ server.toolCount }} total</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <div
                      v-for="tool in server.sampleTools"
                      :key="tool"
                      class="flex items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-1"
                    >
                      <span class="font-mono-code truncate text-[10.5px] text-[var(--fg-muted)]">
                        {{ tool }}()
                      </span>
                      <button
                        type="button"
                        :aria-label="`Copy ${tool}`"
                        class="relative grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-[5px] text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                        @click="copyToolSignature(server.id, tool)"
                      >
                        <Copy
                          class="ui-copy-icon absolute h-3 w-3"
                          :data-hidden="copiedToolKey === `${server.id}.${tool}` ? 'true' : 'false'"
                        />
                        <Check
                          class="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400"
                          :data-hidden="copiedToolKey === `${server.id}.${tool}` ? 'false' : 'true'"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </Transition>
            </div>

            <div class="font-mono-num w-[50px] text-right text-[11.5px]">
              <span v-if="!server.enabled" class="text-[var(--fg-subtle)]">—</span>
              <span v-else-if="server.health === 'reconnecting'" class="text-[var(--fg-subtle)]">···</span>
              <span
                v-else
                class="font-medium"
                :class="server.health === 'degraded' ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--fg)]'"
              >
                {{ server.latencyMs }}ms
              </span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              :title="`Reconnect ${server.name}`"
              :disabled="!server.enabled || server.health === 'reconnecting'"
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium transition active:scale-[0.975] disabled:pointer-events-none disabled:opacity-40"
              :class="
                server.enabled && server.health === 'degraded'
                  ? 'bg-amber-50/80 text-amber-800 shadow-[inset_0_0_0_1px_rgba(217,119,6,0.2)] hover:bg-amber-100/75 dark:bg-amber-500/10 dark:text-amber-300'
                  : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]'
              "
              @click="reconnectServer(server.id)"
            >
              <svg
                v-if="server.enabled && server.health === 'reconnecting'"
                width="11"
                height="11"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                class="ui-ray-spinner text-sky-500"
              >
                <line
                  v-for="ray in 8"
                  :key="ray"
                  x1="8"
                  y1="2.2"
                  x2="8"
                  y2="5.1"
                  :transform="`rotate(${(ray - 1) * 45} 8 8)`"
                  :style="{ animationDelay: `${(ray - 9) * 100}ms` }"
                />
              </svg>
              <RefreshCw v-else class="h-2.5 w-2.5" />
              Reconnect
            </button>

            <button
              type="button"
              role="switch"
              :aria-checked="server.enabled"
              :aria-label="`Enable ${server.name} MCP server`"
              class="relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
              :class="
                server.enabled
                  ? 'bg-sky-500 shadow-[inset_0_0_0_0.5px_rgba(2,132,199,0.28)]'
                  : 'bg-zinc-200/90 shadow-[inset_0_0_0_0.5px_rgba(15,23,42,0.1)] hover:bg-zinc-300/80 dark:bg-zinc-700'
              "
              @click="toggleServer(server)"
            >
              <span
                class="block h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-transform duration-240 ease-[cubic-bezier(0.22,1,0.36,1)]"
                :style="{ transform: server.enabled ? 'translateX(15px)' : 'translateX(0px)' }"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
