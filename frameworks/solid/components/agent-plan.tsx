import { For, Show, createEffect, createMemo, createSignal, onCleanup, type Component } from 'solid-js';

export type PlanStepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';
export type PlanPhase = 'review' | 'running' | 'stopped' | 'done' | 'cancelled';

export interface PlanStep {
  id: string;
  title: string;
  status: PlanStepStatus;
  durationSec?: number;
  error?: string;
}

const INITIAL_STEPS: PlanStep[] = [
  { id: 's1', title: 'Pull Q3 revenue and ARR', status: 'pending' },
  { id: 's2', title: 'Summarize product launches', status: 'pending' },
  { id: 's3', title: 'Draft the board memo', status: 'pending' },
  { id: 's4', title: 'Build the KPI slides', status: 'pending' },
  { id: 's5', title: 'Send the draft to Maya for review', status: 'pending' },
];

const TARGET_DURATIONS = [1.8, 2.2, 1.8, 2.1, 1.6];

const RaySpinner: Component<{ size?: number; class?: string }> = (props) => (
  <svg width={props.size ?? 14} height={props.size ?? 14} viewBox="0 0 16 16" fill="none" aria-hidden="true" class={`ui-ray-spinner shrink-0 ${props.class ?? ''}`}>
    <For each={[0, 1, 2, 3, 4, 5, 6, 7]}>
      {(i) => <line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={{ 'animation-delay': `${(i - 8) * 100}ms` }} />}
    </For>
  </svg>
);

