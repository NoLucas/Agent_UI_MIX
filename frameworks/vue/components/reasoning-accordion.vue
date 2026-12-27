<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { Brain, Check, ChevronRight, Copy, RotateCcw } from 'lucide-vue-next';
import { prefersReducedMotion } from '../foundation/motion';
import { useAutoPlayState } from '../foundation/useAutoPlayState';

const THOUGHT_STEPS = [
  {
    phase: 'Comparing 5 competitor tiers',
    detail: 'Comparing annual vs. monthly conversion rates across the 5 competitor tiers…',
    elapsed: 0.6,
  },
  {
    phase: 'Checking Stripe proration rules',
    detail: 'Checking Stripe proration rules when WELCOME20 stacks with annual billing…',
    elapsed: 1.9,
  },
  {
    phase: 'Drafting tier positioning',
    detail: 'Drafting concise tier positioning that keeps enterprise custom-quoted.',
    elapsed: 3.2,
  },
];

const ANSWER_TEXT =
  'Lead with annual savings (20% off) in the billing toggle while keeping monthly pricing transparent below. Apply WELCOME20 after annual proration so checkout totals match the quoted $79/mo.';

const wrapRef = ref<HTMLElement | null>(null);
const { active, inView, yieldToUser, resumeAutoPlay } = useAutoPlayState(wrapRef);

const reducedInitial = prefersReducedMotion();
const phase = ref<'thinking' | 'answering' | 'done'>(reducedInitial ? 'done' : 'thinking');
const thoughtCount = ref(reducedInitial ? THOUGHT_STEPS.length : 1);
const expanded = ref(!reducedInitial);
const answerChars = ref(reducedInitial ? ANSWER_TEXT.length : 0);
const thoughtSec = ref(reducedInitial ? 3.8 : THOUGHT_STEPS[0].elapsed);
const runKey = ref(0);
const copied = ref(false);

let phaseTimer: number | null = null;
let streamTimer: number | null = null;
let copyTimer: number | null = null;

const clearPhaseTimer = () => {
  if (phaseTimer !== null) {
    window.clearTimeout(phaseTimer);
    phaseTimer = null;
  }
};

const clearStreamTimer = () => {
  if (streamTimer !== null) {
    window.clearInterval(streamTimer);
    streamTimer = null;
  }
};

watch(
  [active, phase, thoughtCount, runKey],
  () => {
    clearPhaseTimer();
    if (!active.value) return;

    if (phase.value === 'thinking') {
      const delay = thoughtCount.value === 1 ? 2300 : thoughtCount.value === 2 ? 2400 : 2500;
      phaseTimer = window.setTimeout(() => {
        if (thoughtCount.value === 1) {
          thoughtCount.value = 2;
          thoughtSec.value = THOUGHT_STEPS[1].elapsed;
        } else if (thoughtCount.value === 2) {
          thoughtCount.value = 3;
          thoughtSec.value = THOUGHT_STEPS[2].elapsed;
        } else {
          thoughtSec.value = 3.8;
          phase.value = 'answering';
          expanded.value = false;
        }
      }, delay);
      return;
    }

    if (phase.value === 'done') {
      phaseTimer = window.setTimeout(() => {
        answerChars.value = 0;
        thoughtCount.value = 1;
        thoughtSec.value = THOUGHT_STEPS[0].elapsed;
        expanded.value = true;
        phase.value = 'thinking';
      }, 3400);
    }
  },
  { immediate: true }
);

watch(
  [phase, inView],
  () => {
    clearStreamTimer();
    if (phase.value !== 'answering' || !inView.value) return;

    streamTimer = window.setInterval(() => {
      if (answerChars.value >= ANSWER_TEXT.length) {
        phase.value = 'done';
        clearStreamTimer();
        return;
      }
      answerChars.value = Math.min(ANSWER_TEXT.length, answerChars.value + 2);
    }, 36);
  },
  { immediate: true }
);

onUnmounted(() => {
  clearPhaseTimer();
  clearStreamTimer();
  if (copyTimer !== null) window.clearTimeout(copyTimer);
});

const isThinking = computed(() => phase.value === 'thinking');
const isDone = computed(() => phase.value === 'done');
const visibleThoughts = computed(() => THOUGHT_STEPS.slice(0, thoughtCount.value));
const currentPhaseLabel = computed(() =>
  isThinking.value
    ? THOUGHT_STEPS[Math.min(thoughtCount.value - 1, THOUGHT_STEPS.length - 1)].phase
    : `Thought for ${thoughtSec.value.toFixed(1)}s`
);

const handleReplay = () => {
  phase.value = 'thinking';
  thoughtCount.value = 1;
  expanded.value = true;
  answerChars.value = 0;
  thoughtSec.value = THOUGHT_STEPS[0].elapsed;
  runKey.value += 1;
  resumeAutoPlay();
};

const handleToggleTrace = () => {
  yieldToUser();
  expanded.value = !expanded.value;
};

