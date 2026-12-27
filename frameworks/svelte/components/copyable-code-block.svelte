<script lang="ts">
  import { Check, Copy, Terminal } from 'lucide-svelte';
  import { silkyFly } from '../foundation/motion';

  type RunnerId = 'npm' | 'pnpm' | 'bun' | 'curl';
  type TokenTone = 'plain' | 'cmd' | 'flag' | 'string' | 'comment';

  interface CodeToken {
    text: string;
    tone?: TokenTone;
  }

  interface RunnerSnippet {
    id: RunnerId;
    label: string;
    shell: string;
    lines: CodeToken[][];
  }

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  const SNIPPETS: RunnerSnippet[] = [
    {
      id: 'npm',
      label: 'npm',
      shell: 'bash',
      lines: [
        [{ text: '# Install runtime SDK and local CLI runner', tone: 'comment' }],
        [
          { text: 'npm', tone: 'cmd' },
          { text: ' install ' },
          { text: '@agentkit/runtime', tone: 'string' },
          { text: ' ' },
          { text: '--save-exact', tone: 'flag' },
        ],
        [
          { text: 'npx', tone: 'cmd' },
          { text: ' agentkit init ' },
          { text: '--preset', tone: 'flag' },
          { text: ' ' },
          { text: '"orchestrator"', tone: 'string' },
        ],
      ],
    },
    {
      id: 'pnpm',
      label: 'pnpm',
      shell: 'bash',
      lines: [
        [{ text: '# Add workspace package with strict lockfile', tone: 'comment' }],
        [
          { text: 'pnpm', tone: 'cmd' },
          { text: ' add ' },
          { text: '@agentkit/runtime', tone: 'string' },
          { text: ' ' },
          { text: '-E', tone: 'flag' },
        ],
        [
          { text: 'pnpm', tone: 'cmd' },
          { text: ' dlx agentkit init ' },
          { text: '--preset', tone: 'flag' },
          { text: ' ' },
          { text: '"orchestrator"', tone: 'string' },
        ],
      ],
    },
    {
      id: 'bun',
      label: 'bun',
      shell: 'bash',
      lines: [
        [{ text: '# Fast install and zero-config agent bootstrap', tone: 'comment' }],
        [
          { text: 'bun', tone: 'cmd' },
          { text: ' add ' },
          { text: '@agentkit/runtime', tone: 'string' },
          { text: ' ' },
          { text: '--exact', tone: 'flag' },
        ],
        [
          { text: 'bunx', tone: 'cmd' },
          { text: ' agentkit init ' },
          { text: '--preset', tone: 'flag' },
          { text: ' ' },
          { text: '"orchestrator"', tone: 'string' },
        ],
      ],
    },
    {
      id: 'curl',
      label: 'curl',
      shell: 'sh',
      lines: [
        [{ text: '# Trigger a remote agent run over HTTPS', tone: 'comment' }],
        [
          { text: 'curl', tone: 'cmd' },
          { text: ' ' },
          { text: '-sSL', tone: 'flag' },
          { text: ' ' },
          { text: 'https://api.agentkit.dev/v1/runs', tone: 'string' },
          { text: ' \\' },
        ],
        [
          { text: '  ' },
          { text: '-H', tone: 'flag' },
          { text: ' ' },
          { text: '"Authorization: Bearer $AGENTKIT_KEY"', tone: 'string' },
          { text: ' \\' },
        ],
        [
          { text: '  ' },
          { text: '-d', tone: 'flag' },
          { text: ' ' },
          { text: '\'{"preset":"orchestrator","stream":true}\'', tone: 'string' },
        ],
      ],
    },
  ];

  const TOKEN_TONE_CLASS: Record<TokenTone, string> = {
    plain: 'text-[var(--fg)]',
    cmd: 'font-medium text-[var(--fg)]',
    flag: 'text-sky-700 dark:text-sky-300',
    string: 'text-emerald-700 dark:text-emerald-300',
    comment: 'text-[var(--fg-subtle)]',
  };

  let activeRunner = $state<RunnerId>('pnpm');
  let copied = $state(false);
  let copyTimer: number | undefined;

  const current = $derived(SNIPPETS.find((s) => s.id === activeRunner) ?? SNIPPETS[0]);
  const rawText = $derived(
    current.lines.map((tokens) => tokens.map((t) => t.text).join('')).join('\n')
  );

  $effect(() => {
    return () => {
      if (copyTimer) window.clearTimeout(copyTimer);
    };
  });

  function selectRunner(id: RunnerId) {
    activeRunner = id;
    copied = false;
    if (copyTimer) window.clearTimeout(copyTimer);
  }

  function handleCopy() {
    navigator.clipboard?.writeText(rawText)?.catch(() => {});
    copied = true;
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => (copied = false), 1600);
  }
