import { For, Show, createEffect, createMemo, createSignal, onCleanup, type Component } from 'solid-js';
import { prefersReducedMotion } from '../foundation/motion';

interface ThoughtStep {
  phase: string;
  detail: string;
  elapsed: number;
}

const THOUGHT_STEPS: ThoughtStep[] = [
  { phase: 'Comparing 5 competitor tiers', detail: 'Comparing annual vs. monthly conversion rates across the 5 competitor tiers…', elapsed: 0.6 },
  { phase: 'Checking Stripe proration rules', detail: 'Checking Stripe proration rules when WELCOME20 stacks with annual billing…', elapsed: 1.9 },
  { phase: 'Drafting tier positioning', detail: 'Drafting concise tier positioning that keeps enterprise custom-quoted.', elapsed: 3.2 },
];

const ANSWER_TEXT =
  'Lead with annual savings (20% off) in the billing toggle while keeping monthly pricing transparent below. Apply WELCOME20 after annual proration so checkout totals match the quoted $79/mo.';

export const ReasoningAccordion: Component<{ class?: string }> = (props) => {
  const reduced = prefersReducedMotion();
  const [phase, setPhase] = createSignal<'thinking' | 'answering' | 'done'>(reduced ? 'done' : 'thinking');
  const [thoughtCount, setThoughtCount] = createSignal(reduced ? THOUGHT_STEPS.length : 1);
  const [expanded, setExpanded] = createSignal(!reduced);
  const [answerChars, setAnswerChars] = createSignal(reduced ? ANSWER_TEXT.length : 0);
  const [thoughtSec, setThoughtSec] = createSignal(reduced ? 3.8 : THOUGHT_STEPS[0].elapsed);
  const [autoLoop, setAutoLoop] = createSignal(!reduced);
  const [copied, setCopied] = createSignal(false);

  let copyTimer: number | undefined;
  onCleanup(() => { if (copyTimer) window.clearTimeout(copyTimer); });

  createEffect(() => {
    const currentPhase = phase();
    const count = thoughtCount();
    const shouldLoop = autoLoop();

    if (currentPhase === 'thinking') {
      const delay = count === 1 ? 2100 : count === 2 ? 2200 : 2300;
      const timer = window.setTimeout(() => {
        if (count === 1) {
          setThoughtCount(2);
          setThoughtSec(THOUGHT_STEPS[1].elapsed);
        } else if (count === 2) {
          setThoughtCount(3);
          setThoughtSec(THOUGHT_STEPS[2].elapsed);
        } else {
          setThoughtSec(3.8);
          setPhase('answering');
          setExpanded(false);
        }
      }, delay);
      onCleanup(() => window.clearTimeout(timer));
    } else if (currentPhase === 'done' && shouldLoop) {
      const timer = window.setTimeout(() => {
        setAnswerChars(0);
        setThoughtCount(1);
        setThoughtSec(THOUGHT_STEPS[0].elapsed);
        setExpanded(true);
        setPhase('thinking');
      }, 3600);
      onCleanup(() => window.clearTimeout(timer));
    }
  });

  createEffect(() => {
    if (phase() !== 'answering') return;
    const id = window.setInterval(() => {
      setAnswerChars((c) => {
        if (c >= ANSWER_TEXT.length) {
          setPhase('done');
          return ANSWER_TEXT.length;
        }
        return Math.min(ANSWER_TEXT.length, c + 2);
      });
    }, 34);
    onCleanup(() => window.clearInterval(id));
  });

  const isThinking = createMemo(() => phase() === 'thinking');
  const isDone = createMemo(() => phase() === 'done');
  const visibleThoughts = createMemo(() => THOUGHT_STEPS.slice(0, thoughtCount()));
  const phaseLabel = createMemo(() =>
    isThinking()
      ? THOUGHT_STEPS[Math.min(thoughtCount() - 1, THOUGHT_STEPS.length - 1)].phase
      : `Thought for ${thoughtSec().toFixed(1)}s`
  );

  const handleReplay = () => {
    setAutoLoop(true);
    setAnswerChars(0);
    setThoughtCount(1);
    setThoughtSec(THOUGHT_STEPS[0].elapsed);
    setExpanded(true);
    setPhase('thinking');
  };

  const handleCopy = () => {
    try { navigator.clipboard?.writeText(ANSWER_TEXT)?.catch(() => {}); } catch { /* noop */ }
    setCopied(true);
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div onPointerDown={() => setAutoLoop(false)} class={`surface-frame flex flex-col p-5 ${props.class ?? ''}`}>
      <div class="mb-3.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--fg-subtle)]" aria-hidden="true">
            <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
            <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">Reasoning Accordion</span>
        </div>

        <div class="flex items-center gap-1">
          <Show when={isDone()}>
            <button type="button" onClick={handleCopy} class="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] px-1.5 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">
              <span class="relative grid h-3 w-3 place-items-center">
                <svg class="ui-copy-icon absolute h-3 w-3" data-hidden={copied() ? 'true' : 'false'} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
                <svg class="ui-copy-icon absolute h-3 w-3 text-[#1e9e68]" data-hidden={copied() ? 'false' : 'true'} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5" /></svg>
              </span>
              <span>{copied() ? 'Copied' : 'Copy'}</span>
            </button>
          </Show>
          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={handleReplay} class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
            Replay
          </button>
        </div>
      </div>

      <div class="surface-inset rounded-[8px] px-3.5 py-2.5">
        <button type="button" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded()} class="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[12px] outline-none">
          <span class="inline-flex min-w-0 items-center gap-2 font-medium">
            <Show when={isThinking()} fallback={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-[var(--fg-subtle)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: expanded() ? 'rotate(90deg)' : 'rotate(0deg)' }} aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            }>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" class="ui-ray-spinner shrink-0 text-[var(--fg-muted)]" aria-hidden="true">
                <For each={[0, 1, 2, 3, 4, 5, 6, 7]}>{(i) => <line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={{ 'animation-delay': `${(i - 8) * 100}ms` }} />}</For>
              </svg>
            </Show>

            <span class="truncate text-[12px] font-medium" classList={{ 'ui-shimmer-text': isThinking(), 'text-[var(--fg-muted)]': !isThinking() }}>
              {phaseLabel()}
            </span>

            <Show when={isThinking()}>
              <span class="font-mono-num rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-subtle)]">{thoughtSec().toFixed(1)}s</span>
            </Show>
          </span>

          <span class="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-[var(--fg-subtle)] transition-colors hover:text-[var(--fg-muted)]">
            <Show when={isDone()}>
              <span data-checked="true" class="ui-check-circle inline-grid h-3 w-3 place-items-center rounded-full bg-[#1e9e68]">
                <svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" /></svg>
              </span>
            </Show>
            <span>{expanded() ? 'Hide' : 'Show trace'}</span>
          </span>
        </button>

        <div class="ui-fold ui-fold-calm" data-open={expanded() ? 'true' : 'false'}>
          <div class="ui-fold-inner" aria-hidden={!expanded()}>
            <div class="mt-2.5 space-y-1.5 border-l border-[var(--hairline-strong)] pl-3 pb-0.5 text-[11.5px] leading-relaxed">
              <For each={visibleThoughts()}>
                {(step, i) => (
                  <p class="ui-blur-roll-in transition-colors duration-300" classList={{ 'text-[var(--fg-muted)]': isThinking() && i() === thoughtCount() - 1, 'text-[var(--fg-subtle)]': !(isThinking() && i() === thoughtCount() - 1) }}>
                    {step.detail}
                  </p>
                )}
              </For>
            </div>
          </div>
        </div>
      </div>

      <div class="surface-hairline-row mt-3.5 min-h-[64px] pt-3.5 text-[13px] leading-relaxed text-[var(--fg-strong)]">
        <Show when={answerChars() > 0} fallback={<span class="text-[12px]" classList={{ 'ui-shimmer-text': isThinking(), 'text-[var(--fg-subtle)]': !isThinking() }}>Synthesizing final recommendation…</span>}>
          <p>
            {ANSWER_TEXT.slice(0, answerChars())}
            <Show when={phase() === 'answering'}>
              <span class="ml-0.5 inline-block h-[13px] w-[1.5px] translate-y-[2px] bg-[#0190fe]" />
            </Show>
          </p>
        </Show>
      </div>
    </div>
  );
};
