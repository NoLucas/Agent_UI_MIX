<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { KeyRound, RotateCcw } from 'lucide-vue-next';

const CODE_LENGTH = 6;
const VALID_CODE = '424242';

type VerifyStatus = 'idle' | 'verifying' | 'error' | 'verified';

const digits = ref<string[]>(Array(CODE_LENGTH).fill(''));
const status = ref<VerifyStatus>('idle');
const shakeCount = ref(0);
const inputRefs = ref<Array<HTMLInputElement | null>>([]);

let verifyTimer: number | null = null;
let autofillTimers: number[] = [];

const clearTimers = () => {
  if (verifyTimer !== null) {
    window.clearTimeout(verifyTimer);
    verifyTimer = null;
  }
  autofillTimers.forEach((id) => window.clearTimeout(id));
  autofillTimers = [];
};

onUnmounted(clearTimers);

const setInputRef = (index: number, el: unknown) => {
  inputRefs.value[index] = el instanceof HTMLInputElement ? el : null;
};

const verifyCode = (code: string) => {
  clearTimers();
  status.value = 'verifying';

  verifyTimer = window.setTimeout(() => {
    if (code === VALID_CODE) {
      status.value = 'verified';
    } else {
      status.value = 'error';
      shakeCount.value += 1;
      window.requestAnimationFrame(() => {
        inputRefs.value[CODE_LENGTH - 1]?.focus();
        inputRefs.value[CODE_LENGTH - 1]?.select();
      });
    }
    verifyTimer = null;
  }, 280);
};

const commitDigits = (next: string[], focusIdx?: number) => {
  digits.value = next;
  if (status.value === 'error') status.value = 'idle';

  if (typeof focusIdx === 'number') {
    const clamped = Math.max(0, Math.min(CODE_LENGTH - 1, focusIdx));
    inputRefs.value[clamped]?.focus();
  }

  if (next.every((d) => d.length === 1)) {
    verifyCode(next.join(''));
  }
};

const onInput = (index: number, e: Event) => {
  if (status.value === 'verifying' || status.value === 'verified') return;
  const input = e.target as HTMLInputElement;
  const numeric = input.value.replace(/\D/g, '');

  if (!numeric) {
    const next = [...digits.value];
    next[index] = '';
    digits.value = next;
    input.value = '';
    if (status.value === 'error') status.value = 'idle';
    return;
  }

  const next = [...digits.value];
  if (numeric.length > 1) {
    const chars = numeric.slice(0, CODE_LENGTH - index).split('');
    chars.forEach((ch, offset) => {
      next[index + offset] = ch;
    });
    commitDigits(next, Math.min(CODE_LENGTH - 1, index + chars.length));
    return;
  }

  next[index] = numeric;
  input.value = numeric;
  commitDigits(next, index < CODE_LENGTH - 1 ? index + 1 : index);
};

const onKeyDown = (index: number, e: KeyboardEvent) => {
  if (status.value === 'verifying' || status.value === 'verified') return;

  if (e.key === 'Backspace') {
    e.preventDefault();
    const next = [...digits.value];
    if (next[index] !== '') {
      next[index] = '';
      digits.value = next;
      if (status.value === 'error') status.value = 'idle';
    } else if (index > 0) {
      next[index - 1] = '';
      digits.value = next;
      if (status.value === 'error') status.value = 'idle';
      inputRefs.value[index - 1]?.focus();
    }
    return;
  }

  if (e.key === 'ArrowLeft' && index > 0) {
    e.preventDefault();
    inputRefs.value[index - 1]?.focus();
    return;
  }

  if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
    e.preventDefault();
    inputRefs.value[index + 1]?.focus();
    return;
  }

  if (/^[0-9]$/.test(e.key) && digits.value[index] === e.key) {
    e.preventDefault();
    commitDigits([...digits.value], index < CODE_LENGTH - 1 ? index + 1 : index);
  }
};

const onPaste = (index: number, e: ClipboardEvent) => {
  if (status.value === 'verifying' || status.value === 'verified') return;
  e.preventDefault();
  const pasted = e.clipboardData?.getData('text').replace(/\D/g, '') ?? '';
  if (!pasted) return;

  const startIndex = pasted.length >= CODE_LENGTH ? 0 : index;
  const next = [...digits.value];
  const chars = pasted.slice(0, CODE_LENGTH - startIndex).split('');
  chars.forEach((ch, offset) => {
    next[startIndex + offset] = ch;
  });
  commitDigits(next, Math.min(CODE_LENGTH - 1, startIndex + chars.length - 1));
};

const handleClear = () => {
  clearTimers();
  digits.value = Array(CODE_LENGTH).fill('');
  status.value = 'idle';
  window.requestAnimationFrame(() => {
    inputRefs.value[0]?.focus();
  });
};

const handleDemoFill = () => {
  if (status.value === 'verifying' || status.value === 'verified') return;
  clearTimers();
  status.value = 'idle';
  digits.value = Array(CODE_LENGTH).fill('');

  VALID_CODE.split('').forEach((char, idx) => {
    const id = window.setTimeout(() => {
      const next = [...digits.value];
      next[idx] = char;
      digits.value = next;
      inputRefs.value[idx]?.focus();
      if (idx === CODE_LENGTH - 1) {
        verifyCode(VALID_CODE);
      }
    }, idx * 45);
    autofillTimers.push(id);
  });
};

