import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { copyToClipboard } from '../foundation/motion';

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

@Component({
  selector: 'aui-mcp-server-status',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-frame flex flex-col p-5" (keydown.escape)="openSchemaId.set(null)">
      <div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg class="h-3.5 w-3.5 text-[#0190fe]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 22v-5" /><path d="M9 8V2" /><path d="M15 8V2" />
            <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">MCP Server Status</span>
          <span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
            · {{ enabledCount() }}/{{ servers().length }} online
          </span>
        </div>

        <div class="flex items-center gap-1.5">
          <span class="font-mono-num inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2.5px] text-[10.5px] text-[var(--fg-muted)]">
            {{ exposedTools() }} tools
          </span>
          @if (hasDegraded()) {
            <button
              type="button"
              (click)="healDegraded()"
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-amber-50/80 px-2 text-[11px] font-medium text-[#d97706] shadow-[inset_0_0_0_1px_rgba(217,119,6,0.2)] transition-colors hover:bg-amber-100/75 dark:bg-amber-500/10 dark:text-amber-300"
            >
              Heal degraded
            </button>
          }
        </div>
      </div>

      <div class="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
        @for (srv of servers(); track srv.id) {
          <div class="relative flex flex-col gap-2.5 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
            <div class="min-w-0 flex-1 transition-opacity duration-150" [class.opacity-45]="!srv.enabled">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">{{ srv.name }}</span>
                <span
                  [attr.data-state]="statusKey(srv)"
                  class="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.08] px-1.5 py-[1px] text-[10px] font-medium whitespace-nowrap text-[#1e9e68] data-[state=degraded]:bg-amber-500/[0.12] data-[state=degraded]:text-[#d97706] data-[state=disabled]:bg-[var(--surface-muted)] data-[state=disabled]:text-[var(--fg-subtle)] data-[state=reconnecting]:bg-sky-500/[0.09] data-[state=reconnecting]:text-[#0190fe]"
                >
                  @if (srv.enabled && srv.health === 'reconnecting') {
                    <svg width="10" height="10" viewBox="0 0 16 16" fill="none" class="ui-ray-spinner" aria-hidden="true">
                      @for (ray of rays; track ray) {
                        <line x1="8" y1="2.2" x2="8" y2="5.1" [attr.transform]="'rotate(' + ray * 45 + ' 8 8)'" [style.animation-delay.ms]="(ray - 8) * 100" />
                      }
                    </svg>
                    <span class="ui-shimmer-text">Reconnecting</span>
                  } @else if (srv.enabled && srv.health === 'reconnected') {
                    <span data-checked="true" class="ui-check-circle inline-grid h-[11px] w-[11px] place-items-center rounded-full bg-[#1e9e68]">
                      <svg viewBox="0 0 24 24" width="8" height="8" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                      </svg>
                    </span>
                    Synced
                  } @else {
                    <span
                      [attr.data-state]="statusKey(srv)"
                      class="h-1.5 w-1.5 rounded-full bg-[#1e9e68] data-[state=degraded]:bg-[#d97706] data-[state=disabled]:bg-zinc-400"
                    ></span>
                    {{ !srv.enabled ? 'Disabled' : srv.health === 'degraded' ? 'High latency' : 'Connected' }}
                  }
                </span>
              </div>
              <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]">
                <span class="font-mono-code truncate">{{ srv.endpoint }}</span>
                <span>·</span>
                <span class="font-mono-code">{{ srv.transport }}</span>
              </div>
            </div>

            <div class="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
              <div class="relative flex items-center gap-2">
                <button
                  type="button"
                  (click)="toggleSchema(srv.id)"
                  [attr.aria-expanded]="openSchemaId() === srv.id"
                  [class.opacity-50]="!srv.enabled"
                  class="font-mono-num inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-[3px] text-[11px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                >
                  <span>{{ srv.toolCount }}</span>
                  <span class="text-[var(--fg-subtle)]">tools</span>
                </button>

                @if (openSchemaId() === srv.id) {
                  <div
                    role="dialog"
                    [attr.aria-label]="srv.name + ' tools'"
                    class="absolute top-full right-0 z-30 mt-1.5 w-[240px] rounded-[11px] bg-[var(--surface-elevated)] p-3 shadow-[var(--shadow-floating)]"
                  >
                    <div class="mb-1.5 flex items-center justify-between text-[11px]">
                      <span class="font-medium text-[var(--fg)]">{{ srv.name }} schema</span>
                      <span class="font-mono-num text-[var(--fg-subtle)]">{{ srv.toolCount }} total</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      @for (tool of srv.sampleTools; track tool) {
                        <div class="flex items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-subtle)] px-2 py-1">
                          <span class="font-mono-code truncate text-[10.5px] text-[var(--fg-muted)]">{{ tool }}()</span>
                          <button
                            type="button"
                            (click)="copyToolSignature(srv.id, tool)"
                            class="cursor-pointer rounded px-1 text-[10px] font-medium text-[var(--fg-subtle)] hover:text-[var(--fg)]"
                          >
                            {{ copiedTool() === srv.id + '.' + tool ? 'Copied' : 'Copy' }}
                          </button>
                        </div>
                      }
                    </div>
                  </div>
                }

                <div class="font-mono-num w-[50px] text-right text-[11.5px]">
                  @if (!srv.enabled) {
                    <span class="text-[var(--fg-subtle)]">—</span>
                  } @else if (srv.health === 'reconnecting') {
                    <span class="text-[var(--fg-subtle)]">···</span>
                  } @else {
                    <span [attr.data-degraded]="srv.health === 'degraded'" class="font-medium text-[var(--fg)] data-[degraded=true]:text-[#d97706]">
                      {{ srv.latencyMs }}ms
                    </span>
                  }
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  [disabled]="!srv.enabled || srv.health === 'reconnecting'"
                  (click)="reconnectServer(srv.id)"
                  [attr.data-degraded]="srv.enabled && srv.health === 'degraded'"
                  class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)] disabled:pointer-events-none disabled:opacity-40 data-[degraded=true]:bg-amber-50/80 data-[degraded=true]:text-[#d97706] data-[degraded=true]:shadow-[inset_0_0_0_1px_rgba(217,119,6,0.2)]"
                >
                  Reconnect
                </button>

                <button
                  type="button"
                  role="switch"
                  [attr.aria-checked]="srv.enabled"
                  [attr.aria-label]="'Enable ' + srv.name + ' MCP server'"
                  (click)="toggleServer(srv.id)"
                  class="relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full bg-zinc-200/90 p-[2px] shadow-[inset_0_0_0_0.5px_rgba(15,23,42,0.1)] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 aria-checked:bg-[#0190fe] dark:bg-zinc-700"
                >
                  <span
                    class="block h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    [style.transform]="srv.enabled ? 'translateX(15px)' : 'translateX(0)'"
                  ></span>
                </button>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class McpServerStatusComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly rays = [0, 1, 2, 3, 4, 5, 6, 7];

  readonly servers = signal<McpServer[]>(INITIAL_SERVERS.map((s) => ({ ...s })));
  readonly openSchemaId = signal<string | null>(null);
  readonly copiedTool = signal<string | null>(null);

  readonly enabledCount = computed(() => this.servers().filter((s) => s.enabled).length);
  readonly exposedTools = computed(() =>
    this.servers().reduce((sum, s) => sum + (s.enabled && s.health !== 'reconnecting' ? s.toolCount : 0), 0)
  );
  readonly hasDegraded = computed(() => this.servers().some((s) => s.enabled && s.health === 'degraded'));

  private readonly timers = new Map<string, ReturnType<typeof setTimeout>[]>();
  private jitterInterval: ReturnType<typeof setInterval> | null = null;
  private copyTimer: ReturnType<typeof setTimeout> | null = null;
  private tickCount = 0;

  constructor() {
    this.jitterInterval = setInterval(() => {
      this.tickCount += 1;
      const tick = this.tickCount;
      this.servers.update((list) =>
        list.map((srv, idx) => {
          if (!srv.enabled || srv.health === 'reconnecting') return srv;
          const wave = ((tick + idx * 3) % 5) - 2;
          const anchor = srv.health === 'degraded' ? 178 : srv.baseLatencyMs;
          const nextLatency = Math.max(11, anchor + wave * (srv.health === 'degraded' ? 6 : 2));
          return { ...srv, latencyMs: nextLatency };
        })
      );
    }, 2400);

    this.destroyRef.onDestroy(() => {
      if (this.jitterInterval) clearInterval(this.jitterInterval);
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.timers.forEach((ids) => ids.forEach((id) => clearTimeout(id)));
      this.timers.clear();
    });
  }

  statusKey(srv: McpServer): string {
    if (!srv.enabled) return 'disabled';
    return srv.health;
  }

  toggleSchema(id: string): void {
    this.openSchemaId.update((curr) => (curr === id ? null : id));
  }

  copyToolSignature(serverId: string, tool: string): void {
    const key = `${serverId}.${tool}`;
    void copyToClipboard(`${key}()`);
    this.copiedTool.set(key);
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copiedTool.set(null), 1400);
  }

  healDegraded(): void {
    this.servers()
      .filter((s) => s.enabled && s.health === 'degraded')
      .forEach((s) => this.reconnectServer(s.id));
  }

  toggleServer(id: string): void {
    const target = this.servers().find((s) => s.id === id);
    if (!target) return;
    this.clearServerTimers(id);
    if (target.enabled) {
      this.servers.update((list) => list.map((s) => (s.id === id ? { ...s, enabled: false, health: 'connected' } : s)));
    } else {
      this.reconnectServer(id);
    }
  }

  reconnectServer(id: string): void {
    this.clearServerTimers(id);
    this.servers.update((list) => list.map((s) => (s.id === id ? { ...s, enabled: true, health: 'reconnecting' } : s)));

    const t1 = setTimeout(() => {
      this.servers.update((list) =>
        list.map((s) => (s.id === id ? { ...s, health: 'reconnected', latencyMs: Math.max(12, s.baseLatencyMs - 2) } : s))
      );
    }, 920);

    const t2 = setTimeout(() => {
      this.servers.update((list) =>
        list.map((s) => (s.id === id && s.health === 'reconnected' ? { ...s, health: 'connected', latencyMs: s.baseLatencyMs } : s))
      );
      this.timers.delete(id);
    }, 2350);

    this.timers.set(id, [t1, t2]);
  }

  private clearServerTimers(id: string): void {
    const ids = this.timers.get(id);
    if (!ids) return;
    ids.forEach((t) => clearTimeout(t));
    this.timers.delete(id);
  }
}
