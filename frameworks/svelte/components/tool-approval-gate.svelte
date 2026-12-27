<script lang="ts">
  import { Check, Copy, Pencil, RotateCcw, ShieldAlert, X } from 'lucide-svelte';
  import { silkyFly } from '../foundation/motion';

  type GateState = 'pending' | 'approved-once' | 'approved-session' | 'denied';

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  let gateState = $state<GateState>('pending');
  let discountPct = $state('20');
  let editing = $state(false);
  let copied = $state(false);
  let copyTimer: number | undefined;

  const isPending = $derived(gateState === 'pending');
  const isApproved = $derived(gateState === 'approved-once' || gateState === 'approved-session');
  const isDenied = $derived(gateState === 'denied');
  const couponCode = $derived(`WELCOME${discountPct || '20'}`);
  const statusKey = $derived(isPending ? 'pending' : isApproved ? 'approved' : 'denied');
  const receiptText = $derived(`stripe.coupons.create(${couponCode}, -${discountPct || '20'}%) #8821`);

  $effect(() => {
    return () => {
      if (copyTimer) window.clearTimeout(copyTimer);
    };
  });

  function autofocus(node: HTMLInputElement) {
    node.focus();
    node.select();
  }

  function handleReset() {
    gateState = 'pending';
    editing = false;
  }

  function handleCopyReceipt() {
    navigator.clipboard?.writeText(receiptText)?.catch(() => {});
    copied = true;
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => (copied = false), 1600);
  }
</script>

<div class="surface-frame flex flex-col p-5 {className}">
  <!-- Header -->
  <div class="mb-3.5 flex items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <ShieldAlert class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
      <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
        Tool Approval Gate
      </span>
    </div>

    {#key statusKey}
      <div in:silkyFly={{ y: 3, duration: 220 }} class="flex items-center gap-1.5">
        {#if isPending}
          <span class="rounded-[5px] bg-amber-500/12 px-1.5 py-[2px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
            Elevated
          </span>
        {:else}
          <span
            class="rounded-[5px] px-1.5 py-[2px] text-[10.5px] font-medium {isApproved ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'}"
          >
            {isApproved ? 'Approved' : 'Denied'}
          </span>
          <button
            type="button"
            onclick={handleReset}
            class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
          >
            <RotateCcw class="h-3 w-3" />
            Reset
          </button>
        {/if}
      </div>
    {/key}
  </div>

  <!-- Inline Decision Subject Row -->
  <div class="border-t border-[var(--hairline)] pt-3.5">
    <div class="flex items-start gap-2.5">
      <div class="mt-0.5 shrink-0">
        {#if isDenied}
          <span
            in:silkyFly={{ y: 0, duration: 180 }}
            class="inline-grid h-[17px] w-[17px] place-items-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]"
          >
            <X class="h-2.5 w-2.5" />
          </span>
        {:else}
          <span
            data-checked={isApproved ? 'true' : 'false'}
            class="ui-check-circle relative inline-grid h-[17px] w-[17px] shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-200 ease-[var(--ease-silky)] {isApproved ? 'bg-emerald-600 shadow-none dark:bg-emerald-500' : 'bg-transparent shadow-[inset_0_0_0_1px_var(--hairline-strong)]'}"
          >
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
            </svg>
          </span>
        {/if}
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-1.5">
          <span
            data-done={isDenied ? 'true' : 'false'}
            class="ui-strike-line text-[13px] font-medium transition-colors duration-200 {isDenied ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg-strong)]'}"
          >
            Create Stripe coupon
            <span class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[11.5px]">
              {couponCode}
            </span>
          </span>
        </div>
        <div class="mt-1 text-[11px] text-[var(--fg-subtle)]">
          Requested by Coder · Live production workspace ·
          <span class="font-mono-code">stripe.coupons.create</span>
        </div>
      </div>
    </div>

    <!-- Pending Editable Parameters & Action Bar -->
    <div class="ui-fold" data-open={isPending ? 'true' : 'false'}>
      <div class="ui-fold-inner" aria-hidden={!isPending}>
        <div class="pt-3 pl-[27px]">
          <div class="surface-inset rounded-[8px] px-3.5 py-3 text-[12px]">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[var(--fg-muted)]">
                Apply
                {#if editing}
                  <input
                    use:autofocus
                    type="number"
                    min="5"
                    max="50"
                    bind:value={discountPct}
                    onblur={() => (editing = false)}
                    onkeydown={(e) => { if (e.key === 'Enter') editing = false; }}
                    class="font-mono-num mx-0.5 w-12 rounded-[5px] bg-[var(--surface)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--fg-strong)] ring-1 ring-sky-500/45 outline-none"
                  />
                {:else}
                  <strong class="font-mono-num font-medium text-[var(--fg-strong)]">
                    −{discountPct || '20'}%
                  </strong>
                {/if}
                discount to
                <strong class="font-medium text-[var(--fg-strong)]">3 annual plans</strong>
              </span>
              <button
                type="button"
                onclick={() => (editing = !editing)}
                class="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg-strong)]"
              >
                <Pencil class="h-2.5 w-2.5" />
                {editing ? 'Done' : 'Edit'}
              </button>
            </div>
            <p class="mt-1.5 text-[11px] text-[var(--fg-subtle)]">
              Impact: Active immediately on checkout. Existing subscribers are unaffected.
            </p>
          </div>

          <div class="mt-3 flex flex-wrap items-center justify-end gap-1.5">
            <button
              type="button"
              onclick={() => (gateState = 'denied')}
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
            >
              <X class="h-3 w-3" />
              Deny
            </button>
            <button
              type="button"
              onclick={() => (gateState = 'approved-session')}
              class="inline-flex h-6 cursor-pointer items-center rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)]"
            >
              Allow for session
            </button>
            <button
              type="button"
              onclick={() => (gateState = 'approved-once')}
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-zinc-900 px-2 text-[11px] font-medium text-white transition-transform hover:bg-zinc-800 active:scale-[0.975] dark:bg-zinc-100 dark:text-zinc-950"
            >
              <Check class="h-3 w-3" />
              Allow once
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Immutable Audit Receipt -->
    <div class="ui-fold" data-open={!isPending ? 'true' : 'false'}>
      <div class="ui-fold-inner" aria-hidden={isPending}>
        <div class="pt-3">
          <div class="flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 pl-[27px] text-[11.5px]">
            <span class="text-[var(--fg-muted)]">
              {#if gateState === 'approved-session'}
                Executed −{discountPct || '20'}% coupon · Session rule saved for stripe.coupons.*
              {:else if gateState === 'approved-once'}
                Executed −{discountPct || '20'}% coupon · Audit receipt #8821
              {:else}
                Denied · Coder notified to propose an alternative
              {/if}
            </span>

            {#if isApproved}
              <button
                type="button"
                onclick={handleCopyReceipt}
                aria-label={copied ? 'Copied receipt' : 'Copy receipt #8821'}
                class="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-1.5 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
              >
                <span class="relative grid h-3.5 w-3.5 place-items-center">
                  <Copy class="ui-copy-icon absolute h-3 w-3" data-hidden={copied ? 'true' : 'false'} />
                  <Check class="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400" data-hidden={copied ? 'false' : 'true'} />
                </span>
                <span class="font-mono-code">{copied ? 'Copied' : '#8821'}</span>
              </button>
            {/if}
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
