<script lang="ts">
  import { Brain, Check, ChevronRight, Copy, RotateCcw } from 'lucide-svelte';
  import { laggedStagger, prefersReducedMotion, silkyFly } from '../foundation/motion';

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  const THOUGHT_STEPS = [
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

  const reducedInitial = prefersReducedMotion();
  let phase = $state<'thinking' | 'answering' | 'done'>(reducedInitial ? 'done' : 'thinking');
  let thoughtCount = $state(reducedInitial ? THOUGHT_STEPS.length : 1);
  let expanded = $state(!reducedInitial);
  let answerChars = $state(reducedInitial ? ANSWER_TEXT.length : 0);
  let thoughtSec = $state(reducedInitial ? 3.8 : THOUGHT_STEPS[0].elapsed);
  let autoLoop = $state(!reducedInitial);
  let copied = $state(false);
  let copyTimer: number | undefined;

  const isThinking = $derived(phase === 'thinking');
  const isDone = $derived(phase === 'done');
  const currentPhaseLabel = $derived(
    isThinking
      ? THOUGHT_STEPS[Math.min(thoughtCount - 1, THOUGHT_STEPS.length - 1)].phase
      : `Thought for ${thoughtSec.toFixed(1)}s`
  );

  // Calm progression through thinking -> answering -> serene hold -> loop
  $effect(() => {
    if (!autoLoop) return;

    if (phase === 'thinking') {
      const delay = thoughtCount === 1 ? 2300 : thoughtCount === 2 ? 2400 : 2500;
      const timer = window.setTimeout(() => {
        if (thoughtCount === 1) {
          thoughtCount = 2;
          thoughtSec = THOUGHT_STEPS[1].elapsed;
        } else if (thoughtCount === 2) {
          thoughtCount = 3;
          thoughtSec = THOUGHT_STEPS[2].elapsed;
        } else {
          thoughtSec = 3.8;
          phase = 'answering';
          expanded = false;
        }
      }, delay);
      return () => window.clearTimeout(timer);
    }

    if (phase === 'done') {
      const holdTimer = window.setTimeout(() => {
        answerChars = 0;
        thoughtCount = 1;
        thoughtSec = THOUGHT_STEPS[0].elapsed;
        expanded = true;
        phase = 'thinking';
      }, 3400);
      return () => window.clearTimeout(holdTimer);
    }
  });

  // Smooth answer streaming once answering begins
  $effect(() => {
    if (phase !== 'answering') return;
    const id = window.setInterval(() => {
      if (answerChars >= ANSWER_TEXT.length) {
        phase = 'done';
        window.clearInterval(id);
        return;
      }
      answerChars = Math.min(ANSWER_TEXT.length, answerChars + 2);
    }, 36);
    return () => window.clearInterval(id);
  });

  $effect(() => {
    return () => {
      if (copyTimer) window.clearTimeout(copyTimer);
    };
  });

  function handleReplay() {
    phase = 'thinking';
    thoughtCount = 1;
    expanded = true;
    answerChars = 0;
    thoughtSec = THOUGHT_STEPS[0].elapsed;
    autoLoop = true;
  }

  function handleToggleTrace() {
    autoLoop = false;
    expanded = !expanded;
  }

  function handleCopy() {
    navigator.clipboard?.writeText(ANSWER_TEXT)?.catch(() => {});
    copied = true;
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => (copied = false), 1600);
  }
</script>

