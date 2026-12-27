import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

export type PlanStepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';
export type PlanPhase = 'review' | 'running' | 'stopped' | 'done' | 'cancelled';

export interface PlanStep {
  id: string;
  title: string;
  status: PlanStepStatus;
  tools?: string[];
  durationSec?: number;
  error?: string;
}

const DEFAULT_STEPS: PlanStep[] = [
  { id: 's1', title: 'Pull Q3 revenue and ARR', status: 'pending', tools: ['Sheets', 'Stripe'] },
  { id: 's2', title: 'Summarize product launches', status: 'pending', tools: ['Docs'] },
  { id: 's3', title: 'Draft the board memo', status: 'pending', tools: ['Docs'] },
  { id: 's4', title: 'Build the KPI slides', status: 'pending', tools: ['Slides', 'Chart'] },
  { id: 's5', title: 'Send the draft to Maya for review', status: 'pending', tools: ['Mail'] },
];

const TARGET_DURATIONS = [1.6, 2.0, 1.7, 1.9, 1.5];

@Component({
  selector: 'aui-agent-plan',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-frame relative flex flex-col overflow-hidden">
      <div class="px-5 pt-4 pb-2.5">
        <div class="flex items-center justify-between gap-2 text-[11.5px] text-[var(--fg-subtle)]">
          <span class="inline-flex items-center gap-1.5">
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m3 17 2 2 4-4" /><path d="m3 7 2 2 4-4" />
              <path d="M13 6h8" /><path d="M13 12h8" /><path d="M13 18h8" />
            </svg>
            Plan · {{ steps().length }} {{ steps().length === 1 ? 'step' : 'steps' }}
          </span>
          @if (phase() === 'review') {
            <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{{ estimatedTime() }}</span>
          } @else {
            <span class="font-mono-num text-[11px] text-[var(--fg-muted)]">{{ completedCount() }}/{{ steps().length }}</span>
          }
        </div>
        <h3 class="mt-1 text-[14.5px] font-medium tracking-[-0.015em] text-[var(--fg)]">{{ title() }}</h3>

        <div class="ui-fold data-[open=true]:mt-2.5" [attr.data-open]="showProgressBar()">
          <div class="ui-fold-inner">
            <div class="relative h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <span
                [attr.data-phase]="phase()"
                class="absolute inset-0 origin-left overflow-hidden rounded-full bg-[#0190fe] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[phase=done]:bg-[#1e9e68] data-[phase=stopped]:bg-[#e5484d]"
                [style.transform]="'scaleX(' + progressScale() + ')'"
              >
                @for (tick of [completedCount()]; track tick) {
                  <span class="ui-bar-shine absolute inset-0"></span>
                }
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex-1 px-4 py-1">
        <ol class="space-y-0.5">
          @for (step of steps(); track step.id; let i = $index) {
            <li
              [attr.data-status]="step.status"
              class="group flex items-start gap-2.5 rounded-[7px] px-2 py-2 transition-colors duration-150 hover:bg-[var(--surface-subtle)] data-[status=failed]:bg-rose-500/[0.055] data-[status=running]:bg-sky-500/[0.055]"
            >
              <div class="mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center">
                @switch (step.status) {
                  @case ('done') {
                    <span data-checked="true" class="ui-check-circle relative inline-grid h-4 w-4 place-items-center rounded-full bg-[var(--aui-blue)]">
                      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                      </svg>
                    </span>
                  }
                  @case ('running') {
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" class="ui-ray-spinner shrink-0 text-[#0190fe]" aria-hidden="true">
                      @for (ray of rays; track ray) {
                        <line x1="8" y1="2.2" x2="8" y2="5.1" [attr.transform]="'rotate(' + ray * 45 + ' 8 8)'" [style.animation-delay.ms]="(ray - 8) * 100" />
                      }
                    </svg>
                  }
                  @case ('failed') {
                    <svg class="h-3.5 w-3.5 text-[#e5484d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  }
                  @default {
                    <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{{ i + 1 }}</span>
                  }
                }
              </div>

              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                  @if (phase() === 'review') {
                    <input
                      type="text"
                      [value]="step.title"
                      (input)="editStep(step.id, $event)"
                      [attr.aria-label]="'Step ' + (i + 1)"
                      class="w-full bg-transparent text-[13px] text-[var(--fg)] outline-none focus:text-sky-700 dark:focus:text-sky-300"
                    />
                  } @else {
                    <span
                      [attr.data-done]="step.status === 'done' || step.status === 'skipped'"
                      [attr.data-status]="step.status"
                      class="ui-strike-line text-[13px] leading-snug text-[var(--fg-subtle)] data-[status=done]:text-[var(--fg-muted)] data-[status=failed]:font-medium data-[status=failed]:text-[#e5484d] data-[status=running]:font-medium data-[status=running]:text-[var(--fg)]"
                    >
                      {{ step.title }}
                    </span>
                  }

                  <div class="flex shrink-0 items-center gap-1.5">
                    @if (phase() === 'review' && step.tools?.length) {
                      @for (tool of step.tools; track tool) {
                        <span class="rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] font-medium text-[var(--fg-muted)]">{{ tool }}</span>
                      }
                    }
                    @if (phase() === 'review' && steps().length > 1) {
                      <button
                        type="button"
                        (click)="removeStep(step.id)"
                        aria-label="Remove step"
                        class="cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] opacity-0 transition-opacity hover:text-[#e5484d] group-hover:opacity-100"
                      >
                        <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" />
                        </svg>
                      </button>
                    }
                    @if ((step.status === 'done' || step.status === 'running') && step.durationSec !== undefined) {
                      <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{{ step.durationSec.toFixed(1) }}s</span>
                    }
                    @if (step.status === 'skipped') {
                      <span class="text-[10.5px] text-[var(--fg-subtle)]">Skipped</span>
                    }
                  </div>
                </div>

                <div class="ui-fold" [attr.data-open]="step.status === 'failed' && !!step.error">
                  <div class="ui-fold-inner">
                    <p class="mt-1 text-[11.5px] text-[#e5484d]">{{ step.error }}</p>
                  </div>
                </div>
              </div>
            </li>
          }
        </ol>

        <div class="ui-fold" [attr.data-open]="phase() === 'review'">
          <div class="ui-fold-inner">
            <div class="mt-1.5 pl-1.5">
              @if (adding()) {
                <form (submit)="submitNewStep($event)" class="flex items-center gap-1.5">
                  <input
                    type="text"
                    [value]="newStepText()"
                    (input)="onNewStepInput($event)"
                    placeholder="Add a step..."
                    class="flex-1 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[12.5px] text-[var(--fg)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-sky-500/30"
                  />
                  <button type="submit" class="h-6 cursor-pointer rounded-[6px] bg-zinc-900 px-2.5 text-[11px] font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950">Add</button>
                  <button type="button" (click)="cancelAdd()" class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]">Cancel</button>
                </form>
              } @else {
                <button type="button" (click)="adding.set(true)" class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">
                  + Add step
                </button>
              }
            </div>
          </div>
        </div>
      </div>

      <div class="mt-2 flex items-center justify-between gap-2 border-t border-[var(--hairline)] px-5 py-3">
        @switch (phase()) {
          @case ('review') {
            <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">Ready · {{ estimatedTime() }}</span>
            <div class="flex items-center gap-1.5">
              <button type="button" (click)="phase.set('cancelled')" class="h-7 cursor-pointer rounded-[7px] px-2.5 text-[11.5px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">Cancel</button>
              <button type="button" (click)="startRun()" class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-zinc-900 px-3 text-[11.5px] font-medium text-white shadow-[0_1px_1px_rgba(0,0,0,0.12)] hover:bg-zinc-800 active:scale-[0.975] dark:bg-zinc-100 dark:text-zinc-950">
                Run plan
                <svg class="h-2.5 w-2.5 fill-current" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>
              </button>
            </div>
          }
          @case ('running') {
            <span class="inline-flex items-center gap-2 text-[12px]">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" class="ui-ray-spinner text-[#0190fe]" aria-hidden="true">
                @for (ray of rays; track ray) {
                  <line x1="8" y1="2.2" x2="8" y2="5.1" [attr.transform]="'rotate(' + ray * 45 + ' 8 8)'" [style.animation-delay.ms]="(ray - 8) * 100" />
                }
              </svg>
              <span class="ui-shimmer-text font-medium">Running · {{ activeStepNumber() }} of {{ steps().length }}</span>
            </span>
            <span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">{{ elapsedLabel() }}s</span>
          }
          @case ('stopped') {
            <span class="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#e5484d]">
              Stopped · step {{ failedIndex() + 1 }} failed
            </span>
            <div class="flex items-center gap-1.5">
              <button type="button" (click)="skipFailedStep()" class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]">Skip</button>
              <button type="button" (click)="retryFailedStep()" class="h-6 cursor-pointer rounded-[6px] bg-zinc-900 px-2.5 text-[11px] font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950">Retry step</button>
            </div>
          }
          @case ('done') {
            <span class="font-mono-num inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1e9e68]">
              Done in {{ elapsedLabel() }}s
            </span>
            <button type="button" (click)="resetPlan()" class="h-6 cursor-pointer rounded-[6px] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]">Run again</button>
          }
          @case ('cancelled') {
            <span class="text-[12px] text-[var(--fg-subtle)]">Plan cancelled</span>
            <button type="button" (click)="resetPlan()" class="h-6 cursor-pointer rounded-[6px] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]">Restore</button>
          }
        }
      </div>
    </div>
  `,
})
export class AgentPlanComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly rays = [0, 1, 2, 3, 4, 5, 6, 7];

  readonly title = input('Prepare the Q3 board update');
  readonly estimatedTime = input('~2 min');

  readonly steps = signal<PlanStep[]>(DEFAULT_STEPS.map((s) => ({ ...s })));
  readonly phase = signal<PlanPhase>('review');
  readonly elapsedSec = signal(0);
  readonly adding = signal(false);
  readonly newStepText = signal('');

  readonly completedCount = computed(() =>
    this.steps().filter((s) => s.status === 'done' || s.status === 'skipped').length
  );
  readonly runningIndex = computed(() => this.steps().findIndex((s) => s.status === 'running'));
  readonly failedIndex = computed(() => this.steps().findIndex((s) => s.status === 'failed'));
  readonly activeStepNumber = computed(() => {
    const idx = this.runningIndex();
    return idx >= 0 ? idx + 1 : Math.min(this.steps().length, this.completedCount() + 1);
  });
  readonly showProgressBar = computed(() => this.phase() !== 'review' && this.phase() !== 'cancelled');
  readonly progressScale = computed(() => {
    const total = this.steps().length;
    return total > 0 ? Math.max(0.05, this.completedCount() / total) : 0.05;
  });
  readonly elapsedLabel = computed(() => Math.max(1, Math.round(this.elapsedSec())));

  private timerId: ReturnType<typeof setInterval> | null = null;
  private runStartMs = 0;
  private stepStartMs = 0;
  private failedOnce = false;

  constructor() {
    this.destroyRef.onDestroy(() => this.stopTimer());
  }

  startRun(): void {
    this.stopTimer();
    const now = performance.now();
    this.runStartMs = now;
    this.stepStartMs = now;
    this.elapsedSec.set(0);
    this.phase.set('running');
    this.steps.update((list) =>
      list.map((s, idx) => ({
        ...s,
        status: idx === 0 ? 'running' : 'pending',
        durationSec: idx === 0 ? 0 : undefined,
        error: undefined,
      }))
    );
    this.startTimer();
  }

  retryFailedStep(): void {
    const idx = this.failedIndex();
    if (idx < 0) return;
    this.stepStartMs = performance.now();
    this.steps.update((list) =>
      list.map((s, i) => (i === idx ? { ...s, status: 'running', durationSec: 0, error: undefined } : s))
    );
    this.phase.set('running');
    this.startTimer();
  }

  skipFailedStep(): void {
    const idx = this.failedIndex();
    if (idx < 0) return;
    this.stepStartMs = performance.now();
    let hasNext = false;
    this.steps.update((list) => {
      const nextIdx = list.findIndex((s, i) => i > idx && s.status === 'pending');
      hasNext = nextIdx >= 0;
      return list.map((s, i) => {
        if (i === idx) return { ...s, status: 'skipped', error: undefined };
        if (i === nextIdx) return { ...s, status: 'running', durationSec: 0 };
        return s;
      });
    });
    if (hasNext) {
      this.phase.set('running');
      this.startTimer();
    } else {
      this.stopTimer();
      this.phase.set('done');
    }
  }

  resetPlan(): void {
    this.stopTimer();
    this.failedOnce = false;
    this.elapsedSec.set(0);
    this.phase.set('review');
    this.steps.set(DEFAULT_STEPS.map((s) => ({ ...s, status: 'pending', durationSec: undefined, error: undefined })));
  }

  editStep(id: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.steps.update((list) => list.map((s) => (s.id === id ? { ...s, title: value } : s)));
  }

  removeStep(id: string): void {
    this.steps.update((list) => list.filter((s) => s.id !== id));
  }

  onNewStepInput(event: Event): void {
    this.newStepText.set((event.target as HTMLInputElement).value);
  }

  submitNewStep(event: Event): void {
    event.preventDefault();
    const trimmed = this.newStepText().trim();
    if (!trimmed) return;
    this.steps.update((list) => [...list, { id: `step-${Date.now()}`, title: trimmed, status: 'pending', tools: ['Agent'] }]);
    this.cancelAdd();
  }

  cancelAdd(): void {
    this.newStepText.set('');
    this.adding.set(false);
  }

  private startTimer(): void {
    this.stopTimer();
    this.timerId = setInterval(() => this.tick(), 100);
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private tick(): void {
    const now = performance.now();
    this.elapsedSec.set((now - this.runStartMs) / 1000);
    const list = this.steps();
    const idx = list.findIndex((s) => s.status === 'running');
    if (idx < 0) return;

    const target = TARGET_DURATIONS[idx] ?? 1.6;
    const stepElapsed = (now - this.stepStartMs) / 1000;
    if (stepElapsed < target) {
      this.steps.set(list.map((s, i) => (i === idx ? { ...s, durationSec: Number(stepElapsed.toFixed(1)) } : s)));
      return;
    }

    if (list[idx].id === 's4' && !this.failedOnce) {
      this.failedOnce = true;
      this.stopTimer();
      this.phase.set('stopped');
      this.steps.set(
        list.map((s, i) => (i === idx ? { ...s, status: 'failed', durationSec: undefined, error: 'Slides API timed out after 30s' } : s))
      );
      return;
    }

    const nextIdx = list.findIndex((s, i) => i > idx && s.status === 'pending');
    this.stepStartMs = now;
    if (nextIdx < 0) {
      this.stopTimer();
      this.phase.set('done');
      this.steps.set(list.map((s, i) => (i === idx ? { ...s, status: 'done', durationSec: target } : s)));
      return;
    }

    this.steps.set(
      list.map((s, i) => {
        if (i === idx) return { ...s, status: 'done', durationSec: target };
        if (i === nextIdx) return { ...s, status: 'running', durationSec: 0 };
        return s;
      })
    );
  }
}
