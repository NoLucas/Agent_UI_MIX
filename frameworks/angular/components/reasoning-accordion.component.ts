import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { copyToClipboard, prefersReducedMotion } from '../foundation/motion';

interface ThoughtStep {
  phase: string;
  detail: string;
  elapsed: number;
}

const THOUGHT_STEPS: ThoughtStep[] = [
  {
    phase: 'Comparing 5 competitor tiers',
    detail: 'Comparing annual vs. monthly conversion rates across the 5 competitor tiers…',
    elapsed: 0.6,
  },
  {
    phase: 'Checking Stripe proration rules',
    detail: 'Checking Stripe proration rules when WELCOME20 stacks with annual billing…',
    elapsed: 1.9,
  },
  {
    phase: 'Drafting tier positioning',
    detail: 'Drafting concise tier positioning that keeps enterprise custom-quoted.',
    elapsed: 3.2,
  },
];

const ANSWER_TEXT =
  'Lead with annual savings (20% off) in the billing toggle while keeping monthly pricing transparent below. Apply WELCOME20 after annual proration so checkout totals match the quoted $79/mo.';

@Component({
  selector: 'aui-reasoning-accordion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-frame flex flex-col p-5">
      <div class="mb-3.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg class="h-3.5 w-3.5 text-[var(--fg-subtle)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
            <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">Reasoning Accordion</span>
        </div>

        <div class="flex items-center gap-1">
          @if (isDone()) {
            <button
              type="button"
              (click)="copyAnswer()"
              [attr.aria-label]="copied() ? 'Copied' : 'Copy answer'"
              class="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] px-1.5 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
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
          }
          <button
            type="button"
            (click)="replay()"
            class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
          >
            <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" />
            </svg>
            Replay
          </button>
        </div>
      </div>

      <div class="surface-inset rounded-[8px] px-3.5 py-2.5">
        <button
          type="button"
          (click)="toggleTrace()"
          [attr.aria-expanded]="expanded()"
          class="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[12px] outline-none"
        >
          <span class="inline-flex min-w-0 items-center gap-2 font-medium">
            @if (isThinking()) {
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" class="ui-ray-spinner shrink-0 text-[var(--fg-muted)]" aria-hidden="true">
                @for (ray of rays; track ray) {
                  <line x1="8" y1="2.2" x2="8" y2="5.1" [attr.transform]="'rotate(' + ray * 45 + ' 8 8)'" [style.animation-delay.ms]="(ray - 8) * 100" />
                }
              </svg>
            } @else {
              <svg
                class="h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                [style.transform]="expanded() ? 'rotate(90deg)' : 'rotate(0deg)'"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            }

            @for (label of [phaseLabel()]; track label) {
              <span
                [attr.data-thinking]="isThinking()"
                [class.ui-shimmer-text]="isThinking()"
                class="ui-blur-roll-in truncate text-[12px] font-medium data-[thinking=false]:text-[var(--fg-muted)]"
              >
                {{ label }}
              </span>
            }

            @if (isThinking()) {
              <span class="font-mono-num rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-subtle)]">
                {{ thoughtSec().toFixed(1) }}s
              </span>
            }
          </span>

          <span class="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]">
            @if (isDone()) {
              <span data-checked="true" class="ui-check-circle inline-grid h-3 w-3 place-items-center rounded-full bg-[#1e9e68]">
                <svg viewBox="0 0 24 24" width="8" height="8" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                </svg>
              </span>
            }
            <span>{{ expanded() ? 'Hide' : 'Show trace' }}</span>
          </span>
        </button>

        <div class="ui-fold ui-fold-calm" [attr.data-open]="expanded()">
          <div class="ui-fold-inner" [attr.aria-hidden]="!expanded()">
            <div class="mt-2.5 space-y-1.5 border-l border-[var(--hairline-strong)] pl-3 pb-0.5 text-[11.5px] leading-relaxed">
              @for (step of visibleThoughts(); track step.phase; let last = $last) {
                <p
                  [attr.data-latest]="isThinking() && last"
                  class="text-[var(--fg-subtle)] transition-colors duration-300 data-[latest=true]:text-[var(--fg-muted)]"
                >
                  {{ step.detail }}
                </p>
              }
            </div>
          </div>
        </div>
      </div>

      <div class="mt-3.5 min-h-[64px] border-t border-[var(--hairline)] pt-3.5 text-[13px] leading-relaxed text-[var(--fg-strong)]">
        @if (answerChars() > 0) {
          <p>
            {{ streamedAnswer() }}@if (phase() === 'answering') {
              <span class="ml-0.5 inline-block h-[13px] w-[1.5px] translate-y-[2px] bg-[#0190fe]"></span>
            }
          </p>
        } @else {
          <span
            [attr.data-thinking]="isThinking()"
            [class.ui-shimmer-text]="isThinking()"
            class="text-[12px] data-[thinking=false]:text-[var(--fg-subtle)]"
          >
            Synthesizing final recommendation…
          </span>
        }
      </div>
    </div>
  `,
})
export class ReasoningAccordionComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly rays = [0, 1, 2, 3, 4, 5, 6, 7];

  private readonly reduced = prefersReducedMotion();
  readonly phase = signal<'thinking' | 'answering' | 'done'>(this.reduced ? 'done' : 'thinking');
  readonly thoughtCount = signal(this.reduced ? THOUGHT_STEPS.length : 1);
  readonly expanded = signal(!this.reduced);
  readonly answerChars = signal(this.reduced ? ANSWER_TEXT.length : 0);
  readonly thoughtSec = signal(this.reduced ? 3.8 : THOUGHT_STEPS[0].elapsed);
  readonly copied = signal(false);

  readonly isThinking = computed(() => this.phase() === 'thinking');
  readonly isDone = computed(() => this.phase() === 'done');
  readonly visibleThoughts = computed(() => THOUGHT_STEPS.slice(0, this.thoughtCount()));
  readonly streamedAnswer = computed(() => ANSWER_TEXT.slice(0, this.answerChars()));
  readonly phaseLabel = computed(() => {
    if (!this.isThinking()) return `Thought for ${this.thoughtSec().toFixed(1)}s`;
    return THOUGHT_STEPS[Math.min(this.thoughtCount() - 1, THOUGHT_STEPS.length - 1)].phase;
  });

  private stepTimer: ReturnType<typeof setTimeout> | null = null;
  private streamTimer: ReturnType<typeof setInterval> | null = null;
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (!this.reduced) this.scheduleNextThought();
    this.destroyRef.onDestroy(() => this.clearTimers());
  }

  toggleTrace(): void {
    this.expanded.update((v) => !v);
  }

  replay(): void {
    this.clearTimers();
    this.phase.set('thinking');
    this.thoughtCount.set(1);
    this.thoughtSec.set(THOUGHT_STEPS[0].elapsed);
    this.answerChars.set(0);
    this.expanded.set(true);
    this.scheduleNextThought();
  }

  copyAnswer(): void {
    void copyToClipboard(ANSWER_TEXT);
    this.copied.set(true);
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copied.set(false), 1600);
  }

  private scheduleNextThought(): void {
    this.stepTimer = setTimeout(() => {
      const count = this.thoughtCount();
      if (count < THOUGHT_STEPS.length) {
        this.thoughtCount.set(count + 1);
        this.thoughtSec.set(THOUGHT_STEPS[count].elapsed);
        this.scheduleNextThought();
      } else {
        this.thoughtSec.set(3.8);
        this.phase.set('answering');
        this.expanded.set(false);
        this.startStreamingAnswer();
      }
    }, 1800);
  }

  private startStreamingAnswer(): void {
    this.streamTimer = setInterval(() => {
      const next = Math.min(ANSWER_TEXT.length, this.answerChars() + 3);
      this.answerChars.set(next);
      if (next >= ANSWER_TEXT.length) {
        if (this.streamTimer) clearInterval(this.streamTimer);
        this.streamTimer = null;
        this.phase.set('done');
      }
    }, 32);
  }

  private clearTimers(): void {
    if (this.stepTimer) clearTimeout(this.stepTimer);
    if (this.streamTimer) clearInterval(this.streamTimer);
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.stepTimer = null;
    this.streamTimer = null;
    this.copyTimer = null;
  }
}
