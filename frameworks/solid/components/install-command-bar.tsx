import { For, createMemo, createSignal, onCleanup, type Component } from 'solid-js';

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

export const InstallCommandBar: Component<{ class?: string }> = (props) => {
  const [runner, setRunner] = createSignal<RunnerKey>('npx');
  const [skipPrompts, setSkipPrompts] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  let copyTimer: number | undefined;
  onCleanup(() => { if (copyTimer) window.clearTimeout(copyTimer); });

  const activeIdx = createMemo(() => Math.max(0, RUNNERS.findIndex((r) => r.key === runner())));
  const active = createMemo(() => RUNNERS[activeIdx()]);
  const command = createMemo(() => (skipPrompts() ? `${active().baseCmd} --yes` : active().baseCmd));

  const handleCopy = () => {
    try { navigator.clipboard?.writeText(command())?.catch(() => {}); } catch { /* noop */ }
    setCopied(true);
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div class={`surface-frame p-5 ${props.class ?? ''}`}>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-[var(--fg-muted)]" aria-hidden="true">
            <polyline points="4 17 10 11 4 5" />
            <line x1="12" y1="19" x2="20" y2="19" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
            Install CLI
          </span>
        </div>

        <div role="tablist" aria-label="Package runner" class="surface-inset relative inline-grid grid-cols-3 p-0.5">
          <span
            aria-hidden="true"
            class="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(33.333%-1.33px)] rounded-[5px] bg-[var(--surface)] shadow-[var(--shadow-card)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(${activeIdx() * 100}%)` }}
          />
          <For each={RUNNERS}>
            {(item) => {
              const isActive = () => item.key === runner();
              return (
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive()}
                  onClick={() => setRunner(item.key)}
                  class="font-mono-code relative z-10 cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#0190fe]/35"
                  classList={{
                    'text-[var(--fg-strong)]': isActive(),
                    'text-[var(--fg-muted)] hover:text-[var(--fg)]': !isActive(),
                  }}
                >
                  {item.label}
                </button>
              );
            }}
          </For>
        </div>
      </div>

      {/* CLI command inset pill */}
      <div class="surface-inset mt-3.5 flex items-center justify-between gap-2 px-3.5 py-2.5">
        <div class="flex min-w-0 items-center gap-2 overflow-hidden">
          <span aria-hidden="true" class="font-mono-code select-none text-[12px] text-[var(--fg-subtle)]">$</span>
          <code class="font-mono-code min-w-0 truncate text-[12px] text-[var(--fg-strong)]">
            {command()}
          </code>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied() ? 'Copied' : 'Copy command'}
          class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-[11.5px] font-medium text-[var(--fg)] transition-[background-color,transform] duration-150 hover:bg-[var(--surface-hover)] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-[#0190fe]/35"
        >
          <span class="relative grid h-3.5 w-3.5 place-items-center">
            <svg class="ui-copy-icon absolute h-3 w-3" data-hidden={copied() ? 'true' : 'false'} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
            <svg class="ui-copy-icon absolute h-3 w-3 text-[#1e9e68]" data-hidden={copied() ? 'false' : 'true'} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <span>{copied() ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Runner hint & non-interactive --yes flag */}
      <div class="surface-hairline-row mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-3">
        <span class="text-[11.5px] text-[var(--fg-muted)]">{active().hint}</span>

        <button
          type="button"
          role="switch"
          aria-checked={skipPrompts()}
          onClick={() => setSkipPrompts((v) => !v)}
          class="font-mono-code cursor-pointer rounded-[6px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#0190fe]/35"
          classList={{
            'bg-[var(--surface)] text-[var(--fg-strong)] shadow-[var(--shadow-hairline)]': skipPrompts(),
            'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[inset_0_0_0_0.5px_var(--hairline)] hover:text-[var(--fg)]': !skipPrompts(),
          }}
        >
          --yes
        </button>
      </div>
    </div>
  );
};
