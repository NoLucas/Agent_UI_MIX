<script lang="ts">
  import { KeyRound, RotateCcw } from 'lucide-svelte';
  import { silkyFly } from '../foundation/motion';

  type VerifyStatus = 'idle' | 'verifying' | 'error' | 'verified';

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  const CODE_LENGTH = 6;
  const VALID_CODE = '424242';

  let digits = $state<string[]>(Array(CODE_LENGTH).fill(''));
  let status = $state<VerifyStatus>('idle');
  let shakeCount = $state(0);

  let inputEls: Array<HTMLInputElement | null> = [];
  let verifyTimer: number | null = null;
  let autofillTimers: number[] = [];

  const hasAnyDigit = $derived(digits.some((d) => d !== ''));

  $effect(() => {
    return () => clearTimers();
  });

  function clearTimers() {
    if (verifyTimer !== null) {
      window.clearTimeout(verifyTimer);
      verifyTimer = null;
    }
    autofillTimers.forEach((id) => window.clearTimeout(id));
    autofillTimers = [];
  }

  function verifyCode(code: string) {
    clearTimers();
    status = 'verifying';

    verifyTimer = window.setTimeout(() => {
      if (code === VALID_CODE) {
        status = 'verified';
      } else {
        status = 'error';
        shakeCount += 1;
        window.requestAnimationFrame(() => {
          const last = inputEls[CODE_LENGTH - 1];
          last?.focus();
          last?.select();
        });
      }
      verifyTimer = null;
    }, 280);
  }

  function commitDigits(next: string[], focusIdx?: number) {
    digits = next;
    if (status === 'error') status = 'idle';

    if (typeof focusIdx === 'number') {
      const clamped = Math.max(0, Math.min(CODE_LENGTH - 1, focusIdx));
      inputEls[clamped]?.focus();
    }

    if (next.every((d) => d.length === 1)) {
      verifyCode(next.join(''));
    }
  }

  function handleInput(index: number, e: Event) {
    if (status === 'verifying' || status === 'verified') return;
    const raw = (e.currentTarget as HTMLInputElement).value;
    const numeric = raw.replace(/\D/g, '');
    const next = [...digits];

    if (!numeric) {
      next[index] = '';
      digits = next;
      if (status === 'error') status = 'idle';
      return;
    }

    if (numeric.length > 1) {
      const chars = numeric.slice(0, CODE_LENGTH - index).split('');
      chars.forEach((ch, offset) => {
        next[index + offset] = ch;
      });
      commitDigits(next, Math.min(CODE_LENGTH - 1, index + chars.length));
      return;
    }

    next[index] = numeric;
    commitDigits(next, index < CODE_LENGTH - 1 ? index + 1 : index);
  }

  function handleKeyDown(index: number, e: KeyboardEvent) {
    if (status === 'verifying' || status === 'verified') return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...digits];
      if (next[index] !== '') {
        next[index] = '';
        digits = next;
        if (status === 'error') status = 'idle';
      } else if (index > 0) {
        next[index - 1] = '';
        digits = next;
        if (status === 'error') status = 'idle';
        inputEls[index - 1]?.focus();
      }
      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputEls[index - 1]?.focus();
      return;
    }

    if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      e.preventDefault();
      inputEls[index + 1]?.focus();
      return;
    }

    if (/^[0-9]$/.test(e.key) && digits[index] === e.key) {
      e.preventDefault();
      commitDigits([...digits], index < CODE_LENGTH - 1 ? index + 1 : index);
    }
  }

  function handlePaste(index: number, e: ClipboardEvent) {
    if (status === 'verifying' || status === 'verified') return;
    e.preventDefault();
    const pasted = e.clipboardData?.getData('text').replace(/\D/g, '') ?? '';
    if (!pasted) return;

    const startIndex = pasted.length >= CODE_LENGTH ? 0 : index;
    const next = [...digits];
    const chars = pasted.slice(0, CODE_LENGTH - startIndex).split('');
    chars.forEach((ch, offset) => {
      next[startIndex + offset] = ch;
    });
    commitDigits(next, Math.min(CODE_LENGTH - 1, startIndex + chars.length - 1));
  }

  function handleClear() {
    clearTimers();
    digits = Array(CODE_LENGTH).fill('');
    status = 'idle';
    window.requestAnimationFrame(() => inputEls[0]?.focus());
  }

  function handleDemoFill() {
    if (status === 'verifying' || status === 'verified') return;
    clearTimers();
    status = 'idle';
    digits = Array(CODE_LENGTH).fill('');

    VALID_CODE.split('').forEach((char, idx) => {
      const id = window.setTimeout(() => {
        digits[idx] = char;
        inputEls[idx]?.focus();
        if (idx === CODE_LENGTH - 1) {
          verifyCode(VALID_CODE);
        }
      }, idx * 45);
      autofillTimers.push(id);
    });
  }
