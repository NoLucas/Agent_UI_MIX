<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { Check, Copy, Terminal } from 'lucide-vue-next';

type RunnerKey = 'npx' | 'pnpm' | 'bun';

interface RunnerSpec {
  key: RunnerKey;
  label: string;
  baseCmd: string;
  hint: string;
}

const RUNNERS: RunnerSpec[] = [
  { key: 'npx', label: 'npx', baseCmd: 'npx @acme/agent-kit init', hint: 'Node 20+ · Zero global install' },
  { key: 'pnpm', label: 'pnpm', baseCmd: 'pnpm dlx @acme/agent-kit init', hint: 'Content-addressable store cache' },
  { key: 'bun', label: 'bun', baseCmd: 'bunx @acme/agent-kit init', hint: 'Fastest local cold start' },
];

const runner = ref<RunnerKey>('npx');
const skipPrompts = ref(false);
const copied = ref(false);

let copyTimer: number | null = null;
onUnmounted(() => {
  if (copyTimer !== null) window.clearTimeout(copyTimer);
});

const activeIndex = computed(() => Math.max(0, RUNNERS.findIndex((r) => r.key === runner.value)));
const activeRunner = computed(() => RUNNERS[activeIndex.value] ?? RUNNERS[0]);
const command = computed(() =>
  skipPrompts.value ? `${activeRunner.value.baseCmd} --yes` : activeRunner.value.baseCmd
);

const copyCommand = () => {
  try {
    navigator.clipboard?.writeText(command.value)?.catch(() => {});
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
  <div class="surface-frame p-5">
    <!-- Top Header & Segmented Runner Tabs -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <Terminal class="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
          Install CLI
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Package runner"
        class="surface-inset relative inline-grid grid-cols-3 p-0.5"
      >
        <span
          aria-hidden="true"
          class="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(33.333%-1.33px)] rounded-[5px] bg-[var(--surface)] shadow-[var(--shadow-card)] transition-transform duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :style="{ transform: `translateX(${activeIndex * 100}%)` }"
        />
        <button
          v-for="item in RUNNERS"
          :key="item.key"
          type="button"
          role="tab"
          :aria-selected="item.key === runner"
          class="font-mono-code relative z-10 cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
          :class="item.key === runner ? 'text-[var(--fg-strong)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'"
          @click="runner = item.key"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <!-- Command Pill with Copy-Morph Button -->
    <div class="surface-inset mt-3.5 flex items-center justify-between gap-2 border-[0.5px] border-[var(--hairline)] px-3.5 py-2.5">
      <div class="flex min-w-0 items-center gap-2 overflow-hidden">
        <span aria-hidden="true" class="font-mono-code select-none text-[12px] text-[var(--fg-subtle)]">
          $
        </span>
        <code class="font-mono-code min-w-0 overflow-hidden text-[12px] text-[var(--fg-strong)]">
          <Transition name="ui-blur-roll" mode="out-in">
            <span :key="command" class="inline-block truncate">
              {{ command }}
            </span>
          </Transition>
        </code>
      </div>

      <button
        type="button"
        :aria-label="copied ? 'Copied' : 'Copy'"
        class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-[11.5px] font-medium text-[var(--fg)] transition hover:bg-[var(--surface-hover)] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
        @click="copyCommand"
      >
        <span class="relative grid h-3.5 w-3.5 place-items-center">
          <Copy class="ui-copy-icon absolute h-3 w-3" :data-hidden="copied ? 'true' : 'false'" />
          <Check class="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400" :data-hidden="copied ? 'false' : 'true'" />
        </span>
        <span>{{ copied ? 'Copied' : 'Copy' }}</span>
      </button>
    </div>

    <!-- Runner Hint & Non-Interactive --yes Switch -->
    <div class="surface-hairline-row mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-3">
      <span class="inline-flex overflow-hidden text-[11.5px] text-[var(--fg-muted)]">
        <Transition name="ui-blur-roll" mode="out-in">
          <span :key="activeRunner.hint" class="inline-block">
            {{ activeRunner.hint }}
          </span>
        </Transition>
      </span>

      <button
        type="button"
        role="switch"
        :aria-checked="skipPrompts"
        class="font-mono-code cursor-pointer rounded-[6px] border-[0.5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
        :class="
          skipPrompts
            ? 'border-[var(--hairline-strong)] bg-[var(--surface)] text-[var(--fg-strong)] shadow-[var(--shadow-hairline)]'
            : 'border-[var(--hairline)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
        "
        @click="skipPrompts = !skipPrompts"
      >
        --yes
      </button>
    </div>
  </div>
</template>
