<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { Bell, Check, ChevronDown, Orbit } from 'lucide-vue-next';
import { useAutoPlayState } from '../foundation/useAutoPlayState';

type IslandMode = 'idle' | 'running' | 'approval' | 'done';

const MODES: { id: IslandMode; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'running', label: 'Running' },
  { id: 'approval', label: 'Approval' },
  { id: 'done', label: 'Complete' },
];

const MODE_LABELS: Record<IslandMode, string> = {
  idle: 'All agents idle',
  running: '3 agents running',
  approval: 'Writer needs approval',
  done: 'Pricing launch ready',
};

const ISLAND_SEQUENCE: { mode: IslandMode; expanded: boolean; holdMs: number }[] = [
  { mode: 'running', expanded: false, holdMs: 2400 },
  { mode: 'running', expanded: true, holdMs: 2800 },
  { mode: 'approval', expanded: true, holdMs: 3000 },
  { mode: 'done', expanded: true, holdMs: 2600 },
  { mode: 'done', expanded: false, holdMs: 3200 },
  { mode: 'idle', expanded: false, holdMs: 2200 },
];

const DARK_ISLAND_VARS = {
  '--shimmer-text-base': 'rgba(255, 255, 255, 0.54)',
  '--shimmer-text-peak': 'rgba(255, 255, 255, 0.96)',
  '--fg-muted': 'rgba(255, 255, 255, 0.62)',
};

const wrapRef = ref<HTMLElement | null>(null);
const { active, yieldToUser } = useAutoPlayState(wrapRef);

const seqIdx = ref(0);
const mode = ref<IslandMode>('running');
const expanded = ref(false);

let beatTimer: number | null = null;
const clearBeatTimer = () => {
  if (beatTimer !== null) {
    window.clearTimeout(beatTimer);
    beatTimer = null;
  }
};

watch(
  [active, seqIdx],
  () => {
    clearBeatTimer();
    if (!active.value) return;

    const currentBeat = ISLAND_SEQUENCE[seqIdx.value];
    beatTimer = window.setTimeout(() => {
      const nextIdx = (seqIdx.value + 1) % ISLAND_SEQUENCE.length;
      const nextBeat = ISLAND_SEQUENCE[nextIdx];
      seqIdx.value = nextIdx;
      mode.value = nextBeat.mode;
      expanded.value = nextBeat.expanded;
    }, currentBeat.holdMs);
  },
  { immediate: true }
);

onUnmounted(clearBeatTimer);

const canExpand = computed(() => mode.value !== 'idle');
const showTray = computed(() => expanded.value && canExpand.value);

const selectMode = (nextMode: IslandMode) => {
  yieldToUser();
  mode.value = nextMode;
  if (nextMode === 'idle') expanded.value = false;
};

const toggleExpand = () => {
  if (!canExpand.value) return;
  yieldToUser();
  expanded.value = !expanded.value;
};

const approveFromTray = () => {
  yieldToUser();
  mode.value = 'done';
  expanded.value = false;
};

const dismissTray = () => {
  yieldToUser();
  expanded.value = false;
};
</script>

