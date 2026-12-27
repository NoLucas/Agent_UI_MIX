<script lang="ts">
  import { Check, Copy, Terminal } from 'lucide-svelte';
  import { silkyFly } from '../foundation/motion';

  type RunnerKey = 'npx' | 'pnpm' | 'bun';

  interface RunnerSpec {
    key: RunnerKey;
    label: string;
    baseCmd: string;
    hint: string;
  }

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  const RUNNERS: RunnerSpec[] = [
    { key: 'npx', label: 'npx', baseCmd: 'npx @acme/agent-kit init', hint: 'Node 20+ · Zero global install' },
    { key: 'pnpm', label: 'pnpm', baseCmd: 'pnpm dlx @acme/agent-kit init', hint: 'Content-addressable store cache' },
    { key: 'bun', label: 'bun', baseCmd: 'bunx @acme/agent-kit init', hint: 'Fastest local cold start' },
  ];

  let runner = $state<RunnerKey>('npx');
  let skipPrompts = $state(false);
  let copied = $state(false);
  let copyTimer: number | undefined;

  const active = $derived(RUNNERS.find((r) => r.key === runner) ?? RUNNERS[0]);
  const command = $derived(skipPrompts ? `${active.baseCmd} --yes` : active.baseCmd);

  $effect(() => {
    return () => {
      if (copyTimer) window.clearTimeout(copyTimer);
    };
  });

  function handleCopy() {
    navigator.clipboard?.writeText(command)?.catch(() => {});
    copied = true;
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => (copied = false), 1600);
  }
</script>

<div class="surface-frame p-5 {className}">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <Terminal class="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
      <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
        Install CLI
      </span>
    </div>

    <div
      role="tablist"
      aria-label="Package runner"
      class="surface-inset inline-flex items-center gap-0.5 p-0.5"
    >
      {#each RUNNERS as item}
        {@const isActive = item.key === runner}
        <button
          type="button"
          role="tab"
          aria-selected={isActive}
          onclick={() => (runner = item.key)}
          class="font-mono-code cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[11px] font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 {isActive ? 'bg-[var(--surface)] text-[var(--fg-strong)] shadow-[var(--shadow-card)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
        >
          {item.label}
        </button>
      {/each}
    </div>
  </div>

  <!-- Sleek CLI command pill with copy-morph micro-interaction -->
  <div class="surface-inset mt-3.5 flex items-center justify-between gap-2 px-3.5 py-2.5">
    <div class="flex min-w-0 items-center gap-2 overflow-hidden">
      <span aria-hidden="true" class="font-mono-code select-none text-[12px] text-[var(--fg-subtle)]">$</span>
      <code class="font-mono-code min-w-0 truncate text-[12px] text-[var(--fg-strong)]">
        {#key command}
          <span in:silkyFly={{ y: 5, blur: 2, duration: 240 }} class="inline-block whitespace-nowrap">
            {command}
          </span>
        {/key}
      </code>
    </div>

    <button
      type="button"
      onclick={handleCopy}
      aria-label={copied ? 'Copied' : 'Copy command'}
      class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-[11.5px] font-medium text-[var(--fg)] transition-all duration-150 hover:bg-[var(--surface-hover)] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
    >
      <span class="relative grid h-3.5 w-3.5 place-items-center">
        <Copy class="ui-copy-icon absolute h-3 w-3" data-hidden={copied ? 'true' : 'false'} />
        <Check class="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400" data-hidden={copied ? 'false' : 'true'} />
      </span>
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  </div>

  <!-- Runner hint & non-interactive --yes switch -->
  <div class="surface-hairline-row mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-3">
    <span class="text-[11.5px] text-[var(--fg-muted)]">
      {#key active.hint}
        <span in:silkyFly={{ y: 4, blur: 1.5, duration: 220 }} class="inline-block">{active.hint}</span>
      {/key}
    </span>

    <button
      type="button"
      role="switch"
      aria-checked={skipPrompts}
      onclick={() => (skipPrompts = !skipPrompts)}
      class="font-mono-code cursor-pointer rounded-[6px] border-[0.5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 {skipPrompts ? 'border-[var(--hairline-strong)] bg-[var(--surface)] text-[var(--fg-strong)] shadow-[var(--shadow-hairline)]' : 'border-[var(--hairline)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
    >
      --yes
    </button>
  </div>
</div>
