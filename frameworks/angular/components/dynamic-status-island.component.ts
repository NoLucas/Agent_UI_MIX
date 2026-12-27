import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { SPRING_CALM_CSS } from '../foundation/motion';

type IslandMode = 'idle' | 'running' | 'approval' | 'done';

const MODES: { id: IslandMode; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'running', label: 'Running' },
  { id: 'approval', label: 'Approval' },
  { id: 'done', label: 'Complete' },
];

const MODE_LABELS: Record<IslandMode, string> = {
  idle: 'All agents idle',
  running: '3 agents running',
  approval: 'Writer needs approval',
  done: 'Pricing launch ready',
};

@Component({
  selector: 'aui-dynamic-status-island',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-frame flex flex-col p-5">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg class="h-3.5 w-3.5 text-[var(--fg-subtle)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" /><circle cx="19" cy="5" r="2" /><circle cx="5" cy="19" r="2" />
            <path d="M10.4 21.9a10 10 0 0 0 9.941-15.416" /><path d="M13.5 2.1a10 10 0 0 0-9.841 15.416" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">Dynamic Status Island</span>
        </div>

        <div role="tablist" aria-label="Island state" class="surface-inset inline-flex items-center gap-0.5 rounded-[8px] p-[3px] text-[11px]">
          @for (m of modes; track m.id) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="mode() === m.id"
              (click)="selectMode(m.id)"
              class="cursor-pointer rounded-[5px] px-2 py-0.5 font-medium text-[var(--fg-subtle)] transition-all duration-200 outline-none hover:text-[var(--fg-muted)] focus-visible:ring-2 focus-visible:ring-sky-500/35 aria-selected:bg-[var(--surface)] aria-selected:text-[var(--fg-strong)] aria-selected:shadow-[var(--shadow-hairline)]"
            >
              {{ m.label }}
            </button>
          }
        </div>
      </div>

      <div class="surface-inset flex min-h-[172px] flex-col items-center justify-center rounded-[8px] p-5">
        <div
          [style.min-width.px]="showTray() ? 304 : 180"
          [style.border-radius.px]="showTray() ? 14 : 20"
          [style.transition]="'min-width 440ms ' + springCss + ', border-radius 440ms ' + springCss"
          style="--shimmer-text-base: rgba(255,255,255,0.54); --shimmer-text-peak: rgba(255,255,255,0.96);"
          class="overflow-hidden bg-zinc-950 text-zinc-100 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.34)] dark:bg-zinc-900 dark:ring-1 dark:ring-white/10"
        >
          <button
            type="button"
            (click)="toggleExpand()"
            [attr.aria-expanded]="showTray()"
            [attr.data-expandable]="canExpand()"
            class="flex w-full cursor-default items-center justify-between gap-2.5 px-3.5 py-2 text-[12px] font-medium whitespace-nowrap outline-none data-[expandable=true]:cursor-pointer"
          >
            <span class="inline-flex items-center gap-2">
              <span class="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                @switch (mode()) {
                  @case ('idle') {
                    <span class="h-2 w-2 rounded-full bg-zinc-500"></span>
                  }
                  @case ('running') {
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" class="ui-ray-spinner text-[#0190fe]" aria-hidden="true">
                      @for (ray of rays; track ray) {
                        <line x1="8" y1="2.2" x2="8" y2="5.1" [attr.transform]="'rotate(' + ray * 45 + ' 8 8)'" [style.animation-delay.ms]="(ray - 8) * 100" />
                      }
                    </svg>
                  }
                  @case ('approval') {
                    <svg class="h-3.5 w-3.5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                    </svg>
                  }
                  @case ('done') {
                    <span data-checked="true" class="ui-check-circle inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-[#1e9e68]">
                      <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                      </svg>
                    </span>
                  }
                }
              </span>

              @for (label of [modeLabel()]; track label) {
                <span
                  [attr.data-mode]="mode()"
                  [class.ui-shimmer-text]="mode() === 'running'"
                  class="ui-blur-roll-in text-[12px] font-medium text-zinc-50 data-[mode=approval]:text-amber-200 data-[mode=idle]:text-zinc-400"
                >
                  {{ label }}
                </span>
              }
            </span>

            <span class="inline-flex items-center gap-2">
              @if (mode() === 'running') {
                <span class="font-mono-num rounded-[5px] bg-white/8 px-1.5 py-[1px] text-[10.5px] text-zinc-300">$1.51</span>
              }
              @if (canExpand()) {
                <svg
                  class="h-3.5 w-3.5 text-zinc-400 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  [style.transform]="showTray() ? 'rotate(180deg)' : 'rotate(0deg)'"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              }
            </span>
          </button>

          <div class="ui-fold ui-fold-calm" [attr.data-open]="showTray()">
            <div class="ui-fold-inner" [attr.aria-hidden]="!showTray()">
              <div class="border-t border-white/10 p-3.5 text-[11.5px] text-zinc-300">
                @switch (mode()) {
                  @case ('running') {
                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between">
                        <span class="text-zinc-100">Researcher</span>
                        <span class="rounded-[5px] bg-emerald-500/15 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-400">Done</span>
                      </div>
                      <div class="flex items-center justify-between">
                        <span class="text-zinc-100">Coder</span>
                        <span class="ui-shimmer-text font-mono-num text-[11px]">Running · 38s</span>
                      </div>
                      <div class="flex items-center justify-between">
                        <span class="text-zinc-100">Tester</span>
                        <span class="ui-shimmer-text font-mono-num text-[11px]">Running · 12s</span>
                      </div>
                    </div>
                  }
                  @case ('approval') {
                    <div>
                      <p class="leading-relaxed text-zinc-200">
                        Highlight 20% annual savings in the Pro tier hero headline?
                      </p>
                      <div class="mt-2.5 flex justify-end gap-1.5">
                        <button type="button" (click)="expanded.set(false)" class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-zinc-400 hover:bg-white/10 hover:text-white">Later</button>
                        <button type="button" (click)="approveHeadline()" class="h-6 cursor-pointer rounded-[6px] bg-white px-2.5 text-[11px] font-medium text-zinc-950 hover:bg-zinc-200">Approve</button>
                      </div>
                    </div>
                  }
                  @case ('done') {
                    <div class="flex items-center justify-between gap-2 text-zinc-300">
                      <span>8 agents settled · 42/42 specs passed</span>
                      <span class="font-mono-num rounded-[5px] bg-white/8 px-1.5 py-[1px] text-[10.5px] text-zinc-400">$2.15</span>
                    </div>
                  }
                }
              </div>
            </div>
          </div>
        </div>

        <p class="mt-3 text-[11px] text-[var(--fg-subtle)]">
          {{ mode() === 'idle' ? 'Standing by — select a live state above' : 'Click the pill to expand or switch states above' }}
        </p>
      </div>
    </div>
  `,
})
export class DynamicStatusIslandComponent {
  readonly modes = MODES;
  readonly rays = [0, 1, 2, 3, 4, 5, 6, 7];
  readonly springCss = SPRING_CALM_CSS;

  readonly mode = signal<IslandMode>('running');
  readonly expanded = signal(false);

  readonly canExpand = computed(() => this.mode() !== 'idle');
  readonly showTray = computed(() => this.expanded() && this.canExpand());
  readonly modeLabel = computed(() => MODE_LABELS[this.mode()]);

  selectMode(next: IslandMode): void {
    this.mode.set(next);
    if (next === 'idle') this.expanded.set(false);
  }

  toggleExpand(): void {
    if (!this.canExpand()) return;
    this.expanded.update((v) => !v);
  }

  approveHeadline(): void {
    this.mode.set('done');
    this.expanded.set(false);
  }
}
