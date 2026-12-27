import { Show, createMemo, createSignal, onCleanup, type Component } from 'solid-js';

type GateState = 'pending' | 'approved-once' | 'approved-session' | 'denied';

export const ToolApprovalGate: Component<{ class?: string }> = (props) => {
  const [state, setState] = createSignal<GateState>('pending');
  const [discountPct, setDiscountPct] = createSignal('20');
  const [editing, setEditing] = createSignal(false);
  const [copied, setCopied] = createSignal(false);

  let copyTimer: number | undefined;
  onCleanup(() => { if (copyTimer) window.clearTimeout(copyTimer); });

  const isPending = createMemo(() => state() === 'pending');
  const isApproved = createMemo(() => state() === 'approved-once' || state() === 'approved-session');
  const isDenied = createMemo(() => state() === 'denied');
  const safePct = createMemo(() => discountPct().trim() || '20');
  const couponCode = createMemo(() => `WELCOME${safePct()}`);

  const handleCopyReceipt = () => {
    const receipt = `stripe.coupons.create(${couponCode()}, -${safePct()}%) #8821`;
    try { navigator.clipboard?.writeText(receipt)?.catch(() => {}); } catch { /* noop */ }
    setCopied(true);
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div class={`surface-frame flex flex-col p-5 ${props.class ?? ''}`}>
      {/* Header */}
      <div class="mb-3.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--fg-subtle)]" aria-hidden="true">
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="M12 8v4" /><path d="M12 16h.01" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">Tool Approval Gate</span>
        </div>

        <div class="flex items-center gap-1.5">
          <Show when={isPending()} fallback={
            <>
              <span
                class="rounded-[5px] px-1.5 py-[2px] text-[10.5px] font-medium"
                classList={{
                  'bg-[#1e9e68]/12 text-[#1e9e68]': isApproved(),
                  'bg-[var(--surface-muted)] text-[var(--fg-muted)]': isDenied(),
                }}
              >
                {isApproved() ? 'Approved' : 'Denied'}
              </span>
              <button
                type="button"
                onClick={() => { setState('pending'); setEditing(false); }}
                class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
                Reset
              </button>
            </>
          }>
            <span class="rounded-[5px] bg-[#d97706]/12 px-1.5 py-[2px] text-[10.5px] font-medium text-[#d97706]">Elevated</span>
          </Show>
        </div>
      </div>

      {/* Inline Decision Subject Row */}
      <div class="surface-hairline-row pt-3.5">
        <div class="flex items-start gap-2.5">
          <div class="mt-0.5 shrink-0">
            <Show when={isDenied()} fallback={
              <span
                data-checked={isApproved() ? 'true' : 'false'}
                class="ui-check-circle relative inline-grid h-[17px] w-[17px] place-items-center rounded-full transition-[background-color,box-shadow] duration-200"
                classList={{
                  'bg-[#1e9e68] shadow-none': isApproved(),
                  'bg-transparent shadow-[inset_0_0_0_1px_var(--hairline-strong)]': !isApproved(),
                }}
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                </svg>
              </span>
            }>
              <span class="inline-grid h-[17px] w-[17px] place-items-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
              </span>
            </Show>
          </div>

          <div class="min-w-0 flex-1">
            <span
              data-done={isDenied() ? 'true' : 'false'}
              class="ui-strike-line text-[13px] font-medium transition-colors duration-200"
              classList={{ 'text-[var(--fg-subtle)]': isDenied(), 'text-[var(--fg-strong)]': !isDenied() }}
            >
              Create Stripe coupon{' '}
              <span class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[11.5px]">{couponCode()}</span>
            </span>
            <div class="mt-1 text-[11px] text-[var(--fg-subtle)]">
              Requested by Coder · Live production workspace · <span class="font-mono-code">stripe.coupons.create</span>
            </div>
          </div>
        </div>

        {/* Pending Editable Parameters & Action Bar */}
        <div class="ui-fold" data-open={isPending() ? 'true' : 'false'}>
          <div class="ui-fold-inner" aria-hidden={!isPending()}>
            <div class="pt-3 pl-[27px]">
              <div class="surface-inset rounded-[8px] px-3.5 py-3 text-[12px]">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[var(--fg-muted)]">
                    Apply{' '}
                    <Show when={editing()} fallback={<strong class="font-mono-num font-medium text-[var(--fg-strong)]">−{safePct()}%</strong>}>
                      <input
                        type="number"
                        min={5}
                        max={50}
                        value={discountPct()}
                        onInput={(e) => setDiscountPct(e.currentTarget.value)}
                        onBlur={() => setEditing(false)}
                        onKeyDown={(e) => { if (e.key === 'Enter') setEditing(false); }}
                        autofocus
                        class="font-mono-num mx-0.5 w-12 rounded-[5px] bg-[var(--surface)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--fg-strong)] ring-1 ring-[#0190fe]/45 outline-none"
                      />
                    </Show>{' '}
                    discount to <strong class="font-medium text-[var(--fg-strong)]">3 annual plans</strong>
                  </span>
                  <button type="button" onClick={() => setEditing((v) => !v)} class="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg-strong)]">
                    {editing() ? 'Done' : 'Edit'}
                  </button>
                </div>
                <p class="mt-1.5 text-[11px] text-[var(--fg-subtle)]">
                  Impact: Active immediately on checkout. Existing subscribers are unaffected.
                </p>
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-end gap-1.5">
                <button type="button" onClick={() => setState('denied')} class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">Deny</button>
                <button type="button" onClick={() => setState('approved-session')} class="h-6 cursor-pointer rounded-[6px] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)]">Allow for session</button>
                <button type="button" onClick={() => setState('approved-once')} class="h-6 cursor-pointer rounded-[6px] bg-zinc-900 px-2.5 text-[11px] font-medium text-white transition-transform hover:bg-zinc-800 active:scale-[0.975] dark:bg-zinc-100 dark:text-zinc-950">Allow once</button>
              </div>
            </div>
          </div>
        </div>

        {/* Immutable Audit Receipt */}
        <div class="ui-fold" data-open={!isPending() ? 'true' : 'false'}>
          <div class="ui-fold-inner" aria-hidden={isPending()}>
            <div class="pt-3">
              <div class="surface-hairline-row flex items-center justify-between gap-2 pt-3 pl-[27px] text-[11.5px]">
                <span class="text-[var(--fg-muted)]">
                  {state() === 'approved-session'
                    ? `Executed −${safePct()}% coupon · Session rule saved for stripe.coupons.*`
                    : state() === 'approved-once'
                      ? `Executed −${safePct()}% coupon · Audit receipt #8821`
                      : 'Denied · Coder notified to propose an alternative'}
                </span>
                <Show when={isApproved()}>
                  <button type="button" onClick={handleCopyReceipt} class="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">
                    <span class="relative grid h-3 w-3 place-items-center">
                      <svg class="ui-copy-icon absolute h-3 w-3" data-hidden={copied() ? 'true' : 'false'} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
                      <svg class="ui-copy-icon absolute h-3 w-3 text-[#1e9e68]" data-hidden={copied() ? 'false' : 'true'} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5" /></svg>
                    </span>
                    <span class="font-mono-code">{copied() ? 'Copied' : '#8821'}</span>
                  </button>
                </Show>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
