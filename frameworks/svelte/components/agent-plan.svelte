<script lang="ts">
  import { untrack } from 'svelte';
  import { flip } from 'svelte/animate';
  import {
    AlertCircle,
    FastForward,
    ListChecks,
    Play,
    Plus,
    RotateCcw,
    Trash2,
  } from 'lucide-svelte';
  import { easeAffectUI, silkyFly } from '../foundation/motion';

  export type PlanPhase = 'review' | 'running' | 'stopped' | 'done' | 'cancelled';
  export type StepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';

  export interface PlanStep {
    id: string;
    title: string;
    status: StepStatus;
    durationSec?: number;
    error?: string;
    tools?: string[];
  }

  interface Props {
    title?: string;
    estimatedTime?: string;
    initialSteps?: PlanStep[];
    class?: string;
  }

  const DEFAULT_STEPS: PlanStep[] = [
    { id: 's1', title: 'Pull Q3 revenue and ARR', status: 'pending', tools: ['sheet', 'stripe'] },
    { id: 's2', title: 'Summarize product launches', status: 'pending', tools: ['doc'] },
    { id: 's3', title: 'Draft the board memo', status: 'pending', tools: ['doc'] },
    { id: 's4', title: 'Build the KPI slides', status: 'pending', tools: ['slides', 'chart'] },
    { id: 's5', title: 'Send the draft to Maya for review', status: 'pending', tools: ['mail'] },
  ];

  const TARGET_DURATIONS = [1.8, 2.2, 1.8, 2.1, 1.6];

  let {
    title = 'Prepare the Q3 board update',
    estimatedTime = '~2 min',
    initialSteps = DEFAULT_STEPS,
    class: className = '',
  }: Props = $props();

  function cloneSteps(source: PlanStep[]): PlanStep[] {
    return source.map((s) => ({
      ...s,
      status: 'pending',
      durationSec: undefined,
      error: undefined,
    }));
  }

  let steps = $state<PlanStep[]>(untrack(() => cloneSteps(initialSteps)));
  let phase = $state<PlanPhase>('review');
  let elapsedSec = $state(0);
  let adding = $state(false);
  let newStepText = $state('');

  // Plain non-reactive refs for wall-clock timing
  let runStartMs = 0;
  let stepStartMs = 0;
  let failedOnce = false;

  const runningIdx = $derived(steps.findIndex((s) => s.status === 'running'));
  const failedIdx = $derived(steps.findIndex((s) => s.status === 'failed'));
  const completedCount = $derived(
    steps.filter((s) => s.status === 'done' || s.status === 'skipped').length
  );
  const activeStepNumber = $derived(
    runningIdx >= 0 ? runningIdx + 1 : Math.min(steps.length, completedCount + 1)
  );
  const progressRatio = $derived(steps.length > 0 ? completedCount / steps.length : 0);
  const showProgressBar = $derived(phase !== 'review' && phase !== 'cancelled');

  $effect(() => {
    if (phase !== 'running') return;

    const timer = window.setInterval(() => {
      const now = performance.now();
      elapsedSec = (now - runStartMs) / 1000;

      const idx = steps.findIndex((s) => s.status === 'running');
      if (idx === -1) return;

      const target = TARGET_DURATIONS[idx] ?? 1.8;
      const stepElapsed = (now - stepStartMs) / 1000;
      const current = steps[idx];

      if (stepElapsed < target) {
        steps[idx].durationSec = Number(stepElapsed.toFixed(1));
        return;
      }

      if (current.id === 's4' && !failedOnce) {
        failedOnce = true;
        steps[idx].status = 'failed';
        steps[idx].durationSec = undefined;
        steps[idx].error = 'Slides API timed out after 30s';
        phase = 'stopped';
        return;
      }

      steps[idx].status = 'done';
      steps[idx].durationSec = target;

      const nextIdx = steps.findIndex((s, i) => i > idx && s.status === 'pending');
      stepStartMs = now;
      if (nextIdx === -1) {
        phase = 'done';
      } else {
        steps[nextIdx].status = 'running';
        steps[nextIdx].durationSec = 0.0;
      }
    }, 100);

    return () => window.clearInterval(timer);
  });

  function startRun() {
    const now = performance.now();
    runStartMs = now;
    stepStartMs = now;
    elapsedSec = 0;
    phase = 'running';
    steps = steps.map((s, idx) => ({
      ...s,
      status: idx === 0 ? 'running' : 'pending',
      durationSec: idx === 0 ? 0.0 : undefined,
      error: undefined,
    }));
  }

  function resetPlan() {
    failedOnce = false;
    steps = cloneSteps(initialSteps);
    phase = 'review';
    elapsedSec = 0;
  }

  function retryStep(id: string) {
    stepStartMs = performance.now();
    steps = steps.map((s) =>
      s.id === id ? { ...s, status: 'running', durationSec: 0.0, error: undefined } : s
    );
    phase = 'running';
  }

  function skipStep(id: string) {
    stepStartMs = performance.now();
    const idx = steps.findIndex((s) => s.id === id);
    const nextIdx = steps.findIndex((s, i) => i > idx && s.status === 'pending');
    steps = steps.map((s, i) => {
      if (i === idx) return { ...s, status: 'skipped', error: undefined };
      if (i === nextIdx) return { ...s, status: 'running', durationSec: 0.0 };
      return s;
    });
    phase = nextIdx === -1 ? 'done' : 'running';
  }

  function removeStep(id: string) {
    if (steps.length <= 1) return;
    steps = steps.filter((s) => s.id !== id);
  }

  function handleAddSubmit(e: SubmitEvent) {
    e.preventDefault();
    const trimmed = newStepText.trim();
    if (!trimmed) return;
    steps = [...steps, { id: `custom-${Date.now()}`, title: trimmed, status: 'pending', tools: ['agent'] }];
    newStepText = '';
    adding = false;
  }