<template>
  <div
    ref="wrapRef"
    data-self-autoplay="true"
    class="surface-frame flex flex-col p-5"
    @pointerdown="yieldToUser"
  >
    <!-- Header & Mode Selector -->
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <Orbit class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
          Dynamic Status Island
        </span>
      </div>

      <div class="surface-inset inline-flex items-center gap-0.5 rounded-[8px] p-[3px] text-[11px]">
        <button
          v-for="m in MODES"
          :key="m.id"
          type="button"
          class="relative cursor-pointer rounded-[5px] px-2 py-0.5 font-medium transition-[color,background-color,box-shadow] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
          :class="
            mode === m.id
              ? 'bg-[var(--surface)] text-[var(--fg-strong)] shadow-[var(--shadow-hairline)]'
              : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
          "
          @click="selectMode(m.id)"
        >
          {{ m.label }}
        </button>
      </div>
    </div>

    <!-- Concentric Stage with Centered Morphing Island -->
    <div class="surface-inset flex min-h-[172px] flex-col items-center justify-center rounded-[8px] p-5">
      <div
        class="overflow-hidden bg-zinc-950 text-zinc-100 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.34)] transition-[min-width,border-radius] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-zinc-900 dark:ring-1 dark:ring-white/10"
        :style="{
          ...DARK_ISLAND_VARS,
          minWidth: showTray ? '304px' : '176px',
          borderRadius: showTray ? '14px' : '20px',
        }"
      >
        <!-- Top Pill Row -->
        <button
          type="button"
          :aria-expanded="showTray"
          class="flex w-full items-center justify-between gap-2.5 px-3.5 py-2 text-[12px] font-medium whitespace-nowrap outline-none"
          :class="canExpand ? 'cursor-pointer' : 'cursor-default'"
          @click="toggleExpand"
        >
          <span class="inline-flex items-center gap-2">
            <span class="inline-flex h-4 w-4 shrink-0 items-center justify-center">
              <Transition name="ui-pop" mode="out-in">
                <span v-if="mode === 'idle'" key="idle" class="h-2 w-2 rounded-full bg-zinc-500" />
                <svg
                  v-else-if="mode === 'running'"
                  key="running"
                  width="13"
                  height="13"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  class="ui-ray-spinner text-sky-400"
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
                <Bell v-else-if="mode === 'approval'" key="approval" class="h-3.5 w-3.5 text-amber-400" />
                <span
                  v-else
                  key="done"
                  data-checked="true"
                  class="ui-check-circle relative inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-emerald-500"
                >
                  <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                  </svg>
                </span>
              </Transition>
            </span>

            <span class="relative inline-flex overflow-hidden py-[1px] -my-[1px]">
              <Transition name="ui-blur-roll" mode="out-in">
                <span
                  :key="MODE_LABELS[mode]"
                  class="inline-block text-[12px] font-medium"
                  :class="
                    mode === 'running'
                      ? 'ui-shimmer-text text-zinc-50'
                      : mode === 'approval'
                        ? 'text-amber-200'
                        : mode === 'idle'
                          ? 'text-zinc-400'
                          : 'text-zinc-50'
                  "
                >
                  {{ MODE_LABELS[mode] }}
                </span>
              </Transition>
            </span>
          </span>

          <span class="inline-flex items-center gap-2">
            <Transition name="ui-pop">
              <span
                v-if="mode === 'running'"
                class="font-mono-num rounded-[5px] bg-white/8 px-1.5 py-[1px] text-[10.5px] text-zinc-300"
              >
                $1.51
              </span>
            </Transition>
            <ChevronDown
              v-if="canExpand"
              class="h-3.5 w-3.5 text-zinc-400 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              :class="showTray ? 'rotate-180' : 'rotate-0'"
            />
          </span>
        </button>

        <!-- Shadow-safe Calm Fold Tray -->
        <div class="ui-fold ui-fold-calm" :data-open="showTray ? 'true' : 'false'">
          <div class="ui-fold-inner" :aria-hidden="!showTray">
            <div class="w-0 min-w-full border-t border-white/10 p-3.5 text-[11.5px] text-zinc-300">
              <Transition name="ui-swap" mode="out-in">
                <div v-if="mode === 'running'" key="tray-running" class="space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="text-zinc-100">Researcher</span>
                    <span class="rounded-[5px] bg-emerald-500/15 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-400">
                      Done
                    </span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-zinc-100">Coder</span>
                    <span class="ui-shimmer-text font-mono-num text-[11px]">Running · 38s</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-zinc-100">Tester</span>
                    <span class="ui-shimmer-text font-mono-num text-[11px]">Running · 12s</span>
                  </div>
                </div>

                <div v-else-if="mode === 'approval'" key="tray-approval">
                  <p class="leading-relaxed text-zinc-200">
                    Highlight 20% annual savings in the Pro tier hero headline?
                  </p>
                  <div class="mt-2.5 flex justify-end gap-1.5">
                    <button
                      type="button"
                      class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-zinc-400 transition hover:bg-white/10 hover:text-white"
                      @click="dismissTray"
                    >
                      Later
                    </button>
                    <button
                      type="button"
                      class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white px-2 text-[11px] font-medium text-zinc-950 transition hover:bg-zinc-200 active:scale-[0.975]"
                      @click="approveFromTray"
                    >
                      <Check class="h-3 w-3" />
                      Approve
                    </button>
                  </div>
                </div>

                <div v-else-if="mode === 'done'" key="tray-done" class="flex items-center justify-between gap-2 text-zinc-300">
                  <span>8 agents settled · 42/42 specs passed</span>
                  <span class="font-mono-num rounded-[5px] bg-white/8 px-1.5 py-[1px] text-[10.5px] text-zinc-400">
                    $2.15
                  </span>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </div>

      <p class="mt-3 text-[11px] text-[var(--fg-subtle)]">
        {{
          mode === 'idle'
            ? 'Standing by — select a live state above'
            : 'Click the pill to expand or switch states above'
        }}
      </p>
    </div>
  </div>
</template>
