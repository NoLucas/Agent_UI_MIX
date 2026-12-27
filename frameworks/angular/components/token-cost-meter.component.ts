import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

interface TokenSegment {
  id: string;
  label: string;
  tokens: number;
  pct: number;
  barColor: string;
  dotColor: string;
}

const MAX_CTX = 200_000;

@Component({
  selector: 'aui-token-cost-meter',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-frame flex flex-col p-5">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg class="h-3.5 w-3.5 text-[var(--fg-subtle)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Token &amp; Cost Meter</span>
        </div>

        @if (compacted()) {
          <button
            type="button"
            (click)="toggleCompact(false)"
            class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
          >
            <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" />
            </svg>
            Restore full
          </button>
        } @else {
          <button
            type="button"
            (click)="toggleCompact(true)"
            class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)] active:scale-[0.975]"
          >
            <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" />
              <line x1="14" y1="10" x2="21" y2="3" /><line x1="3" y1="21" x2="10" y2="14" />
            </svg>
            Compact context
          </button>
        }
      </div>

      <div class="mb-3.5 flex items-baseline justify-between gap-3">
        <div>
          <div class="flex items-baseline gap-1.5">
            <span class="font-mono-num text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]">{{ totalK() }}k</span>
            <span class="font-mono-num text-[12px] text-[var(--fg-subtle)]">/ 200k tokens ({{ usedPct() }}%)</span>
          </div>
          <div class="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">
            {{ compacted() ? 'Summarized 28 older turns · 86.9k tokens freed' : 'Approaching 75% soft compaction threshold' }}
          </div>
        </div>

        <div class="text-right">
          <div class="font-mono-num text-[16px] font-medium text-[var(--fg)]">{{ costLabel() }}</div>
          <div class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{{ cacheHitPct() }}% cached</div>
        </div>
      </div>

      <div class="relative flex h-[9px] w-full gap-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]">
        @for (seg of segments(); track seg.id) {
          <div
            (mouseenter)="hoveredId.set(seg.id)"
            (mouseleave)="hoveredId.set(null)"
            [style.width.%]="seg.pct"
            [style.background-color]="seg.barColor"
            [style.opacity]="hoveredId() !== null && hoveredId() !== seg.id ? 0.32 : 1"
            class="h-full cursor-pointer rounded-full transition-[width,opacity] duration-[420ms] ease-[cubic-bezier(0.32,0.72,0.24,1)]"
          ></div>
        }
        @if (shineTick() > 0) {
          @for (tick of [shineTick()]; track tick) {
            <span aria-hidden="true" class="ui-bar-shine pointer-events-none absolute inset-0"></span>
          }
        }
      </div>

      <div class="mt-4 grid grid-cols-2 gap-1.5 border-t border-[var(--hairline)] pt-3 sm:grid-cols-4">
        @for (seg of segments(); track seg.id) {
          <div
            (mouseenter)="hoveredId.set(seg.id)"
            (mouseleave)="hoveredId.set(null)"
            [attr.data-active]="hoveredId() === seg.id"
            class="cursor-default rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-2 transition-colors duration-150 data-[active=true]:bg-[var(--surface-hover)]"
          >
            <div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
              <span class="h-2 w-2 rounded-full" [style.background-color]="seg.dotColor"></span>
              <span>{{ seg.label }}</span>
            </div>
            <div class="font-mono-num mt-1 text-[12.5px] font-medium text-[var(--fg)]">
              {{ (seg.tokens / 1000).toFixed(1) }}k
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class TokenCostMeterComponent {
  readonly compacted = signal(false);
  readonly hoveredId = signal<string | null>(null);
  readonly shineTick = signal(0);

  readonly segments = computed<TokenSegment[]>(() => {
    const raw = [
      { id: 'sys', label: 'System', tokens: 6_400, barColor: 'rgba(113,113,122,0.75)', dotColor: '#71717a' },
      { id: 'tools', label: 'Tools', tokens: 18_200, barColor: 'rgba(139,92,246,0.75)', dotColor: '#8b5cf6' },
      {
        id: 'hist',
        label: 'History',
        tokens: this.compacted() ? 21_500 : 108_400,
        barColor: 'rgba(1,144,254,0.82)',
        dotColor: '#0190fe',
      },
      { id: 'out', label: 'Output', tokens: 14_800, barColor: 'rgba(30,158,104,0.82)', dotColor: '#1e9e68' },
    ];
    return raw.map((seg) => ({ ...seg, pct: (seg.tokens / MAX_CTX) * 100 }));
  });

  readonly totalTokens = computed(() => this.segments().reduce((sum, seg) => sum + seg.tokens, 0));
  readonly totalK = computed(() => Math.round(this.totalTokens() / 1000));
  readonly usedPct = computed(() => Math.round((this.totalTokens() / MAX_CTX) * 100));
  readonly costLabel = computed(() => (this.compacted() ? '$0.64' : '$1.84'));
  readonly cacheHitPct = computed(() => (this.compacted() ? 91 : 78));

  toggleCompact(next: boolean): void {
    this.compacted.set(next);
    this.shineTick.update((n) => n + 1);
  }
}