export const AgentPlan: Component<{ title?: string; estimatedTime?: string; class?: string }> = (props) => {
  const [steps, setSteps] = createSignal<PlanStep[]>(INITIAL_STEPS.map((s) => ({ ...s })));
  const [phase, setPhase] = createSignal<PlanPhase>('review');
  const [elapsedSec, setElapsedSec] = createSignal(0);
  const [adding, setAdding] = createSignal(false);
  const [newStepText, setNewStepText] = createSignal('');

  let failedOnce = false;
  let runStartMs = 0;
  let stepStartMs = 0;

  const runningIdx = createMemo(() => steps().findIndex((s) => s.status === 'running'));
  const failedIdx = createMemo(() => steps().findIndex((s) => s.status === 'failed'));
  const completedCount = createMemo(() => steps().filter((s) => s.status === 'done' || s.status === 'skipped').length);
  const activeStepNumber = createMemo(() => (runningIdx() >= 0 ? runningIdx() + 1 : Math.min(steps().length, completedCount() + 1)));
  const progressRatio = createMemo(() => (steps().length > 0 ? completedCount() / steps().length : 0));
  const showProgressBar = createMemo(() => phase() !== 'review' && phase() !== 'cancelled');

  const startRun = () => {
    const now = performance.now();
    runStartMs = now;
    stepStartMs = now;
    setElapsedSec(0);
    setPhase('running');
    setSteps((prev) => prev.map((s, idx) => ({ ...s, status: idx === 0 ? 'running' : 'pending', durationSec: idx === 0 ? 0 : undefined, error: undefined })));
  };

  const resetPlan = () => {
    failedOnce = false;
    setSteps(INITIAL_STEPS.map((s) => ({ ...s })));
    setPhase('review');
    setElapsedSec(0);
  };

  const retryStep = (stepId: string) => {
    stepStartMs = performance.now();
    setSteps((prev) => prev.map((s) => (s.id === stepId ? { ...s, status: 'running', durationSec: 0, error: undefined } : s)));
    setPhase('running');
  };

  const skipStep = (stepId: string) => {
    stepStartMs = performance.now();
    setSteps((prev) => {
      const idx = prev.findIndex((s) => s.id === stepId);
      const nextIdx = prev.findIndex((s, i) => i > idx && s.status === 'pending');
      setPhase(nextIdx === -1 ? 'done' : 'running');
      return prev.map((s, i) => (i === idx ? { ...s, status: 'skipped', error: undefined } : i === nextIdx ? { ...s, status: 'running', durationSec: 0 } : s));
    });
  };

  createEffect(() => {
    if (phase() !== 'running') return;
    const timer = window.setInterval(() => {
      const now = performance.now();
      setElapsedSec((now - runStartMs) / 1000);
      setSteps((prev) => {
        const idx = prev.findIndex((s) => s.status === 'running');
        if (idx === -1) return prev;
        const target = TARGET_DURATIONS[idx] ?? 1.8;
        const stepElapsed = (now - stepStartMs) / 1000;
        if (stepElapsed < target) return prev.map((s, i) => (i === idx ? { ...s, durationSec: Number(stepElapsed.toFixed(1)) } : s));
        if (prev[idx].id === 's4' && !failedOnce) {
          failedOnce = true;
          setPhase('stopped');
          return prev.map((s, i) => (i === idx ? { ...s, status: 'failed', durationSec: undefined, error: 'Slides API timed out after 30s' } : s));
        }
        const nextIdx = prev.findIndex((s, i) => i > idx && s.status === 'pending');
        stepStartMs = now;
        if (nextIdx === -1) {
          setPhase('done');
          return prev.map((s, i) => (i === idx ? { ...s, status: 'done', durationSec: target } : s));
        }
        return prev.map((s, i) => (i === idx ? { ...s, status: 'done', durationSec: target } : i === nextIdx ? { ...s, status: 'running', durationSec: 0 } : s));
      });
    }, 100);
    onCleanup(() => window.clearInterval(timer));
  });

  const handleAddSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    const trimmed = newStepText().trim();
    if (!trimmed) return;
    setSteps((prev) => [...prev, { id: `custom-${Date.now()}`, title: trimmed, status: 'pending' }]);
    setNewStepText('');
    setAdding(false);
  };

  return (
    <div class={`surface-frame relative flex flex-col overflow-hidden ${props.class ?? ''}`}>
      <div class="px-5 pt-4.5 pb-2.5">
        <div class="flex items-center justify-between gap-2 text-[11.5px] text-[var(--fg-subtle)]">
          <span class="inline-flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m3 17 2 2 4-4" /><path d="m3 7 2 2 4-4" /><path d="M13 6h8" /><path d="M13 12h8" /><path d="M13 18h8" />
            </svg>
            Plan · <span class="font-mono-num">{steps().length} {steps().length === 1 ? 'step' : 'steps'}</span>
          </span>
          <Show when={phase() === 'review'} fallback={<span class="font-mono-num text-[11px] text-[var(--fg-muted)]">{completedCount()}/{steps().length}</span>}>
            <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{props.estimatedTime ?? '~2 min'}</span>
          </Show>
        </div>
        <h3 class="mt-1 text-[14.5px] font-medium tracking-[-0.015em] text-[var(--fg)]">{props.title ?? 'Prepare the Q3 board update'}</h3>
        <div class="ui-fold" classList={{ 'mt-2.5': showProgressBar() }} data-open={showProgressBar() ? 'true' : 'false'}>
          <div class="ui-fold-inner">
            <div class="relative h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <span
                class="absolute inset-0 origin-left overflow-hidden rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                classList={{ 'bg-[#e5484d]': phase() === 'stopped', 'bg-[#1e9e68]': phase() === 'done', 'bg-[#0190fe]': phase() !== 'stopped' && phase() !== 'done' }}
                style={{ transform: `scaleX(${Math.max(0.05, progressRatio())})` }}
              >
                <Show when={completedCount()} keyed>
                  {() => <span class="ui-bar-shine absolute inset-0" />}
                </Show>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex-1 px-4 py-1">
        <ol class="space-y-0.5">
          <For each={steps()}>
            {(step, idx) => (
              <li
                class="group flex items-start gap-2.5 rounded-[7px] px-2 py-2 transition-colors duration-150"
                classList={{
                  'bg-[#0190fe]/[0.06]': step.status === 'running',
                  'bg-[#e5484d]/[0.06]': step.status === 'failed',
                  'hover:bg-[var(--surface-subtle)]': step.status !== 'running' && step.status !== 'failed',
                }}
              >
                <div class="mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center">
                  <Show when={step.status === 'done'} fallback={
                    <Show when={step.status === 'running'} fallback={
                      <Show when={step.status === 'failed'} fallback={<span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{idx() + 1}</span>}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e5484d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                      </Show>
                    }>
                      <RaySpinner size={14} class="text-[#0190fe]" />
                    </Show>
                  }>
                    <span data-checked="true" class="ui-check-circle relative inline-grid h-4 w-4 place-items-center rounded-full bg-[#0190fe]">
                      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                      </svg>
                    </span>
                  </Show>
                </div>

                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <Show when={phase() === 'review'} fallback={
                      <span
                        data-done={step.status === 'done' || step.status === 'skipped' ? 'true' : 'false'}
                        class="ui-strike-line text-[13px] leading-snug"
                        classList={{
                          'text-[var(--fg-muted)]': step.status === 'done',
                          'font-medium text-[var(--fg-strong)]': step.status === 'running',
                          'font-medium text-[#e5484d]': step.status === 'failed',
                          'text-[var(--fg-subtle)]': step.status === 'pending' || step.status === 'skipped',
                        }}
                      >{step.title}</span>
                    }>
                      <input
                        type="text"
                        value={step.title}
                        onInput={(e) => setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, title: e.currentTarget.value } : s)))}
                        aria-label={`Step ${idx() + 1}`}
                        class="w-full bg-transparent text-[13px] text-[var(--fg)] outline-none focus:text-[#0190fe]"
                      />
                    </Show>

                    <div class="flex shrink-0 items-center gap-2">
                      <Show when={phase() === 'review' && steps().length > 1}>
                        <button type="button" onClick={() => setSteps((prev) => prev.filter((s) => s.id !== step.id))} aria-label="Remove step" class="cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] opacity-0 transition-opacity hover:text-[#e5484d] group-hover:opacity-100">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                        </button>
                      </Show>
                      <Show when={(step.status === 'done' || step.status === 'running') && step.durationSec !== undefined}>
                        <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{step.durationSec!.toFixed(1)}s</span>
                      </Show>
                      <Show when={step.status === 'skipped'}><span class="text-[10.5px] text-[var(--fg-subtle)]">Skipped</span></Show>
                    </div>
                  </div>
                  <div class="ui-fold" data-open={step.status === 'failed' && Boolean(step.error) ? 'true' : 'false'}>
                    <div class="ui-fold-inner"><p class="mt-1 text-[11.5px] text-[#e5484d]">{step.error}</p></div>
                  </div>
                </div>
              </li>
            )}
          </For>
        </ol>

        <div class="ui-fold" data-open={phase() === 'review' ? 'true' : 'false'}>
          <div class="ui-fold-inner mt-1.5 pl-1.5">
            <Show when={adding()} fallback={
              <button type="button" onClick={() => setAdding(true)} class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">+ Add step</button>
            }>
              <form onSubmit={handleAddSubmit} class="flex items-center gap-1.5">
                <input type="text" value={newStepText()} onInput={(e) => setNewStepText(e.currentTarget.value)} placeholder="Add a step..." autofocus class="flex-1 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[12.5px] text-[var(--fg)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-[#0190fe]/30" />
                <button type="submit" class="h-6 cursor-pointer rounded-[6px] bg-zinc-900 px-2.5 text-[11px] font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950">Add</button>
                <button type="button" onClick={() => { setAdding(false); setNewStepText(''); }} class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]">Cancel</button>
              </form>
            </Show>
          </div>
        </div>
      </div>

      <div class="surface-hairline-row mt-2 flex items-center justify-between gap-2 px-5 py-3">
        <Show when={phase() === 'review'}>
          <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">Ready · {props.estimatedTime ?? '~2 min'}</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onClick={() => setPhase('cancelled')} class="h-7 cursor-pointer rounded-[7px] px-2.5 text-[11.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)]">Cancel</button>
            <button type="button" onClick={startRun} class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-zinc-900 px-2.5 text-[11.5px] font-medium text-white transition-transform hover:bg-zinc-800 active:scale-[0.975] dark:bg-zinc-100 dark:text-zinc-950">Run plan ▶</button>
          </div>
        </Show>
        <Show when={phase() === 'running'}>
          <span class="inline-flex items-center gap-2 text-[12px]"><RaySpinner size={12} class="text-[#0190fe]" /><span class="ui-shimmer-text font-medium">Running · {activeStepNumber()} of {steps().length}</span></span>
          <span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">{Math.max(1, Math.round(elapsedSec()))}s</span>
        </Show>
        <Show when={phase() === 'stopped' && failedIdx() >= 0}>
          <span class="text-[12px] font-medium text-[#e5484d]">Stopped · step {failedIdx() + 1} failed</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onClick={() => { const f = steps()[failedIdx()]; if (f) skipStep(f.id); }} class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]">Skip</button>
            <button type="button" onClick={() => { const f = steps()[failedIdx()]; if (f) retryStep(f.id); }} class="h-6 cursor-pointer rounded-[6px] bg-zinc-900 px-2.5 text-[11px] font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950">Retry step</button>
          </div>
        </Show>
        <Show when={phase() === 'done'}>
          <span class="font-mono-num text-[12px] font-medium text-[#1e9e68]">Done in {Math.max(1, Math.round(elapsedSec()))}s</span>
          <button type="button" onClick={resetPlan} class="h-6 cursor-pointer rounded-[6px] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]">Run again</button>
        </Show>
        <Show when={phase() === 'cancelled'}>
          <span class="text-[12px] text-[var(--fg-subtle)]">Plan cancelled</span>
          <button type="button" onClick={resetPlan} class="h-6 cursor-pointer rounded-[6px] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]">Restore</button>
        </Show>
      </div>
    </div>
  );
};