<div class="surface-frame flex flex-col p-5 {className}">
  <!-- Header -->
  <div class="mb-3.5 flex items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <Brain class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
      <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
        Reasoning Accordion
      </span>
    </div>

    <div class="flex items-center gap-1">
      {#if isDone}
        <button
          type="button"
          onclick={handleCopy}
          in:silkyFly={{ y: 0, duration: 240 }}
          aria-label={copied ? 'Copied' : 'Copy answer'}
          class="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] px-1.5 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
        >
          <span class="relative grid h-3.5 w-3.5 place-items-center">
            <Copy class="ui-copy-icon absolute h-3 w-3" data-hidden={copied ? 'true' : 'false'} />
            <Check class="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400" data-hidden={copied ? 'false' : 'true'} />
          </span>
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      {/if}

      <button
        type="button"
        onclick={handleReplay}
        class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
      >
        <RotateCcw class="h-3 w-3" />
        Replay
      </button>
    </div>
  </div>

  <!-- Flat Inset Reasoning Trace Block -->
  <div class="surface-inset rounded-[8px] px-3.5 py-2.5">
    <button
      type="button"
      onclick={handleToggleTrace}
      aria-expanded={expanded}
      class="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[12px] outline-none"
    >
      <span class="inline-flex min-w-0 items-center gap-2 font-medium">
        {#if isThinking}
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" class="ui-ray-spinner shrink-0 text-[var(--fg-muted)]">
            {#each [0, 1, 2, 3, 4, 5, 6, 7] as i}
              <line x1="8" y1="2.2" x2="8" y2="5.1" transform="rotate({i * 45} 8 8)" style="animation-delay: {(i - 8) * 100}ms" />
            {/each}
          </svg>
        {:else}
          <ChevronRight
            class="h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] transition-transform duration-300 ease-[var(--ease-silky)]"
            style="transform: rotate({expanded ? 90 : 0}deg)"
          />
        {/if}

        {#key currentPhaseLabel}
          <span
            in:silkyFly={{ y: 5, blur: 2, duration: 260 }}
            class="truncate text-[12px] font-medium {isThinking ? 'ui-shimmer-text' : 'text-[var(--fg-muted)]'}"
          >
            {currentPhaseLabel}
          </span>
        {/key}

        {#if isThinking}
          <span class="font-mono-num rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-subtle)]">
            {thoughtSec.toFixed(1)}s
          </span>
        {/if}
      </span>

      <span class="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-[var(--fg-subtle)] transition-colors duration-200 hover:text-[var(--fg-muted)]">
        {#if isDone}
          <span data-checked="true" class="ui-check-circle inline-grid h-3 w-3 place-items-center rounded-full bg-emerald-600 dark:bg-emerald-500">
            <svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
            </svg>
          </span>
        {/if}
        <span>{expanded ? 'Hide' : 'Show trace'}</span>
      </span>
    </button>

    <div class="ui-fold ui-fold-calm" data-open={expanded ? 'true' : 'false'}>
      <div class="ui-fold-inner" aria-hidden={!expanded}>
        <div class="mt-2.5 space-y-1.5 border-l border-[var(--hairline-strong)] pl-3 pb-0.5 text-[11.5px] leading-relaxed">
          {#each THOUGHT_STEPS.slice(0, thoughtCount) as step, i (step.phase)}
            {@const timing = laggedStagger(i, THOUGHT_STEPS.length, { lagRatio: 0.16, itemDurationMs: 360 })}
            {@const isLatest = isThinking && i === thoughtCount - 1}
            <p
              in:silkyFly={{ y: -3, duration: timing.duration, delay: i === thoughtCount - 1 ? 0 : timing.delay }}
              class="transition-colors duration-300 {isLatest ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'}"
            >
              {step.detail}
            </p>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <!-- Streamed Final Answer -->
  <div class="mt-3.5 min-h-[64px] border-t border-[var(--hairline)] pt-3.5 text-[13px] leading-relaxed text-[var(--fg-strong)]">
    {#if answerChars > 0}
      <p>
        {ANSWER_TEXT.slice(0, answerChars)}
        {#if phase === 'answering'}
          <span class="ml-0.5 inline-block h-[13px] w-[1.5px] translate-y-[2px] bg-sky-500"></span>
        {/if}
      </p>
    {:else}
      <span class="{isThinking ? 'ui-shimmer-text' : ''} text-[12px] text-[var(--fg-subtle)]">
        Synthesizing final recommendation…
      </span>
    {/if}
  </div>
</div>
