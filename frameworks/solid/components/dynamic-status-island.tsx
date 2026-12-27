import { For, Match, Show, Switch, createEffect, createMemo, createSignal, onCleanup, type Component } from 'solid-js';
import { prefersReducedMotion } from '../foundation/motion';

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

const SEQUENCE: { mode: IslandMode; expanded: boolean; holdMs: number }[] = [
  { mode: 'running', expanded: false, holdMs: 2400 },
  { mode: 'running', expanded: true, holdMs: 2800 },
  { mode: 'approval', expanded: true, holdMs: 3000 },
  { mode: 'done', expanded: true, holdMs: 2600 },
  { mode: 'done', expanded: false, holdMs: 3000 },
  { mode: 'idle', expanded: false, holdMs: 2200 },
];

export const DynamicStatusIsland: Component<{ class?: string }> = (props) => {
  const [seqIdx, setSeqIdx] = createSignal(0);
  const [mode, setMode] = createSignal<IslandMode>('running');
  const [expanded, setExpanded] = createSignal(false);
  const [autoPlay, setAutoPlay] = createSignal(!prefersReducedMotion());

  createEffect(() => {
    if (!autoPlay()) return;
    const beat = SEQUENCE[seqIdx()];
    const timer = window.setTimeout(() => {
      const next = (seqIdx() + 1) % SEQUENCE.length;
      setSeqIdx(next);
      setMode(SEQUENCE[next].mode);
      setExpanded(SEQUENCE[next].expanded);
    }, beat.holdMs);
    onCleanup(() => window.clearTimeout(timer));
  });

  const activeIdx = createMemo(() => Math.max(0, MODES.findIndex((m) => m.id === mode())));
  const canExpand = createMemo(() => mode() !== 'idle');
  const showTray = createMemo(() => expanded() && canExpand());

  const selectMode = (nextMode: IslandMode) => {
    setAutoPlay(false);
    setMode(nextMode);
    if (nextMode === 'idle') setExpanded(false);
  };

  const toggleExpand = () => {
    if (!canExpand()) return;
    setAutoPlay(false);
    setExpanded((e) => !e);
  };

  return (
    <div onPointerDown={() => setAutoPlay(false)} class={`surface-frame flex flex-col p-5 ${props.class ?? ''}`}>
      {/* Header */}
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--fg-subtle)]" aria-hidden="true">
            <circle cx="12" cy="12" r="3" /><circle cx="19" cy="5" r="2" /><circle cx="5" cy="19" r="2" />
            <path d="M10.4 21.9a10 10 0 0 0 9.941-15.416" /><path d="M13.5 2.1a10 10 0 0 0-9.841 15.416" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">Dynamic Status Island</span>
        </div>

        <div role="tablist" aria-label="Island state" class="surface-inset relative inline-grid grid-cols-4 rounded-[8px] p-[3px] text-[11px]">
          <span
            aria-hidden="true"
            class="pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] w-[calc(25%-1.5px)] rounded-[5px] bg-[var(--surface)] shadow-[var(--shadow-hairline)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(${activeIdx() * 100}%)` }}
          />
          <For each={MODES}>
            {(m) => (
              <button
                type="button"
                role="tab"
                aria-selected={mode() === m.id}
                onClick={() => selectMode(m.id)}
                class="relative z-10 cursor-pointer rounded-[5px] px-2 py-0.5 font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#0190fe]/35"
                classList={{ 'text-[var(--fg-strong)]': mode() === m.id, 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]': mode() !== m.id }}
              >
                {m.label}
              </button>
            )}
          </For>
        </div>
      </div>

      {/* Concentric Stage with Morphing Dark Pill */}
      <div class="surface-inset flex min-h-[172px] flex-col items-center justify-center rounded-[8px] p-5">
        <div
          style={{
            'min-width': showTray() ? '304px' : '176px',
            'border-radius': showTray() ? '14px' : '20px',
            transition: 'min-width 420ms var(--ease-silky), border-radius 420ms var(--ease-silky)',
            '--shimmer-text-base': 'rgba(255, 255, 255, 0.54)',
            '--shimmer-text-peak': 'rgba(255, 255, 255, 0.96)',
          }}
          class="overflow-hidden bg-zinc-950 text-zinc-100 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.34)] dark:bg-zinc-900 dark:ring-1 dark:ring-white/10"
        >
          <button
            type="button"
            onClick={toggleExpand}
            aria-expanded={showTray()}
            class="flex w-full items-center justify-between gap-2.5 px-3.5 py-2 text-[12px] font-medium whitespace-nowrap outline-none"
            classList={{ 'cursor-pointer': canExpand(), 'cursor-default': !canExpand() }}
          >
            <span class="inline-flex items-center gap-2">
              <span class="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                <Switch>
                  <Match when={mode() === 'idle'}><span class="h-2 w-2 rounded-full bg-zinc-500" /></Match>
                  <Match when={mode() === 'running'}>
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" class="ui-ray-spinner text-[#0190fe]" aria-hidden="true">
                      <For each={[0, 1, 2, 3, 4, 5, 6, 7]}>{(i) => <line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={{ 'animation-delay': `${(i - 8) * 100}ms` }} />}</For>
                    </svg>
                  </Match>
                  <Match when={mode() === 'approval'}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                    </svg>
                  </Match>
                  <Match when={mode() === 'done'}>
                    <span data-checked="true" class="ui-check-circle inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-[#1e9e68]">
                      <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" /></svg>
                    </span>
                  </Match>
                </Switch>
              </span>

              <span
                class="text-[12px] font-medium"
                classList={{
                  'ui-shimmer-text': mode() === 'running',
                  'text-amber-200': mode() === 'approval',
                  'text-zinc-400': mode() === 'idle',
                  'text-zinc-50': mode() === 'done',
                }}
              >
                {MODE_LABELS[mode()]}
              </span>
            </span>

            <span class="inline-flex items-center gap-2">
              <Show when={mode() === 'running'}>
                <span class="font-mono-num rounded-[5px] bg-white/10 px-1.5 py-[1px] text-[10.5px] text-zinc-300">$1.51</span>
              </Show>
              <Show when={canExpand()}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-zinc-400 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: showTray() ? 'rotate(180deg)' : 'rotate(0deg)' }} aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Show>
            </span>
          </button>

          <div class="ui-fold ui-fold-calm" data-open={showTray() ? 'true' : 'false'}>
            <div class="ui-fold-inner" aria-hidden={!showTray()}>
              <div class="w-0 min-w-full border-t border-white/10 p-3.5 text-[11.5px] text-zinc-300">
                <Switch>
                  <Match when={mode() === 'running'}>
                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between"><span class="text-zinc-100">Researcher</span><span class="rounded-[5px] bg-[#1e9e68]/20 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-400">Done</span></div>
                      <div class="flex items-center justify-between"><span class="text-zinc-100">Coder</span><span class="ui-shimmer-text font-mono-num text-[11px]">Running · 38s</span></div>
                      <div class="flex items-center justify-between"><span class="text-zinc-100">Tester</span><span class="ui-shimmer-text font-mono-num text-[11px]">Running · 12s</span></div>
                    </div>
                  </Match>
                  <Match when={mode() === 'approval'}>
                    <div>
                      <p class="leading-relaxed text-zinc-200">Highlight 20% annual savings in the Pro tier hero headline?</p>
                      <div class="mt-2.5 flex justify-end gap-1.5">
                        <button type="button" onClick={() => setExpanded(false)} class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-zinc-400 hover:bg-white/10 hover:text-white">Later</button>
                        <button type="button" onClick={() => { setMode('done'); setExpanded(false); }} class="h-6 cursor-pointer rounded-[6px] bg-white px-2.5 text-[11px] font-medium text-zinc-950 hover:bg-zinc-200">Approve</button>
                      </div>
                    </div>
                  </Match>
                  <Match when={mode() === 'done'}>
                    <div class="flex items-center justify-between gap-2 text-zinc-300">
                      <span>8 agents settled · 42/42 specs passed</span>
                      <span class="font-mono-num rounded-[5px] bg-white/10 px-1.5 py-[1px] text-[10.5px] text-zinc-400">$2.15</span>
                    </div>
                  </Match>
                </Switch>
              </div>
            </div>
          </div>
        </div>

        <p class="mt-3 text-[11px] text-[var(--fg-subtle)]">
          {mode() === 'idle' ? 'Standing by — select a live state above' : 'Click the pill to expand or switch states above'}
        </p>
      </div>
    </div>
  );
};
