<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue';
import {
  AlertCircle,
  FastForward,
  ListChecks,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-vue-next';

export type PlanStepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';
export type PlanPhase = 'review' | 'running' | 'stopped' | 'done' | 'cancelled';

export interface PlanStep {
  id: string;
  title: string;
  status: PlanStepStatus;
  durationSec?: number;
  error?: string;
  tools?: string[];
}

const DEFAULT_STEPS: PlanStep[] = [
  { id: 's1', title: 'Audit 5 competitor annual pricing tiers', status: 'pending', tools: ['search', 'sheet'] },
  { id: 's2', title: 'Verify Stripe proration stacking for WELCOME20', status: 'pending', tools: ['stripe', 'code'] },
  { id: 's3', title: 'Update pricing page toggle and checkout banner', status: 'pending', tools: ['code', 'browser'] },
  { id: 's4', title: 'Run 42 billing regression specs before deploy', status: 'pending', tools: ['terminal', 'github'] },
];

const props = withDefaults(
  defineProps<{
    title?: string;
    estimatedTime?: string;
    steps?: PlanStep[];
    phase?: PlanPhase;
    elapsedSec?: number;
  }>(),
  {
    title: 'Launch annual billing & WELCOME20 promo',
    estimatedTime: '~2 min',
  }
);

const emit = defineEmits<{
  run: [];
  cancel: [];
  retryStep: [stepId: string];
  skipStep: [stepId: string];
  runAgain: [];
  editStep: [stepId: string, title: string];
  removeStep: [stepId: string];
  addStep: [title: string];
}>();

const isControlled = computed(() => props.steps !== undefined && props.phase !== undefined);
const localSteps = ref<PlanStep[]>(DEFAULT_STEPS.map((s) => ({ ...s })));
const localPhase = ref<PlanPhase>('review');
const localElapsed = ref(0);
const newStepText = ref('');
const adding = ref(false);
const newStepInputRef = ref<HTMLInputElement | null>(null);

const openAddStep = async () => {
  adding.value = true;
  await nextTick();
  newStepInputRef.value?.focus();
};

let runInterval: number | null = null;

const clearRunTimer = () => {
  if (runInterval !== null) {
    window.clearInterval(runInterval);
    runInterval = null;
  }
};

onUnmounted(clearRunTimer);

const activeSteps = computed(() => (isControlled.value ? props.steps! : localSteps.value));
const activePhase = computed(() => (isControlled.value ? props.phase! : localPhase.value));
const activeElapsed = computed(() => (isControlled.value ? (props.elapsedSec ?? 0) : localElapsed.value));

const runningIdx = computed(() => activeSteps.value.findIndex((s) => s.status === 'running'));
const failedIdx = computed(() => activeSteps.value.findIndex((s) => s.status === 'failed'));
const completedCount = computed(
  () => activeSteps.value.filter((s) => s.status === 'done' || s.status === 'skipped').length
);
const activeStepNumber = computed(() =>
  runningIdx.value >= 0 ? runningIdx.value + 1 : Math.min(activeSteps.value.length, completedCount.value + 1)
);
const progressRatio = computed(() =>
  activeSteps.value.length > 0 ? completedCount.value / activeSteps.value.length : 0
);
const showProgressBar = computed(
  () => activePhase.value !== 'review' && activePhase.value !== 'cancelled'
);

const startLocalRunner = (startIndex = 0) => {
  clearRunTimer();
  localPhase.value = 'running';
  let idx = startIndex;
  let stepTicks = 0;

  if (localSteps.value[idx]) {
    localSteps.value[idx].status = 'running';
    localSteps.value[idx].durationSec = 0;
  }

  runInterval = window.setInterval(() => {
    localElapsed.value = Number((localElapsed.value + 0.2).toFixed(1));
    const current = localSteps.value[idx];
    if (!current) {
      localPhase.value = 'done';
      clearRunTimer();
      return;
    }

    stepTicks += 1;
    current.durationSec = Number((stepTicks * 0.2).toFixed(1));

    if (stepTicks >= 7) {
      current.status = 'done';
      idx += 1;
      stepTicks = 0;
      if (idx >= localSteps.value.length) {
        localPhase.value = 'done';
        clearRunTimer();
      } else {
        localSteps.value[idx].status = 'running';
        localSteps.value[idx].durationSec = 0;
      }
    }
  }, 200);
};

const handleRun = () => {
  emit('run');
  if (isControlled.value) return;
  localElapsed.value = 0;
  localSteps.value = localSteps.value.map((s) => ({ ...s, status: 'pending', durationSec: undefined, error: undefined }));
  startLocalRunner(0);
};

const handleCancel = () => {
  emit('cancel');
  if (isControlled.value) return;
  clearRunTimer();
  localPhase.value = 'cancelled';
};

const handleRunAgain = () => {
  emit('runAgain');
  if (isControlled.value) return;
  clearRunTimer();
  localPhase.value = 'review';
  localElapsed.value = 0;
  localSteps.value = localSteps.value.map((s) => ({ ...s, status: 'pending', durationSec: undefined, error: undefined }));
};

const handleEditStep = (stepId: string, value: string) => {
  emit('editStep', stepId, value);
  if (isControlled.value) return;
  const target = localSteps.value.find((s) => s.id === stepId);
  if (target) target.title = value;
};

const handleRemoveStep = (stepId: string) => {
  emit('removeStep', stepId);
  if (isControlled.value || localSteps.value.length <= 1) return;
  localSteps.value = localSteps.value.filter((s) => s.id !== stepId);
};

const handleAddSubmit = () => {
  const trimmed = newStepText.value.trim();
  if (!trimmed) return;
  emit('addStep', trimmed);
  if (!isControlled.value) {
    localSteps.value.push({ id: `s-${Date.now()}`, title: trimmed, status: 'pending' });
  }
  newStepText.value = '';
  adding.value = false;
};

const handleRetryFailed = () => {
  const step = activeSteps.value[failedIdx.value];
  if (!step) return;
  emit('retryStep', step.id);
  if (isControlled.value) return;
  step.error = undefined;
  startLocalRunner(failedIdx.value);
};

const handleSkipFailed = () => {
  const step = activeSteps.value[failedIdx.value];
  if (!step) return;
  emit('skipStep', step.id);
  if (isControlled.value) return;
  step.status = 'skipped';
  step.error = undefined;
  startLocalRunner(failedIdx.value + 1);
};
</script>

<template>
  <div class="surface-frame relative flex flex-col overflow-hidden">
    <!-- Header -->
    <div class="px-5 pt-4.5 pb-2.5">
      <div class="flex items-center justify-between gap-2 text-[11.5px] text-[var(--fg-subtle)]">
        <span class="inline-flex items-center gap-1.5">
          <ListChecks class="h-3.5 w-3.5" />
          Plan · <span class="font-mono-num">{{ activeSteps.length }} {{ activeSteps.length === 1 ? 'step' : 'steps' }}</span>
        </span>
        <span
          class="font-mono-num text-[11px]"
          :class="activePhase === 'review' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg-muted)]'"
        >
          {{ activePhase === 'review' ? estimatedTime : `${completedCount}/${activeSteps.length}` }}
        </span>
      </div>

      <h3 class="mt-1 text-[14.5px] font-medium tracking-[-0.015em] text-[var(--fg)]">
        {{ title }}
      </h3>

      <!-- Shadow-safe Progress Bar with scaleX + Traveling Shine -->
      <div class="ui-fold" :class="showProgressBar ? 'mt-2.5' : 'mt-0'" :data-open="showProgressBar ? 'true' : 'false'">
        <div class="ui-fold-inner" :aria-hidden="!showProgressBar">
          <div class="relative h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <span
              class="absolute inset-0 origin-left overflow-hidden rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              :class="
                activePhase === 'stopped'
                  ? 'bg-rose-500/85'
                  : activePhase === 'done'
                    ? 'bg-emerald-500/90'
                    : 'bg-[var(--chart-blue)]'
              "
              :style="{ transform: `scaleX(${Math.max(0.05, progressRatio)})` }"
            >
              <span :key="completedCount" class="ui-bar-shine absolute inset-0" />
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Steps List -->
    <div class="flex-1 px-4 py-1">
      <TransitionGroup name="ui-swap" tag="ol" class="space-y-0.5">
        <li
          v-for="(step, index) in activeSteps"
          :key="step.id"
          class="group flex items-start gap-2.5 rounded-[7px] px-2 py-2 transition-colors duration-150"
          :class="
            step.status === 'running'
              ? 'bg-sky-500/[0.055] dark:bg-sky-400/[0.08]'
              : step.status === 'failed'
                ? 'bg-rose-500/[0.055] dark:bg-rose-400/[0.08]'
                : 'hover:bg-[var(--surface-subtle)]'
          "
        >
          <!-- Step Marker -->
          <div class="mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center">
            <span
              v-if="step.status === 'done'"
              data-checked="true"
              class="ui-check-circle relative inline-grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[var(--chart-blue)]"
            >
              <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
              </svg>
            </span>

            <svg
              v-else-if="step.status === 'running'"
              width="14"
              height="14"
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

            <AlertCircle v-else-if="step.status === 'failed'" class="h-3.5 w-3.5 text-rose-500" />

            <span v-else class="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              {{ index + 1 }}
            </span>
          </div>

          <!-- Step Content -->
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <input
                v-if="activePhase === 'review'"
                type="text"
                :value="step.title"
                :aria-label="`Step ${index + 1}`"
                class="w-full bg-transparent text-[13px] text-[var(--fg)] outline-none focus:text-sky-700 dark:focus:text-sky-300"
                @input="handleEditStep(step.id, ($event.target as HTMLInputElement).value)"
              />
              <span
                v-else
                :data-done="step.status === 'done' || step.status === 'skipped' ? 'true' : 'false'"
                class="ui-strike-line text-[13px] leading-snug"
                :class="
                  step.status === 'done'
                    ? 'text-[var(--fg-muted)]'
                    : step.status === 'running'
                      ? 'font-medium text-[var(--fg)]'
                      : step.status === 'failed'
                        ? 'font-medium text-rose-700 dark:text-rose-300'
                        : 'text-[var(--fg-subtle)]'
                "
              >
                {{ step.title }}
              </span>

              <div class="flex shrink-0 items-center gap-1.5">
                <span
                  v-if="activePhase === 'review' && step.tools?.length"
                  class="hidden items-center gap-1 sm:inline-flex"
                >
                  <span
                    v-for="tool in step.tools"
                    :key="tool"
                    class="font-mono-code rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[9.5px] text-[var(--fg-subtle)]"
                  >
                    {{ tool }}
                  </span>
                </span>

                <button
                  v-if="activePhase === 'review' && activeSteps.length > 1"
                  type="button"
                  aria-label="Remove step"
                  class="cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 focus-visible:opacity-100"
                  @click="handleRemoveStep(step.id)"
                >
                  <Trash2 class="h-3 w-3" />
                </button>

                <span
                  v-if="(step.status === 'done' || step.status === 'running') && step.durationSec !== undefined"
                  class="font-mono-num text-[11px] text-[var(--fg-subtle)]"
                >
                  {{ step.durationSec.toFixed(1) }}s
                </span>
                <span v-if="step.status === 'skipped'" class="text-[10.5px] text-[var(--fg-subtle)]">
                  Skipped
                </span>
              </div>
            </div>

            <div class="ui-fold" :data-open="Boolean(step.status === 'failed' && step.error) ? 'true' : 'false'">
              <div class="ui-fold-inner" :aria-hidden="!(step.status === 'failed' && step.error)">
                <p class="mt-1 text-[11.5px] text-rose-600 dark:text-rose-400">
                  {{ step.error }}
                </p>
              </div>
            </div>
          </div>
        </li>
      </TransitionGroup>

      <!-- Inline Add Step Form -->
      <div class="ui-fold" :data-open="activePhase === 'review' ? 'true' : 'false'">
        <div class="ui-fold-inner" :aria-hidden="activePhase !== 'review'">
          <div class="mt-1.5 pl-1.5">
            <form v-if="adding" class="flex items-center gap-1.5" @submit.prevent="handleAddSubmit">
              <input
                ref="newStepInputRef"
                v-model="newStepText"
                type="text"
                placeholder="Add a step..."
                class="flex-1 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[12.5px] text-[var(--fg)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-sky-500/30"
              />
              <button
                type="submit"
                class="h-6 cursor-pointer rounded-[6px] bg-zinc-900 px-2 text-[11px] font-medium text-white transition active:scale-[0.975] hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
              >
                Add
              </button>
              <button
                type="button"
                class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                @click="adding = false; newStepText = ''"
              >
                Cancel
              </button>
            </form>
            <button
              v-else
              type="button"
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
              @click="openAddStep"
            >
              <Plus class="h-3 w-3" />
              Add step
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="mt-2 flex items-center justify-between gap-2 border-t border-[var(--hairline)] px-5 py-3">
      <template v-if="activePhase === 'review'">
        <span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">
          Ready · {{ estimatedTime }}
        </span>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="h-7 cursor-pointer rounded-[7px] px-2.5 text-[11.5px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.975]"
            @click="handleCancel"
          >
            Cancel
          </button>
          <button
            type="button"
            class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-zinc-900 px-2.5 text-[11.5px] font-medium text-white shadow-[0_1px_1px_rgba(0,0,0,0.12)] transition hover:bg-zinc-800 active:scale-[0.975] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            @click="handleRun"
          >
            Run plan
            <Play class="h-2.5 w-2.5 translate-x-[0.5px] fill-current" />
          </button>
        </div>
      </template>

      <template v-else-if="activePhase === 'running'">
        <span class="inline-flex items-center gap-2 text-[12px]">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" class="ui-ray-spinner text-sky-500">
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
          <span class="ui-shimmer-text font-medium">
            Running · {{ activeStepNumber }} of {{ activeSteps.length }}
          </span>
        </span>
        <span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
          {{ Math.max(1, Math.round(activeElapsed)) }}s
        </span>
      </template>

      <template v-else-if="activePhase === 'stopped' && failedIdx >= 0">
        <span class="inline-flex items-center gap-1.5 text-[12px] font-medium text-rose-600 dark:text-rose-400">
          <AlertCircle class="h-3.5 w-3.5" />
          Stopped · step {{ failedIdx + 1 }} failed
        </span>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
            @click="handleSkipFailed"
          >
            <FastForward class="h-3 w-3" />
            Skip
          </button>
          <button
            type="button"
            class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-zinc-900 px-2 text-[11px] font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
            @click="handleRetryFailed"
          >
            <RotateCcw class="h-3 w-3" />
            Retry step
          </button>
        </div>
      </template>

      <template v-else-if="activePhase === 'done'">
        <span class="font-mono-num inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
          <span data-checked="true" class="ui-check-circle relative inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-emerald-600 dark:bg-emerald-500">
            <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
            </svg>
          </span>
          Done in {{ Math.max(1, Math.round(activeElapsed)) }}s
        </span>
        <button
          type="button"
          class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition hover:bg-[var(--surface-hover)] active:scale-[0.975]"
          @click="handleRunAgain"
        >
          <RotateCcw class="h-3 w-3" />
          Run again
        </button>
      </template>

      <template v-else>
        <span class="text-[12px] text-[var(--fg-subtle)]">Plan cancelled</span>
        <button
          type="button"
          class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition hover:bg-[var(--surface-hover)] active:scale-[0.975]"
          @click="handleRunAgain"
        >
          Restore
        </button>
      </template>
    </div>
  </div>
</template>
