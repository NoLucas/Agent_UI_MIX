<script lang="ts">
  import { ArrowRight, ArrowRightLeft, Package, RotateCcw } from 'lucide-svelte';
  import { laggedStagger, prefersReducedMotion, silkyFly } from '../foundation/motion';

  interface HandoffStage {
    id: string;
    agent: string;
    model: string;
    tools: string[];
    handoffNote: string;
    contextTokens: number;
    artifacts: string[];
  }

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  const STAGES: HandoffStage[] = [
    {
      id: 'triage',
      agent: 'Triage',
      model: 'Gemini 3.8 Flash',
      tools: ['slack', 'crm'],
      handoffNote: 'High-priority annual seat proration mismatch for Acme Corp.',
      contextTokens: 1840,
      artifacts: ['ticket-4821.json'],
    },
    {
      id: 'researcher',
      agent: 'Researcher',
      model: 'Sonnet 5.5',
      tools: ['stripe', 'postgres'],
      handoffNote: 'Found bug in proration_calc.ts line 114 when annual discount stacks.',
      contextTokens: 4320,
      artifacts: ['invoice_trace.sql', 'repro_case.md'],
    },
    {
      id: 'coder',
      agent: 'Coder',
      model: 'GPT-6 Sui',
      tools: ['code', 'shell'],
      handoffNote: 'All 42 billing specs pass; ready for security & edge-case review.',
      contextTokens: 6180,
      artifacts: ['proration_calc.ts', 'billing.spec.ts'],
    },
    {
      id: 'reviewer',
      agent: 'Reviewer',
      model: 'Opus 5.5',
      tools: ['github', 'auth'],
      handoffNote: 'Clean diff, zero regression risk — queued for production deploy.',
      contextTokens: 2940,
      artifacts: ['PR #489 Approved'],
    },
  ];

  let autoPlay = $state(!prefersReducedMotion());
  let activeIdx = $state(0);
  let completedAll = $state(false);

  const current = $derived(STAGES[activeIdx]);
  const statusSummary = $derived(
    completedAll ? '4 of 4 complete' : `Baton ${activeIdx + 1} of ${STAGES.length}`
  );

  $effect(() => {
    if (!autoPlay) return;

    if (completedAll) {
      const holdTimer = window.setTimeout(() => {
        completedAll = false;
        activeIdx = 0;
      }, 3400);
      return () => window.clearTimeout(holdTimer);
    }

    const stepDelay = activeIdx === STAGES.length - 1 ? 2900 : 2700;
    const timer = window.setTimeout(() => {
      if (activeIdx < STAGES.length - 1) {
        activeIdx += 1;
      } else {
        completedAll = true;
      }
    }, stepDelay);

    return () => window.clearTimeout(timer);
  });

  function replay() {
    activeIdx = 0;
    completedAll = false;
    autoPlay = true;
  }

  function selectStage(idx: number) {
    autoPlay = false;
    completedAll = false;
    activeIdx = idx;
  }
</script>

<div class="surface-frame flex flex-col p-5 {className}">
  <!-- Header -->
  <div class="mb-4 flex items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <ArrowRightLeft class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
      <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
        Agent Handoff
      </span>
      <span class="text-[11.5px] text-[var(--fg-subtle)]">·</span>
      {#key statusSummary}
        <span
          in:silkyFly={{ y: 4, blur: 1.5, duration: 240 }}
          class="text-[11.5px] {autoPlay && !completedAll ? 'ui-shimmer-text' : 'text-[var(--fg-subtle)]'}"
        >
          {statusSummary}
        </span>
      {/key}
    </div>

    <button
      type="button"
      onclick={replay}
      class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
    >
      <RotateCcw class="h-3 w-3" />
      Replay
    </button>
  </div>

  <!-- Flat Inset Relay Track -->
  <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
    {#each STAGES as stage, idx (stage.id)}
      {@const isDone = completedAll || idx < activeIdx}
      {@const isActive = !completedAll && idx === activeIdx}
      {@const timing = laggedStagger(idx, STAGES.length, { itemDurationMs: 360 })}

      <button
        type="button"
        in:silkyFly={{ y: 4, duration: timing.duration, delay: timing.delay }}
        onclick={() => selectStage(idx)}
        class="relative flex cursor-pointer flex-col rounded-[8px] p-3 text-left transition-[background-color,box-shadow] duration-300 ease-[var(--ease-silky)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 {isActive ? 'bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.4)]' : 'surface-inset hover:bg-[var(--surface-hover)]'}"
      >
        <div class="flex items-center justify-between gap-1.5">
          <span class="text-[12.5px] font-medium text-[var(--fg)]">{stage.agent}</span>
          {#if isDone}
            <span data-checked="true" class="ui-check-circle inline-grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full bg-emerald-500">
              <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
              </svg>
            </span>
          {:else if isActive}
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" class="ui-ray-spinner shrink-0 text-sky-500">
              {#each [0, 1, 2, 3, 4, 5, 6, 7] as i}
                <line x1="8" y1="2.2" x2="8" y2="5.1" transform="rotate({i * 45} 8 8)" style="animation-delay: {(i - 8) * 100}ms" />
              {/each}
            </svg>
          {:else}
            <span class="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700"></span>
          {/if}
        </div>

        <div class="mt-0.5 text-[10.5px] text-[var(--fg-subtle)]">{stage.model}</div>

        <div class="mt-2.5 flex flex-wrap gap-1">
          {#each stage.tools as tool}
            <span class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]">
              {tool}
            </span>
          {/each}
        </div>

        {#if isActive}
          <div
            in:silkyFly={{ y: 3, duration: 220 }}
            class="mt-3 flex items-center gap-1 rounded-[5px] bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:text-sky-300"
          >
            <Package class="h-2.5 w-2.5 shrink-0" />
            Holding context
          </div>
        {:else}
          <div class="mt-3 h-[19px] text-[10px] leading-[19px] text-[var(--fg-subtle)]">
            {isDone ? 'Passed →' : 'Waiting'}
          </div>
        {/if}
      </button>
    {/each}
  </div>

  <!-- Hairline-Separated Context Packet Detail -->
  <div class="mt-3.5 overflow-hidden border-t border-[var(--hairline)] pt-3.5">
    {#key current.id}
      <div in:silkyFly={{ y: 5, duration: 280 }}>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[12px] font-medium text-[var(--fg)]">
            <span>{current.agent}</span>
            {#if activeIdx < STAGES.length - 1}
              <ArrowRight class="h-3 w-3 text-[var(--fg-subtle)]" />
              <span class="text-[var(--fg-muted)]">{STAGES[activeIdx + 1].agent}</span>
            {/if}
          </div>
          <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">
            {current.contextTokens.toLocaleString('en-US')} ctx tokens
          </span>
        </div>

        <p class="mt-1.5 text-[12px] leading-relaxed text-[var(--fg-muted)]">
          {current.handoffNote}
        </p>

        <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
          {#each current.artifacts as art}
            <span class="font-mono-code rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] text-[var(--fg-muted)]">
              {art}
            </span>
          {/each}
        </div>
      </div>
    {/key}
  </div>
</div>
