import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { copyToClipboard } from '../foundation/motion';

type RunnerKey = 'npx' | 'pnpm' | 'bun';

interface RunnerSpec {
  key: RunnerKey;
  label: string;
  baseCmd: string;
  hint: string;
}

const RUNNERS: RunnerSpec[] = [
  { key: 'npx', label: 'npx', baseCmd: 'npx @acme/agent-kit init', hint: 'Node 20+ · Zero global install' },
  { key: 'pnpm', label: 'pnpm', baseCmd: 'pnpm dlx @acme/agent-kit init', hint: 'Content-addressable store cache' },
  { key: 'bun', label: 'bun', baseCmd: 'bunx @acme/agent-kit init', hint: 'Fastest local cold start' },
];

@Component({
  selector: 'aui-install-command-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-frame p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg class="h-4 w-4 shrink-0 text-[var(--fg-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">Install CLI</span>
        </div>

        <div role="tablist" aria-label="Package runner" class="surface-inset inline-flex items-center gap-0.5 p-0.5">
          @for (item of runners; track item.key) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="runner() === item.key"
              (click)="runner.set(item.key)"
              class="font-mono-code cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[11px] font-medium text-[var(--fg-muted)] transition-all duration-150 outline-none hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-sky-500/35 aria-selected:bg-[var(--surface)] aria-selected:text-[var(--fg-strong)] aria-selected:shadow-[var(--shadow-card)]"
            >
              {{ item.label }}
            </button>
          }
        </div>
      </div>

      <div class="surface-inset mt-3.5 flex items-center justify-between gap-2 px-3.5 py-2.5">
        <div class="flex min-w-0 items-center gap-2 overflow-hidden">
          <span aria-hidden="true" class="font-mono-code select-none text-[12px] text-[var(--fg-subtle)]">$</span>
          @for (cmd of [command()]; track cmd) {
            <code class="font-mono-code ui-blur-roll-in min-w-0 truncate text-[12px] text-[var(--fg-strong)]">
              {{ cmd }}
            </code>
          }
        </div>

        <button
          type="button"
          (click)="copyCommand()"
          [attr.aria-label]="copied() ? 'Copied' : 'Copy command'"
          class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-[11.5px] font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-hover)] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
        >
          <span class="relative grid h-3.5 w-3.5 place-items-center">
            <svg class="ui-copy-icon absolute h-3 w-3" [attr.data-hidden]="copied()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <svg class="ui-copy-icon absolute h-3 w-3 text-[#1e9e68]" [attr.data-hidden]="!copied()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <span>{{ copied() ? 'Copied' : 'Copy' }}</span>
        </button>
      </div>

      <div class="surface-hairline-row mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-3">
        @for (hint of [activeRunner().hint]; track hint) {
          <span class="ui-blur-roll-in text-[11.5px] text-[var(--fg-muted)]">{{ hint }}</span>
        }

        <button
          type="button"
          role="switch"
          [attr.aria-checked]="skipPrompts()"
          (click)="skipPrompts.set(!skipPrompts())"
          class="font-mono-code cursor-pointer rounded-[6px] border-[0.5px] border-[var(--hairline)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--fg-muted)] transition-colors duration-150 outline-none hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-sky-500/35 aria-checked:border-[var(--hairline-strong)] aria-checked:bg-[var(--surface)] aria-checked:text-[var(--fg-strong)] aria-checked:shadow-[var(--shadow-hairline)]"
        >
          --yes
        </button>
      </div>
    </div>
  `,
})
export class InstallCommandBarComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly runners = RUNNERS;

  readonly runner = signal<RunnerKey>('npx');
  readonly skipPrompts = signal(false);
  readonly copied = signal(false);

  readonly activeRunner = computed(() => RUNNERS.find((r) => r.key === this.runner()) ?? RUNNERS[0]);
  readonly command = computed(() =>
    this.skipPrompts() ? `${this.activeRunner().baseCmd} --yes` : this.activeRunner().baseCmd
  );

  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.copyTimer) clearTimeout(this.copyTimer);
    });
  }

  copyCommand(): void {
    void copyToClipboard(this.command());
    this.copied.set(true);
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copied.set(false), 1600);
  }
}