</script>

{#snippet raySpinner(size = 14, cls = '')}
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" class="ui-ray-spinner shrink-0 {cls}">
    {#each [0, 1, 2, 3, 4, 5, 6, 7] as i}
      <line x1="8" y1="2.2" x2="8" y2="5.1" transform="rotate({i * 45} 8 8)" style="animation-delay: {(i - 8) * 100}ms" />
    {/each}
  </svg>
{/snippet}

{#snippet checkCircle(size = 16, cls = '')}
  <span
    data-checked="true"
    style:width="{size}px"
    style:height="{size}px"
    class="ui-check-circle relative inline-grid shrink-0 place-items-center rounded-full bg-[var(--chart-blue)] {cls}"
  >
    <svg viewBox="0 0 24 24" width={Math.round(size * 0.72)} height={Math.round(size * 0.72)} fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
    </svg>
  </span>
{/snippet}

<div class="surface-frame relative flex flex-col overflow-hidden {className}">
  <!-- Header -->
  <div class="px-5 pt-4.5 pb-2.5">
    <div class="flex items-center justify-between gap-2 text-[11.5px] text-[var(--fg-subtle)]">
      <span class="inline-flex items-center gap-1.5">
        <ListChecks class="h-3.5 w-3.5" />
        Plan · <span class="font-mono-num">{steps.length} {steps.length === 1 ? 'step' : 'steps'}</span>
      </span>
      {#if phase === 'review'}
        <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{estimatedTime}</span>
      {:else}
        <span class="font-mono-num text-[11px] text-[var(--fg-muted)]">{completedCount}/{steps.length}</span>
      {/if}
    </div>
    <h3 class="mt-1 text-[14.5px] font-medium tracking-[-0.015em] text-[var(--fg)]">{title}</h3>

    <!-- ScaleX Progress Bar with Traveling Shine -->
    <div class="ui-fold {showProgressBar ? 'mt-2.5' : 'mt-0'}" data-open={showProgressBar ? 'true' : 'false'}>
      <div class="ui-fold-inner" aria-hidden={!showProgressBar}>
        <div class="relative h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
          <span
            class="absolute inset-0 origin-left overflow-hidden rounded-full transition-transform duration-700 ease-[var(--ease-silky)] {phase === 'stopped' ? 'bg-rose-500/85' : phase === 'done' ? 'bg-emerald-500/90' : 'bg-[var(--chart-blue)]'}"
            style:transform="scaleX({Math.max(0.05, progressRatio)})"
          >
            {#key completedCount}
              <span class="ui-bar-shine absolute inset-0"></span>
            {/key}
          </span>
        </div>
      </div>
    </div>
  </div>

  <!-- Steps -->
  <div class="flex-1 px-4 py-1">
    <ol class="space-y-0.5">
      {#each steps as step, index (step.id)}
        {@const isDone = step.status === 'done'}
        {@const isRunning = step.status === 'running'}
        {@const isFailed = step.status === 'failed'}
        {@const isSkipped = step.status === 'skipped'}
        <li
          animate:flip={{ duration: 280, easing: easeAffectUI }}
          in:silkyFly={{ y: -3, duration: 240 }}
          class="group flex items-start gap-2.5 rounded-[7px] px-2 py-2 transition-colors duration-150 {isRunning ? 'bg-sky-500/[0.055] dark:bg-sky-400/[0.08]' : isFailed ? 'bg-rose-500/[0.055] dark:bg-rose-400/[0.08]' : 'hover:bg-[var(--surface-subtle)]'}"
        >
          <div class="mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center">
            {#if isDone}
              {@render checkCircle(16)}
            {:else if isRunning}
              {@render raySpinner(14, 'text-sky-500')}
            {:else if isFailed}
              <AlertCircle class="h-3.5 w-3.5 text-rose-500" />
            {:else}
              <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{index + 1}</span>
            {/if}
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              {#if phase === 'review'}
                <input
                  type="text"
                  bind:value={step.title}
                  aria-label="Step {index + 1}"
                  class="w-full bg-transparent text-[13px] text-[var(--fg)] outline-none focus:text-sky-700 dark:focus:text-sky-300"
                />
              {:else}
                <span
                  data-done={isDone || isSkipped ? 'true' : 'false'}
                  class="ui-strike-line text-[13px] leading-snug {isDone ? 'text-[var(--fg-muted)]' : isRunning ? 'font-medium text-[var(--fg)]' : isFailed ? 'font-medium text-rose-700 dark:text-rose-300' : 'text-[var(--fg-subtle)]'}"
                >
                  {step.title}
                </span>
              {/if}

              <div class="flex shrink-0 items-center gap-1.5">
                {#if phase === 'review' && step.tools}
                  {#each step.tools as tool}
                    <span class="font-mono-code rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]">{tool}</span>
                  {/each}
                {/if}
                {#if phase === 'review' && steps.length > 1}
                  <button
                    type="button"
                    onclick={() => removeStep(step.id)}
                    aria-label="Remove step"
                    class="cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100"
                  >
                    <Trash2 class="h-3 w-3" />
                  </button>
                {/if}
                {#if (isDone || isRunning) && step.durationSec !== undefined}
                  <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{step.durationSec.toFixed(1)}s</span>
                {/if}
                {#if isSkipped}
                  <span class="text-[10.5px] text-[var(--fg-subtle)]">Skipped</span>
                {/if}
              </div>
            </div>

            <div class="ui-fold" data-open={isFailed && step.error ? 'true' : 'false'}>
              <div class="ui-fold-inner" aria-hidden={!(isFailed && step.error)}>
                <p class="mt-1 text-[11.5px] text-rose-600 dark:text-rose-400">{step.error}</p>
              </div>
            </div>
          </div>
        </li>
      {/each}
    </ol>

    <!-- Add Step Form -->
    <div class="ui-fold" data-open={phase === 'review' ? 'true' : 'false'}>
      <div class="ui-fold-inner" aria-hidden={phase !== 'review'}>
        <div class="mt-1.5 pl-1.5">
          {#if adding}
            <form onsubmit={handleAddSubmit} class="flex items-center gap-1.5">
              <input
                type="text"
                bind:value={newStepText}
                placeholder="Add a step..."
                class="flex-1 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[12.5px] text-[var(--fg)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-sky-500/30"
              />
              <button type="submit" class="inline-flex h-6 cursor-pointer items-center rounded-[6px] bg-zinc-900 px-2 text-[11px] font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950">Add</button>
              <button type="button" onclick={() => { adding = false; newStepText = ''; }} class="inline-flex h-6 cursor-pointer items-center rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]">Cancel</button>
            </form>
          {:else}
            <button type="button" onclick={() => (adding = true)} class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">
              <Plus class="h-3 w-3" />
              Add step
            </button>
          {/if}
        </div>
      </div>
    </div>
  </div>

  <!-- Footer -->
  <div class="mt-2 flex items-center justify-between gap-2 border-t border-[var(--hairline)] px-5 py-3">
    {#if phase === 'review'}
      <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">Ready · {estimatedTime}</span>
      <div class="flex items-center gap-1.5">
        <button type="button" onclick={() => (phase = 'cancelled')} class="inline-flex h-7 cursor-pointer items-center rounded-[7px] px-2.5 text-[11.5px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">Cancel</button>
        <button type="button" onclick={startRun} class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-zinc-900 px-2.5 text-[11.5px] font-medium text-white shadow-[0_1px_1px_rgba(0,0,0,0.12)] transition-transform hover:bg-zinc-800 active:scale-[0.975] dark:bg-zinc-100 dark:text-zinc-950">
          Run plan
          <Play class="h-2.5 w-2.5 translate-x-[0.5px] fill-current" />
        </button>
      </div>
    {:else if phase === 'running'}
      <span class="inline-flex items-center gap-2 text-[12px]">
        {@render raySpinner(13, 'text-sky-500')}
        <span class="ui-shimmer-text font-medium">Running · {activeStepNumber} of {steps.length}</span>
      </span>
      <span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">{Math.max(1, Math.round(elapsedSec))}s</span>
    {:else if phase === 'stopped' && failedIdx >= 0}
      <span class="inline-flex items-center gap-1.5 text-[12px] font-medium text-rose-600 dark:text-rose-400">
        <AlertCircle class="h-3.5 w-3.5" />
        Stopped · step {failedIdx + 1} failed
      </span>
      <div class="flex items-center gap-1.5">
        <button type="button" onclick={() => skipStep(steps[failedIdx].id)} class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]">
          <FastForward class="h-3 w-3" />
          Skip
        </button>
        <button type="button" onclick={() => retryStep(steps[failedIdx].id)} class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-zinc-900 px-2 text-[11px] font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950">
          <RotateCcw class="h-3 w-3" />
          Retry step
        </button>
      </div>
    {:else if phase === 'done'}
      <span class="font-mono-num inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
        {@render checkCircle(15, '!bg-emerald-600 dark:!bg-emerald-500')}
        Done in {Math.max(1, Math.round(elapsedSec))}s
      </span>
      <button type="button" onclick={resetPlan} class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]">
        <RotateCcw class="h-3 w-3" />
        Run again
      </button>
    {:else}
      <span class="text-[12px] text-[var(--fg-subtle)]">Plan cancelled</span>
      <button type="button" onclick={resetPlan} class="inline-flex h-6 cursor-pointer items-center rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]">
        Restore
      </button>
    {/if}
  </div>
</div>