const handleCopyAnswer = () => {
  try {
    navigator.clipboard?.writeText(ANSWER_TEXT)?.catch(() => {});
  } catch {
    // Ignore clipboard restrictions
  }
  copied.value = true;
  if (copyTimer !== null) window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    copied.value = false;
  }, 1600);
};
</script>

<template>
  <div
    ref="wrapRef"
    data-self-autoplay="true"
    class="surface-frame flex flex-col p-5"
    @pointerdown="yieldToUser"
  >
    <!-- Header -->
    <div class="mb-3.5 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <Brain class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
          Reasoning Accordion
        </span>
      </div>

      <div class="flex items-center gap-1">
        <Transition name="ui-pop">
          <button
            v-if="isDone"
            type="button"
            class="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] px-1.5 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.97]"
            @pointerdown.stop
            @click="handleCopyAnswer"
          >
            <span class="relative grid h-3.5 w-3.5 place-items-center">
              <Copy class="ui-copy-icon absolute h-3 w-3" :data-hidden="copied ? 'true' : 'false'" />
              <Check class="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400" :data-hidden="copied ? 'false' : 'true'" />
            </span>
            <span>{{ copied ? 'Copied' : 'Copy' }}</span>
          </button>
        </Transition>

        <button
          type="button"
          class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.975]"
          @pointerdown.stop
          @click="handleReplay"
        >
          <RotateCcw class="h-3 w-3" />
          Replay
        </button>
      </div>
    </div>

    <!-- Inset Reasoning Trace Block -->
    <div class="surface-inset rounded-[8px] px-3.5 py-2.5">
      <button
        type="button"
        :aria-expanded="expanded"
        class="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[12px] outline-none"
        @click="handleToggleTrace"
      >
        <span class="inline-flex min-w-0 items-center gap-2 font-medium">
          <Transition name="ui-pop" mode="out-in">
            <svg
              v-if="isThinking"
              key="ray-spinner"
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              class="ui-ray-spinner shrink-0 text-[var(--fg-muted)]"
            >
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
            <ChevronRight
              v-else
              key="trace-chevron"
              class="h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              :class="expanded ? 'rotate-90' : 'rotate-0'"
            />
          </Transition>

          <span class="relative inline-flex overflow-hidden py-[1px] -my-[1px]">
            <Transition name="ui-blur-roll" mode="out-in">
              <span
                :key="currentPhaseLabel"
                class="inline-block whitespace-nowrap text-[12px] font-medium"
                :class="
                  isThinking
                    ? 'ui-shimmer-text text-[var(--fg-strong)]'
                    : 'text-[var(--fg-muted)]'
                "
              >
                {{ currentPhaseLabel }}
              </span>
            </Transition>
          </span>

          <Transition name="ui-pop">
            <span
              v-if="isThinking"
              class="font-mono-num rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-subtle)]"
            >
              {{ thoughtSec.toFixed(1) }}s
            </span>
          </Transition>
        </span>

        <span class="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-[var(--fg-subtle)] transition-colors duration-200 hover:text-[var(--fg-muted)]">
          <span
            v-if="isDone"
            data-checked="true"
            class="ui-check-circle relative inline-grid h-3 w-3 shrink-0 place-items-center rounded-full bg-emerald-600 dark:bg-emerald-500"
          >
            <svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
            </svg>
          </span>
          <span>{{ expanded ? 'Hide' : 'Show trace' }}</span>
        </span>
      </button>

      <!-- Shadow-safe Calm Fold Panel -->
      <div class="ui-fold ui-fold-calm" :data-open="expanded ? 'true' : 'false'">
        <div class="ui-fold-inner" :aria-hidden="!expanded">
          <TransitionGroup
            name="ui-swap"
            tag="div"
            class="mt-2.5 space-y-1.5 border-l border-[var(--hairline-strong)] pl-3 pb-0.5 text-[11.5px] leading-relaxed"
          >
            <p
              v-for="(step, idx) in visibleThoughts"
              :key="step.phase"
              class="transition-colors duration-300"
              :class="isThinking && idx === thoughtCount - 1 ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'"
            >
              {{ step.detail }}
            </p>
          </TransitionGroup>
        </div>
      </div>
    </div>

    <!-- Streamed Final Answer -->
    <div class="mt-3.5 min-h-[64px] border-t border-[var(--hairline)] pt-3.5 text-[13px] leading-relaxed text-[var(--fg-strong)]">
      <p v-if="answerChars > 0">
        {{ ANSWER_TEXT.slice(0, answerChars) }}<span
          v-if="phase === 'answering'"
          class="ml-0.5 inline-block h-[13px] w-[1.5px] translate-y-[2px] bg-sky-500"
        />
      </p>
      <span
        v-else
        class="text-[12px]"
        :class="isThinking ? 'ui-shimmer-text' : 'text-[var(--fg-subtle)]'"
      >
        Synthesizing final recommendation…
      </span>
    </div>
  </div>
</template>
