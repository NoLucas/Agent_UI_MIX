<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { ArrowRight, ArrowRightLeft, Package, RotateCcw } from 'lucide-vue-next';
import { useOlaRef } from '../foundation/motion';
import { useAutoPlayState } from '../foundation/useAutoPlayState';

interface HandoffStage {
  id: string;
  agent: string;
  model: string;
  role: string;
  tools: string[];
  handoffNote: string;
  contextTokens: number;
  artifacts: string[];
}

const STAGES: HandoffStage[] = [
  {
    id: 'triage',
    agent: 'Triage',
    model: 'Gemini 3.8 Flash',
    role: 'Classified enterprise billing issue & extracted account ID',
    tools: ['slack', 'crm'],
    handoffNote: 'High-priority annual seat proration mismatch for Acme Corp.',
    contextTokens: 1840,
    artifacts: ['ticket-4821.json'],
  },
  {
    id: 'researcher',
    agent: 'Researcher',
    model: 'Sonnet 5.5',
    role: 'Audited Stripe invoices and located coupon stacking edge case',
    tools: ['stripe', 'postgres'],
    handoffNote: 'Found bug in proration_calc.ts line 114 when annual discount stacks.',
    contextTokens: 4320,
    artifacts: ['invoice_trace.sql', 'repro_case.md'],
  },
  {
    id: 'coder',
    agent: 'Coder',
    model: 'GPT-6 Sui',
    role: 'Patched proration ordering and added 4 regression unit tests',
    tools: ['code', 'shell'],
    handoffNote: 'All 42 billing specs pass; ready for security & edge-case review.',
    contextTokens: 6180,
    artifacts: ['proration_calc.ts', 'billing.spec.ts'],
  },
  {
    id: 'reviewer',
    agent: 'Reviewer',
    model: 'Opus 5.5',
    role: 'Verified idempotency keys and approved PR #489 for merge',
    tools: ['github', 'auth'],
    handoffNote: 'Clean diff, zero regression risk — queued for production deploy.',
    contextTokens: 2940,
    artifacts: ['PR #489 Approved'],
  },
];

const wrapRef = ref<HTMLElement | null>(null);
const { active, yieldToUser, resumeAutoPlay } = useAutoPlayState(wrapRef);

const activeIdx = ref(0);
const completedAll = ref(false);
const runKey = ref(0);

let stageTimer: number | null = null;
const clearStageTimer = () => {
  if (stageTimer !== null) {
    window.clearTimeout(stageTimer);
    stageTimer = null;
  }
};

watch(
  [active, activeIdx, completedAll, runKey],
  () => {
    clearStageTimer();
    if (!active.value) return;

    if (completedAll.value) {
      stageTimer = window.setTimeout(() => {
        completedAll.value = false;
        activeIdx.value = 0;
      }, 3400);
      return;
    }

    const delay = activeIdx.value === STAGES.length - 1 ? 2900 : 2700;
    stageTimer = window.setTimeout(() => {
      if (activeIdx.value < STAGES.length - 1) {
        activeIdx.value += 1;
      } else {
        completedAll.value = true;
      }
    }, delay);
  },
  { immediate: true }
);

onUnmounted(clearStageTimer);

const current = computed(() => STAGES[activeIdx.value]);
const smoothTokens = useOlaRef(() => current.value.contextTokens, 280, 1);
const statusSummary = computed(() =>
  completedAll.value ? '4 of 4 complete' : `Baton ${activeIdx.value + 1} of ${STAGES.length}`
);

const replay = () => {
  activeIdx.value = 0;
  completedAll.value = false;
  runKey.value += 1;
  resumeAutoPlay();
};

const selectStage = (idx: number) => {
  yieldToUser();
  completedAll.value = false;
  activeIdx.value = idx;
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
    <div class="mb-4 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <ArrowRightLeft class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
          Agent Handoff
        </span>
        <span class="text-[11.5px] text-[var(--fg-subtle)]">·</span>
        <span class="inline-flex overflow-hidden text-[11.5px] text-[var(--fg-subtle)]">
          <Transition name="ui-blur-roll" mode="out-in">
            <span
              :key="statusSummary"
              :class="active && !completedAll ? 'ui-shimmer-text' : ''"
            >
              {{ statusSummary }}
            </span>
          </Transition>
        </span>
      </div>

      <button
        type="button"
        class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.975]"
        @pointerdown.stop
        @click="replay"
      >
        <RotateCcw class="h-3 w-3" />
        Replay
      </button>
    </div>

    <!-- Relay Track -->
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <button
        v-for="(stage, idx) in STAGES"
        :key="stage.id"
        type="button"
        class="relative flex cursor-pointer flex-col rounded-[8px] p-3 text-left transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
        :class="
          !completedAll && idx === activeIdx
            ? 'bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.4)]'
            : 'surface-inset hover:bg-[var(--surface-hover)]'
        "
        @click="selectStage(idx)"
      >
        <div class="flex items-center justify-between gap-1.5">
          <span class="text-[12.5px] font-medium text-[var(--fg)]">{{ stage.agent }}</span>

          <span
            v-if="completedAll || idx < activeIdx"
            data-checked="true"
            class="ui-check-circle relative inline-grid h-[14px] w-[14px] shrink-0 place-items-center rounded-full bg-emerald-500"
          >
            <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
            </svg>
          </span>

          <svg
            v-else-if="!completedAll && idx === activeIdx"
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            class="ui-ray-spinner shrink-0 text-sky-500"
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

          <span v-else class="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        <div class="mt-0.5 text-[10.5px] text-[var(--fg-subtle)]">{{ stage.model }}</div>

        <div class="mt-2.5 flex flex-wrap gap-1">
          <span
            v-for="tool in stage.tools"
            :key="tool"
            class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]"
          >
            {{ tool }}
          </span>
        </div>

        <div
          v-if="!completedAll && idx === activeIdx"
          class="mt-3 flex items-center gap-1 rounded-[5px] bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:text-sky-300"
        >
          <Package class="h-2.5 w-2.5 shrink-0" />
          Holding context
        </div>
        <div v-else class="mt-3 h-[19px] text-[10px] leading-[19px] text-[var(--fg-subtle)]">
          {{ completedAll || idx < activeIdx ? 'Passed →' : 'Waiting' }}
        </div>
      </button>
    </div>

    <!-- Context Packet Detail -->
    <div class="mt-3.5 overflow-hidden border-t border-[var(--hairline)] pt-3.5">
      <Transition name="ui-swap" mode="out-in">
        <div :key="current.id">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 text-[12px] font-medium text-[var(--fg)]">
              <span>{{ current.agent }}</span>
              <template v-if="activeIdx < STAGES.length - 1">
                <ArrowRight class="h-3 w-3 text-[var(--fg-subtle)]" />
                <span class="text-[var(--fg-muted)]">{{ STAGES[activeIdx + 1].agent }}</span>
              </template>
            </div>
            <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              {{ Math.round(smoothTokens).toLocaleString('en-US') }} ctx tokens
            </span>
          </div>

          <p class="mt-1.5 text-[12px] leading-relaxed text-[var(--fg-muted)]">
            {{ current.handoffNote }}
          </p>

          <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span
              v-for="art in current.artifacts"
              :key="art"
              class="font-mono-code rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] text-[var(--fg-muted)]"
            >
              {{ art }}
            </span>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>
