<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue';
import { Check, Copy, Pencil, RotateCcw, ShieldAlert, X } from 'lucide-vue-next';

type GateState = 'pending' | 'approved-once' | 'approved-session' | 'denied';

const state = ref<GateState>('pending');
const discountPct = ref('20');
const editing = ref(false);
const copiedReceipt = ref(false);
const discountInputRef = ref<HTMLInputElement | null>(null);

let copyTimer: number | null = null;
onUnmounted(() => {
  if (copyTimer !== null) window.clearTimeout(copyTimer);
});

const isPending = computed(() => state.value === 'pending');
const isApproved = computed(() => state.value === 'approved-once' || state.value === 'approved-session');
const isDenied = computed(() => state.value === 'denied');
const couponCode = computed(() => `WELCOME${discountPct.value || '20'}`);
const statusKey = computed(() =>
  isPending.value ? 'pending' : isApproved.value ? 'approved' : 'denied'
);

const toggleEdit = async () => {
  editing.value = !editing.value;
  if (editing.value) {
    await nextTick();
    discountInputRef.value?.focus();
    discountInputRef.value?.select();
  }
};

const resetGate = () => {
  state.value = 'pending';
  editing.value = false;
};

const copyReceipt = () => {
  const payload = `stripe.coupons.create(${couponCode.value}, -${discountPct.value || '20'}%) #8821`;
  try {
    navigator.clipboard?.writeText(payload)?.catch(() => {});
  } catch {
    // Ignore clipboard restrictions
  }
  copiedReceipt.value = true;
  if (copyTimer !== null) window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    copiedReceipt.value = false;
  }, 1600);
};
</script>

<template>
  <div class="surface-frame flex flex-col p-5">
    <!-- Header -->
    <div class="mb-3.5 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <ShieldAlert class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
          Tool Approval Gate
        </span>
      </div>

      <Transition name="ui-swap" mode="out-in">
        <div :key="statusKey" class="flex items-center gap-1.5">
          <span
            v-if="isPending"
            class="rounded-[5px] bg-amber-500/12 px-1.5 py-[2px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300"
          >
            Elevated
          </span>
          <template v-else>
            <span
              class="rounded-[5px] px-1.5 py-[2px] text-[10.5px] font-medium"
              :class="
                isApproved
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
              "
            >
              {{ isApproved ? 'Approved' : 'Denied' }}
            </span>
            <button
              type="button"
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
              @click="resetGate"
            >
              <RotateCcw class="h-3 w-3" />
              Reset
            </button>
          </template>
        </div>
      </Transition>
    </div>

    <!-- Decision Subject Row -->
    <div class="border-t border-[var(--hairline)] pt-3.5">
      <div class="flex items-start gap-2.5">
        <div class="mt-0.5 shrink-0">
          <Transition name="ui-pop" mode="out-in">
            <span
              v-if="isDenied"
              key="denied"
              class="inline-grid h-[17px] w-[17px] place-items-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]"
            >
              <X class="h-2.5 w-2.5" />
            </span>
            <span
              v-else
              key="check"
              :data-checked="isApproved ? 'true' : 'false'"
              class="ui-check-circle relative inline-grid h-[17px] w-[17px] shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-200"
              :class="
                isApproved
                  ? 'bg-emerald-600 shadow-none dark:bg-emerald-500'
                  : 'bg-transparent shadow-[inset_0_0_0_1px_var(--hairline-strong)]'
              "
            >
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
              </svg>
            </span>
          </Transition>
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              :data-done="isDenied ? 'true' : 'false'"
              class="ui-strike-line text-[13px] font-medium transition-colors duration-200"
              :class="isDenied ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg-strong)]'"
            >
              Create Stripe coupon
              <span class="font-mono-code ml-1 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[11.5px]">
                {{ couponCode }}
              </span>
            </span>
          </div>
          <div class="mt-1 text-[11px] text-[var(--fg-subtle)]">
            Requested by Coder · Live production workspace ·
            <span class="font-mono-code">stripe.coupons.create</span>
          </div>
        </div>
      </div>

      <!-- Pending Editable Parameters & Actions -->
      <div class="ui-fold" :data-open="isPending ? 'true' : 'false'">
        <div class="ui-fold-inner" :aria-hidden="!isPending">
          <div class="pt-3 pl-[27px]">
            <div class="surface-inset rounded-[8px] px-3.5 py-3 text-[12px]">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[var(--fg-muted)]">
                  Apply
                  <input
                    v-if="editing"
                    ref="discountInputRef"
                    v-model="discountPct"
                    type="number"
                    min="5"
                    max="50"
                    class="font-mono-num mx-1 w-12 rounded-[5px] bg-[var(--surface)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--fg-strong)] ring-1 ring-sky-500/45 outline-none"
                    @blur="editing = false"
                    @keydown.enter="editing = false"
                  />
                  <strong v-else class="font-mono-num mx-0.5 font-medium text-[var(--fg-strong)]">
                    −{{ discountPct || '20' }}%
                  </strong>
                  discount to
                  <strong class="font-medium text-[var(--fg-strong)]">3 annual plans</strong>
                </span>
                <button
                  type="button"
                  class="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] text-[var(--fg-subtle)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg-strong)]"
                  @click="toggleEdit"
                >
                  <Pencil class="h-2.5 w-2.5" />
                  {{ editing ? 'Done' : 'Edit' }}
                </button>
              </div>
              <p class="mt-1.5 text-[11px] text-[var(--fg-subtle)]">
                Impact: Active immediately on checkout. Existing subscribers are unaffected.
              </p>
            </div>

            <div class="mt-3 flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.975]"
                @click="state = 'denied'"
              >
                <X class="h-3 w-3" />
                Deny
              </button>
              <button
                type="button"
                class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition hover:bg-[var(--surface-hover)] active:scale-[0.975]"
                @click="state = 'approved-session'"
              >
                Allow for session
              </button>
              <button
                type="button"
                class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-zinc-900 px-2 text-[11px] font-medium text-white shadow-[0_1px_1px_rgba(0,0,0,0.12)] transition hover:bg-zinc-800 active:scale-[0.975] dark:bg-zinc-100 dark:text-zinc-950"
                @click="state = 'approved-once'"
              >
                <Check class="h-3 w-3" />
                Allow once
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Immutable Audit Receipt -->
      <div class="ui-fold" :data-open="!isPending ? 'true' : 'false'">
        <div class="ui-fold-inner" :aria-hidden="isPending">
          <div class="pt-3">
            <div class="flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 pl-[27px] text-[11.5px]">
              <span class="text-[var(--fg-muted)]">
                {{
                  state === 'approved-session'
                    ? `Executed −${discountPct || '20'}% coupon · Session rule saved for stripe.coupons.*`
                    : state === 'approved-once'
                      ? `Executed −${discountPct || '20'}% coupon · Audit receipt #8821`
                      : 'Denied · Coder notified to propose an alternative'
                }}
              </span>

              <button
                v-if="isApproved"
                type="button"
                class="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-1.5 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                @click="copyReceipt"
              >
                <span class="relative grid h-3.5 w-3.5 place-items-center">
                  <Copy class="ui-copy-icon absolute h-3 w-3" :data-hidden="copiedReceipt ? 'true' : 'false'" />
                  <Check class="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400" :data-hidden="copiedReceipt ? 'false' : 'true'" />
                </span>
                <span>{{ copiedReceipt ? 'Copied' : '#8821' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