</script>

<div class="surface-frame flex flex-col p-4 {className}">
  <!-- Top Bar -->
  <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <Terminal class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
      <div
        role="tablist"
        aria-label="CLI package runner"
        class="inline-flex items-center rounded-[8px] bg-[var(--chart-tile)] p-[2px]"
      >
        {#each SNIPPETS as snippet (snippet.id)}
          {@const isActive = snippet.id === activeRunner}
          <button
            type="button"
            role="tab"
            aria-selected={isActive}
            onclick={() => selectRunner(snippet.id)}
            class="font-mono-code cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 {isActive ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'}"
          >
            {snippet.label}
          </button>
        {/each}
      </div>
    </div>

    <button
      type="button"
      onclick={handleCopy}
      aria-label={copied ? 'Copied' : 'Copy snippet'}
      class="inline-flex h-7 min-w-[76px] cursor-pointer items-center justify-center gap-1.5 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 text-[11.5px] font-medium text-[var(--fg-muted)] ring-[0.5px] ring-[var(--hairline-strong)] transition-all duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
    >
      <span class="relative grid h-3.5 w-3.5 place-items-center">
        <Copy class="ui-copy-icon absolute h-3 w-3" data-hidden={copied ? 'true' : 'false'} />
        <Check class="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400" data-hidden={copied ? 'false' : 'true'} />
      </span>
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  </div>

  <!-- Inset Code Surface -->
  <div class="surface-inset overflow-hidden">
    <div class="overflow-x-auto py-3">
      {#key current.id}
        <div
          in:silkyFly={{ y: 3, duration: 200 }}
          class="font-mono-code min-w-max text-[12px] leading-[1.68]"
        >
          {#each current.lines as tokens, idx}
            <div class="group flex items-baseline px-3 transition-colors duration-100 hover:bg-[var(--surface-hover)]/70">
              <span
                aria-hidden="true"
                class="font-mono-num mr-3.5 inline-block w-4 shrink-0 border-r border-[var(--hairline)] pr-3 text-right text-[11px] text-[var(--fg-subtle)]/75 select-none"
              >
                {idx + 1}
              </span>
              <code class="whitespace-pre">
                {#each tokens as tok}
                  <span class={TOKEN_TONE_CLASS[tok.tone ?? 'plain']}>{tok.text}</span>
                {/each}
              </code>
            </div>
          {/each}
        </div>
      {/key}
    </div>

    <!-- Metadata Footer -->
    <div class="flex items-center justify-between border-t border-[var(--hairline)] px-3.5 py-1.5 text-[10.5px] text-[var(--fg-subtle)]">
      <span class="font-mono-code">
        {#key current.shell}
          <span in:silkyFly={{ y: 3, blur: 1.5, duration: 200 }} class="inline-block">
            {current.shell} · quickstart
          </span>
        {/key}
      </span>
      <span class="font-mono-num">
        {current.lines.length} lines · {rawText.length} B
      </span>
    </div>
  </div>
</div>