</script>

<div class="surface-frame flex flex-col p-5 {className}">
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

  {#if status !== 'verified'}
    <div in:silkyFly={{ y: 4, duration: 220 }} class="space-y-3">
      <p class="text-[12px] leading-[1.45] text-[var(--fg-muted)]">
        Enter the 6-digit pairing code shown on your local agent daemon to authorize this device.
      </p>

      <!-- 6-slot OTP Row with gentle horizontal invalid shake -->
      {#key shakeCount}
        <div class="flex items-center justify-center gap-1.5 py-1 {shakeCount > 0 && status === 'error' ? 'ui-otp-shake' : ''}">
          {#each digits as digit, idx}
            {#if idx === 3}
              <span aria-hidden="true" class="mx-0.5 h-[1.5px] w-2 rounded-full bg-[var(--hairline-strong)]"></span>
            {/if}
            <input
              bind:this={inputEls[idx]}
              type="text"
              inputmode="numeric"
              autocomplete={idx === 0 ? 'one-time-code' : 'off'}
              maxlength="1"
              value={digit}
              disabled={status === 'verifying'}
              oninput={(e) => handleInput(idx, e)}
              onkeydown={(e) => handleKeyDown(idx, e)}
              onpaste={(e) => handlePaste(idx, e)}
              onfocus={(e) => (e.currentTarget as HTMLInputElement).select()}
              aria-label="Pairing code digit {idx + 1} of {CODE_LENGTH}"
              class="font-mono-num h-11 w-9.5 rounded-[8px] text-center text-[16px] font-medium transition-[background-color,box-shadow,color] duration-150 outline-none sm:w-10 {status === 'error' ? 'bg-rose-500/[0.06] text-rose-700 shadow-[0_0_0_1px_rgba(225,29,72,0.38)] focus:shadow-[0_0_0_1.5px_rgba(225,29,72,0.55),0_0_0_3px_rgba(225,29,72,0.12)] dark:bg-rose-500/12 dark:text-rose-300' : digit ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline-strong)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]' : 'bg-[var(--surface-subtle)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'}"
            />
          {/each}
        </div>
      {/key}

      <!-- Status & Demo Code Hint -->
      <div class="flex min-h-[22px] items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11px]">
        {#if status === 'verifying'}
          <span in:silkyFly={{ y: 0, duration: 150 }} class="inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" class="ui-ray-spinner">
              {#each [0, 1, 2, 3, 4, 5, 6, 7] as i}
                <line x1="8" y1="2.2" x2="8" y2="5.1" transform="rotate({i * 45} 8 8)" style="animation-delay: {(i - 8) * 100}ms" />
              {/each}
            </svg>
            <span class="ui-shimmer-text">Verifying handshake…</span>
          </span>
        {:else if status === 'error'}
          <span in:silkyFly={{ y: 2, duration: 150 }} class="font-medium text-rose-600 dark:text-rose-400">
            Invalid code — expected <span class="font-mono-num">{VALID_CODE}</span>
          </span>
        {:else}
          <span class="text-[var(--fg-subtle)]">
            Demo code:
            <button
              type="button"
              onclick={handleDemoFill}
              class="font-mono-num cursor-pointer rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
            >
              {VALID_CODE}
            </button>
          </span>
        {/if}

        {#if hasAnyDigit && status !== 'verifying'}
          <button
            type="button"
            onclick={handleClear}
            class="cursor-pointer rounded-[4px] text-[11px] font-medium text-[var(--fg-subtle)] transition-colors hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
          >
            Clear
          </button>
        {/if}
      </div>
    </div>
  {:else}
    <div
      in:silkyFly={{ y: 4, duration: 240 }}
      class="relative flex flex-col items-center overflow-hidden rounded-[9px] bg-emerald-500/[0.06] px-4 py-5 text-center ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]"
    >
      <span class="ui-bar-shine pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-emerald-500/40"></span>
      <span data-checked="true" class="ui-check-circle mb-2.5 inline-grid h-[34px] w-[34px] place-items-center rounded-full bg-emerald-600 dark:bg-emerald-500">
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
        onclick={handleClear}
        class="mt-3.5 inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)]"
      >
        <RotateCcw class="h-2.5 w-2.5" />
        Pair another
      </button>
    </div>
  {/if}
</div>