const hasAnyDigit = computed(() => digits.value.some((d) => d !== ''));
</script>

<template>
  <div class="surface-frame flex flex-col p-5">
    <!-- Header -->
    <div class="mb-3.5 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <KeyRound class="h-3.5 w-3.5 text-[var(--fg-muted)]" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
          Device Pairing Code
        </span>
      </div>

      <span class="font-mono-code rounded-full bg-[var(--surface-muted)] px-2 py-[2px] text-[10.5px] text-[var(--fg-subtle)]">
        runner-studio-01
      </span>
    </div>

    <Transition name="ui-swap" mode="out-in">
      <div v-if="status !== 'verified'" key="entry" class="space-y-3">
        <p class="text-[12px] leading-[1.45] text-[var(--fg-muted)]">
          Enter the 6-digit pairing code shown on your local agent daemon to authorize this device.
        </p>

        <!-- 6-Slot OTP Row -->
        <div
          :key="`otp-row-${shakeCount}`"
          class="flex items-center justify-center gap-1.5 py-1"
          :class="shakeCount > 0 && status === 'error' ? 'ui-shake' : ''"
        >
          <template v-for="(digit, idx) in digits" :key="idx">
            <span
              v-if="idx === 3"
              aria-hidden="true"
              class="mx-0.5 h-[1.5px] w-2 rounded-full bg-[var(--hairline-strong)]"
            />
            <input
              :ref="(el) => setInputRef(idx, el)"
              type="text"
              inputmode="numeric"
              :autocomplete="idx === 0 ? 'one-time-code' : 'off'"
              maxlength="1"
              :value="digit"
              :disabled="status === 'verifying'"
              :aria-label="`Pairing code digit ${idx + 1} of ${CODE_LENGTH}`"
              class="font-mono-num h-11 w-9.5 rounded-[8px] text-center text-[16px] font-medium transition-[background-color,box-shadow,color] duration-150 outline-none sm:w-10"
              :class="
                status === 'error'
                  ? 'bg-rose-500/[0.06] text-rose-700 shadow-[0_0_0_1px_rgba(225,29,72,0.38)] focus:shadow-[0_0_0_1.5px_rgba(225,29,72,0.55),0_0_0_3px_rgba(225,29,72,0.12)] dark:bg-rose-500/12 dark:text-rose-300'
                  : digit
                    ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline-strong)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'
              "
              @input="onInput(idx, $event)"
              @keydown="onKeyDown(idx, $event)"
              @paste="onPaste(idx, $event)"
              @focus="($event.target as HTMLInputElement).select()"
            />
          </template>
        </div>

        <!-- Status & Demo Fill Bar -->
        <div class="flex min-h-[22px] items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11px]">
          <Transition name="ui-swap" mode="out-in">
            <span
              v-if="status === 'verifying'"
              key="verifying"
              class="inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" class="ui-ray-spinner">
                <line
                  v-for="ray in 8"
                  :key="ray"
                  x1="8"
                  y1="2.2"
                  x2="8"
                  y2="5.1"
                  :transform="`rotate(${(ray - 1) * 45} 8 8)`"
                  :style="{ animationDelay: `${(ray - 9) * 100}ms` }"
                />
              </svg>
              <span class="ui-shimmer-text">Verifying handshake…</span>
            </span>

            <span
              v-else-if="status === 'error'"
              key="error"
              class="font-medium text-rose-600 dark:text-rose-400"
            >
              Invalid code — expected <span class="font-mono-num">{{ VALID_CODE }}</span>
            </span>

            <span v-else key="hint" class="text-[var(--fg-subtle)]">
              Demo code:
              <button
                type="button"
                class="font-mono-num ml-1 cursor-pointer rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
                @click="handleDemoFill"
              >
                {{ VALID_CODE }}
              </button>
            </span>
          </Transition>

          <button
            v-if="hasAnyDigit && status !== 'verifying'"
            type="button"
            class="cursor-pointer rounded-[4px] text-[11px] font-medium text-[var(--fg-subtle)] transition-colors hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
            @click="handleClear"
          >
            Clear
          </button>
        </div>
      </div>

      <!-- Verified State -->
      <div
        v-else
        key="verified"
        class="relative flex flex-col items-center overflow-hidden rounded-[9px] bg-emerald-500/[0.06] px-4 py-5 text-center ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]"
      >
        <span class="ui-bar-shine pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-emerald-500/40" />
        <span
          data-checked="true"
          class="ui-check-circle relative mb-2.5 inline-grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-emerald-600 dark:bg-emerald-500"
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
          </svg>
        </span>
        <div class="text-[13px] font-medium text-emerald-800 dark:text-emerald-200">
          Device paired securely
        </div>
        <div class="font-mono-code mt-0.5 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
          code 424-242 · mTLS session active
        </div>
        <button
          type="button"
          class="mt-3.5 inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition hover:bg-[var(--surface-hover)] active:scale-[0.975]"
          @click="handleClear"
        >
          <RotateCcw class="h-2.5 w-2.5" />
          Pair another
        </button>
      </div>
    </Transition>
  </div>
</template>
