<script setup lang="ts">
import { Fragment, computed, defineComponent, h, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string }>();
const className = computed(() => props.class ?? props.className ?? '');
declare namespace React { type ReactNode = any; type ReactElement = any; type CSSProperties = Record<string, any>; type FC<P = any> = (props: P) => any; type ComponentType<P = any> = any; type PointerEvent<T = any> = any; type MouseEvent<T = any> = any; type KeyboardEvent<T = any> = any; type ChangeEvent<T = any> = any; type FormEvent<T = any> = any; type FocusEvent<T = any> = any; type DragEvent<T = any> = any; type WheelEvent<T = any> = any; type TouchEvent<T = any> = any; type SyntheticEvent<T = any> = any; type RefObject<T = any> = { current: T | null }; type MutableRefObject<T = any> = { current: T }; type HTMLAttributes<T = any> = Record<string, any>; type ButtonHTMLAttributes<T = any> = Record<string, any>; type SVGProps<T = any> = Record<string, any>; }
function cn(...inputs: any[]): string {
  const out: string[] = [];
  const push = (v: any) => {
    if (!v) return;
    if (typeof v === 'string' || typeof v === 'number') out.push(String(v));
    else if (Array.isArray(v)) v.forEach(push);
    else if (typeof v === 'object') Object.entries(v).forEach(([k, ok]) => { if (ok) out.push(k); });
  };
  inputs.forEach(push);
  return out.join(' ');
}
const EASE_OUT_FAST: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_AFFECTUI = EASE_OUT_FAST;
const EASE_AFFECTUI_TEXT = EASE_OUT_FAST;
const EASE_AFFECTUI_SWEEP: [number, number, number, number] = [0.19, 1, 0.22, 1];
const EASE_CHART: [number, number, number, number] = [0.32, 0.72, 0.24, 1];
const EASE_CHART_GLIDE = EASE_CHART;
const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.4, 0, 0.2, 1];
const EXIT_RATIO = 0.72;
const DECELERATION_NORMAL = 0.998;
const DECELERATION_FAST = 0.992;
function perceptualSpring(duration = 0.32, bounce = 0) { return { type: 'spring' as const, duration, bounce }; }
const SPRING_CRISP = perceptualSpring(0.28, 0.04);
const SPRING_SNAPPY = SPRING_CRISP;
const SPRING_MICRO_POP = perceptualSpring(0.22, 0.12);
const SPRING_SHEET = perceptualSpring(0.36, 0);
const SPRING_ZERO_BOUNCE = SPRING_SHEET;
const SPRING_SOFT = perceptualSpring(0.42, 0.04);
const SPRING_GENTLE = perceptualSpring(0.56, 0);
const TRANSITION_ENTER = { duration: 0.22, ease: EASE_OUT_FAST };
const TRANSITION_EXIT = { duration: 0.14, ease: EASE_OUT_FAST };
function clamp01(v: number) { return Math.max(0, Math.min(1, v)); }
function interpolateRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number) { const t = clamp01((v - inMin) / ((inMax - inMin) || 1)); return outMin + t * (outMax - outMin); }
function perceptualScale(t: number) { return 0.96 + 0.04 * clamp01(t); }
function prefersReducedMotion() { return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; }
function opticalDuration(px: number) { return Math.min(0.42, Math.max(0.16, 0.14 + Math.sqrt(Math.abs(px)) * 0.012)); }
function projectVelocity(v: number, decel = 0.995) { return (v / 1000) * decel / (1 - decel); }
function rubberBandClamp(v: number, min: number, max: number, dim = 180, coeff = 0.55) {
  if (v >= min && v <= max) return v;
  const over = v < min ? min - v : v - max;
  const safeDim = Math.max(1e-3, dim);
  const damped = (1 - 1 / ((over * coeff) / safeDim + 1)) * safeDim;
  return v < min ? min - damped : max + damped;
}
function laggedStagger(i: number, total: number, opts?: any) {
  const dur = opts?.itemDuration ?? 0.28;
  const step = total <= 1 ? 0 : Math.min(dur * (opts?.lagRatio ?? 0.14), (opts?.maxTotalDelay ?? 0.36) / Math.max(1, total - 1));
  return { delayMs: Math.round(i * step * 1000), durationMs: Math.round(dur * 1000), delay: i * step, duration: dur };
}
function staggerFrom(i: number, origin = 0, step = 0.035) { return Math.abs(i - origin) * step; }
const __UNITLESS = new Set(['opacity','zIndex','fontWeight','lineHeight','flex','flexGrow','flexShrink','order','scale','scaleX','scaleY','pathLength','fillOpacity','strokeOpacity','stopOpacity','columnCount','gridRow','gridColumn']);
function __agStyle(base?: Record<string, any> | null, anim?: Record<string, any> | null): string {
  const merged: Record<string, any> = { ...(base || {}) };
  const tf: string[] = [];
  if (merged.transform) tf.push(String(merged.transform));
  if (anim && typeof anim === 'object') {
    for (const [k, raw] of Object.entries(anim)) {
      const v = Array.isArray(raw) ? raw[raw.length - 1] : raw;
      if (v === undefined || v === null) continue;
      if (k === 'x') tf.push(`translateX(${typeof v === 'number' ? v + 'px' : v})`);
      else if (k === 'y') tf.push(`translateY(${typeof v === 'number' ? v + 'px' : v})`);
      else if (k === 'scale') tf.push(`scale(${v})`);
      else if (k === 'scaleX') tf.push(`scaleX(${v})`);
      else if (k === 'scaleY') tf.push(`scaleY(${v})`);
      else if (k === 'rotate' || k === 'rotateZ') tf.push(`rotate(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'rotateX') tf.push(`rotateX(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'rotateY') tf.push(`rotateY(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'pathLength') { merged.strokeDasharray = '1 1'; merged.strokeDashoffset = String(1 - Number(v)); }
      else merged[k] = v;
    }
    if (!merged.transition) merged.transition = 'all 260ms cubic-bezier(0.22, 1, 0.36, 1)';
  }
  if (tf.length > 0) merged.transform = tf.join(' ');
  const parts: string[] = [];
  for (const [k, raw] of Object.entries(merged)) {
    if (raw === undefined || raw === null || raw === false) continue;
    if (k === 'cssText') { parts.push(String(raw)); continue; }
    const val = Array.isArray(raw) ? raw[raw.length - 1] : raw;
    const cssKey = k.startsWith('--') ? k : k.replace(/^Webkit/, '-webkit-').replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
    const cssVal = typeof val === 'number' && !__UNITLESS.has(k) && !k.startsWith('--') ? `${val}px` : String(val);
    parts.push(`${cssKey}:${cssVal}`);
  }
  return parts.join(';');
}
function formatDuration(sec?: number): string {
  if (sec === undefined || sec === null) return '0s';
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem.toString().padStart(2, '0')}s`;
}
function defaultFormatCost(usd?: number): string { return usd === undefined ? '$0.00' : `$${usd.toFixed(2)}`; }
function __statusPillMeta(status?: string) {
  const s = status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const label = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return { cls: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium leading-4 whitespace-nowrap select-none', cls), label };
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Database": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileCode2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileJson2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileText": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Trash2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Upload": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
function __renderLucide(name: string, cls?: any, size?: number, style?: any) {
  const nodes = __LUCIDE_ICONS[name] || [];
  return h('svg', { viewBox: '0 0 24 24', width: size ?? 16, height: size ?? 16, fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: cls, style, 'aria-hidden': 'true' }, nodes.map(([t, a]) => h(t, a)));
}
const Button = defineComponent({ props: ['variant', 'size', 'type', 'disabled', 'title'], emits: ['click', 'pointerdown'], setup(p, { slots, attrs, emit }) {
  return () => {
    const v = p.variant ?? 'secondary', sz = p.size ?? 'sm';
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return h('button', { ...attrs, type: p.type ?? 'button', disabled: p.disabled, title: p.title, onClick: (e: any) => emit('click', e), onPointerdown: (e: any) => emit('pointerdown', e), class: cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, attrs.class) }, slots.default?.());
  };
}});
const AnimatedCount = defineComponent({ props: ['value', 'suffix', 'prefix'], setup(p, { attrs }) { return () => h('span', { class: cn('font-mono-num', attrs.class) }, `${p.prefix ?? ''}${typeof p.value === 'number' ? p.value.toLocaleString('en-US') : (p.value ?? '')}${p.suffix ?? ''}`); } });
const AnimatedCost = defineComponent({ props: ['value', 'decimals'], setup(p, { attrs }) { return () => h('span', { class: cn('font-mono-num', attrs.class) }, `$${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}`); } });
const BlurSwapLabel = defineComponent({ props: ['text', 'shimmer'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-block transition-opacity duration-150', attrs.class) }, p.text ?? ''); } });
const FoldPanel = defineComponent({ props: ['open', 'calm', 'innerClassName'], setup(p, { slots, attrs }) { return () => h('div', { class: cn('ag-fold-grid', attrs.class), 'data-open': p.open ? 'true' : 'false' }, [h('div', { class: cn('ag-fold-inner', p.innerClassName) }, slots.default?.())]); } });
const CopyMorphButton = defineComponent({ props: ['text', 'label', 'copiedLabel', 'size', 'onCopied'], setup(p, { attrs }) {
  const copied = ref(false);
  return () => h('button', { type: 'button', class: cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', attrs.class), onClick: (e: any) => { e.stopPropagation(); navigator?.clipboard?.writeText?.(p.text ?? ''); p.onCopied?.(); copied.value = true; setTimeout(() => { copied.value = false; }, 1500); } }, copied.value ? (p.copiedLabel ?? 'Copied') : (p.label ?? 'Copy'));
}});
const SpringSwitch = defineComponent({ props: ['checked', 'onCheckedChange'], setup(p, { attrs }) {
  return () => h('button', { type: 'button', role: 'switch', 'aria-checked': p.checked, onClick: () => p.onCheckedChange?.(!p.checked), class: cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', attrs.class) }, [h('span', { class: 'block h-4 w-4 rounded-full bg-white shadow' })]);
}});
const RaySpinner = defineComponent({ props: ['size'], setup(p, { attrs }) {
  return () => h('svg', { width: p.size ?? 14, height: p.size ?? 14, viewBox: '0 0 16 16', fill: 'none', class: cn('ui-ray-spinner shrink-0', attrs.class) }, [0,1,2,3,4,5,6,7].map((i) => h('line', { x1: '8', y1: '2.2', x2: '8', y2: '5.1', transform: `rotate(${i * 45} 8 8)`, style: `animation-delay:${(i - 8) * 100}ms` })));
}});
const SpinnerRing = defineComponent({ setup(_, { attrs }) { return () => h(RaySpinner, { size: 14, class: attrs.class }); } });
const AnimatedCheck = defineComponent({ setup(_, { attrs }) { return () => h('svg', { viewBox: '0 0 14 14', fill: 'none', class: attrs.class ?? 'h-2.5 w-2.5', 'aria-hidden': 'true' }, [h('path', { d: 'M2.8 7.3L5.6 10.2L11.4 3.8', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]); } });
const DrawCheckCircle = defineComponent({ props: ['checked', 'size'], setup(p, { attrs }) {
  return () => h('span', { style: `width:${p.size ?? 16}px;height:${p.size ?? 16}px`, class: cn('inline-flex items-center justify-center rounded-full text-[10px]', p.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', attrs.class) }, p.checked !== false ? '✓' : '');
}});
const ShimmerText = defineComponent({ props: ['text', 'active'], setup(p, { slots, attrs }) { return () => h('span', { class: cn(p.active !== false && 'animate-pulse', attrs.class) }, p.text ?? slots.default?.()); } });
const Kbd = defineComponent({ setup(_, { slots, attrs }) { return () => h('kbd', { class: cn('font-mono-code inline-flex h-[18px] px-1.5 text-[10px]', attrs.class) }, slots.default?.()); } });
const Tooltip = defineComponent({ props: ['content', 'side'], setup(p, { slots }) { return () => h('span', { title: typeof p.content === 'string' ? p.content : undefined }, slots.default?.()); } });
const Popover = defineComponent({ props: ['open', 'onOpenChange'], setup(_, { slots }) { return () => h('div', slots.default?.()); } });
const PopoverTrigger = defineComponent({ props: ['asChild'], setup(_, { slots }) { return () => h('div', slots.default?.()); } });
const PopoverContent = defineComponent({ props: ['align'], emits: ['click'], setup(_, { slots, attrs, emit }) { return () => h('div', { class: attrs.class, onClick: (e: any) => emit('click', e) }, slots.default?.()); } });
const FixedSkeleton = defineComponent({ setup(_, { attrs }) { return () => h('div', { style: attrs.style as any, class: cn('animate-pulse rounded bg-[var(--surface-muted)]', attrs.class) }); } });
const ToolBadgeCluster = defineComponent({ props: ['tools', 'size', 'withTooltips'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center gap-1', attrs.class) }, (p.tools || []).map((t: string) => h('span', { class: 'rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]' }, t))); } });
const AgentStatusPill = defineComponent({ props: ['status', 'label'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', attrs.class) }, p.label ?? p.status ?? ''); } });
const StatusPill = defineComponent({ props: ['status', 'interactive'], emits: ['click'], setup(p, { attrs, emit }) {
  return () => {
    const s = p.status ?? 'queued';
    const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
    const lbl = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
    return p.interactive ? h('button', { type: 'button', onClick: (e: any) => emit('click', e), class: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium cursor-pointer', cls, attrs.class) }, lbl) : h('span', { class: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium', cls, attrs.class) }, lbl);
  };
}});
const ToolChip = defineComponent({ props: ['tool', 'label'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', attrs.class) }, p.label ?? p.tool ?? ''); } });
const Database = defineComponent({ name: "Database", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Database", p.class, p.size, p.style); } });
const FileCode2 = defineComponent({ name: "FileCode2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("FileCode2", p.class, p.size, p.style); } });
const FileJson2 = defineComponent({ name: "FileJson2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("FileJson2", p.class, p.size, p.style); } });
const FileText = defineComponent({ name: "FileText", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("FileText", p.class, p.size, p.style); } });
const Plus = defineComponent({ name: "Plus", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Plus", p.class, p.size, p.style); } });
const Trash2 = defineComponent({ name: "Trash2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Trash2", p.class, p.size, p.style); } });
const Upload = defineComponent({ name: "Upload", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Upload", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
type UploadStatus = 'uploading' | 'indexed';
interface IngestedFile {
  id: string;
  name: string;
  sizeKb: number;
  estimatedTokens: number;
  progress: number;
  status: UploadStatus;
  kind: 'pdf' | 'sql' | 'json' | 'doc';
}
interface SamplePreset {
  name: string;
  sizeKb: number;
  estimatedTokens: number;
  kind: IngestedFile['kind'];
}
const SAMPLE_FILES: SamplePreset[] = [
  { name: 'spec.pdf', sizeKb: 428, estimatedTokens: 11_400, kind: 'pdf' },
  { name: 'schema.sql', sizeKb: 84, estimatedTokens: 4_850, kind: 'sql' },
  { name: 'traces.json', sizeKb: 612, estimatedTokens: 16_200, kind: 'json' },
];
const INITIAL_FILES: IngestedFile[] = [
  {
    id: 'seed-rubric',
    name: 'eval-rubric.md',
    sizeKb: 38,
    estimatedTokens: 2_640,
    progress: 100,
    status: 'indexed',
    kind: 'doc',
  },
];
function inferKind(filename: string): IngestedFile['kind'] {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (lower.endsWith('.sql')) return 'sql';
  if (lower.endsWith('.json')) return 'json';
  return 'doc';
}
function formatSize(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(kb))} KB`;
}
const dragDepthRef: { current: any } = { current: 0 };
const inputRef: { current: any } = { current: null };
const timersRef: { current: any } = { current: new Map() };
const files = ref<IngestedFile[]>(INITIAL_FILES) as Ref<IngestedFile[]>;
const setFiles = (__next: any) => { files.value = typeof __next === 'function' ? __next(files.value) : __next; };
const isDragging = ref(false) as Ref<any>;
const setIsDragging = (__next: any) => { isDragging.value = typeof __next === 'function' ? __next(isDragging.value) : __next; };
const enqueueFile = (
    name: string,
    sizeKb: number,
    estimatedTokens: number,
    kind: IngestedFile['kind']
  ) => {
    const id = `${name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextFile: IngestedFile = {
      id,
      name,
      sizeKb,
      estimatedTokens,
      progress: 4,
      status: 'uploading',
      kind,
    };

    setFiles((prev) => [nextFile, ...prev]);

    const stepTickMs = 90;
    const stepIncrement = Math.max(
      5,
      Math.min(14, Math.round(135 / Math.sqrt(Math.max(40, sizeKb))))
    );

    const timerId = window.setInterval(() => {
      setFiles((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const jitter = Math.random() * 4;
          const nextPct = Math.min(100, item.progress + stepIncrement + jitter);
          if (nextPct >= 100) {
            const activeTimer = timersRef.current.get(id);
            if (activeTimer !== undefined) {
              window.clearInterval(activeTimer);
              timersRef.current.delete(id);
            }
            return { ...item, progress: 100, status: 'indexed' };
          }
          return { ...item, progress: nextPct };
        })
      );
    }, stepTickMs);

    timersRef.current.set(id, timerId);
  };
const handleAddSample = (preset: SamplePreset) => {
    const existingCount = files.value.filter(
      (f) =>
        f.name === preset.name ||
        f.name.startsWith(`${preset.name.replace(/\.[^.]+$/, '')}-`)
    ).length;

    let finalName = preset.name;
    if (existingCount > 0) {
      const dotIdx = preset.name.lastIndexOf('.');
      const base = dotIdx > 0 ? preset.name.slice(0, dotIdx) : preset.name;
      const ext = dotIdx > 0 ? preset.name.slice(dotIdx) : '';
      finalName = `${base}-${existingCount + 1}${ext}`;
    }

    enqueueFile(finalName, preset.sizeKb, preset.estimatedTokens, preset.kind);
  };
const handleFileList = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    Array.from(fileList).forEach((raw) => {
      const kb = Math.max(4, Math.round(raw.size / 1024));
      const tokens = Math.max(320, Math.round(kb * 38));
      enqueueFile(raw.name, kb, tokens, inferKind(raw.name));
    });
  };
const handleRemoveFile = (id: string) => {
    const activeTimer = timersRef.current.get(id);
    if (activeTimer !== undefined) {
      window.clearInterval(activeTimer);
      timersRef.current.delete(id);
    }
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };
const handleClearAll = () => {
    timersRef.current.forEach((id) => window.clearInterval(id));
    timersRef.current.clear();
    setFiles([]);
  };
const indexedCount = computed(() => (files.value.filter((f) => f.status === 'indexed').length));
const uploadingCount = computed(() => (files.value.length - indexedCount.value));
const totalIndexedTokens = computed(() => (files.value.reduce(
    (sum, f) =>
      sum +
      (f.status === 'indexed'
        ? f.estimatedTokens
        : Math.round((f.estimatedTokens * f.progress) / 100)),
    0
  )));
watchEffect((onCleanup) => {
  void ([]); const __cleanup = (() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearInterval(id));
      timers.clear();
    };
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (files.value.length > 0); }
function __vf_2() { return (0); }
function __vh_3($event: any) { return (() => inputRef.current?.click())($event); }
function __vh_4($event: any) { return ((e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        })($event); }
function __vh_5($event: any) { return ((e) => {
          e.preventDefault();
          dragDepthRef.current += 1;
          setIsDragging(true);
        })($event); }
function __vh_6($event: any) { return ((e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        })($event); }
function __vh_7($event: any) { return ((e) => {
          e.preventDefault();
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
          if (dragDepthRef.current === 0) setIsDragging(false);
        })($event); }
function __vh_8($event: any) { return ((e) => {
          e.preventDefault();
          dragDepthRef.current = 0;
          setIsDragging(false);
          handleFileList(e.dataTransfer.files);
        })($event); }
function __vf_9() { return (cn(
          'group relative flex cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed px-4 py-5 text-center transition-[background-color,border-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
          isDragging.value
            ? 'border-sky-500/60 bg-sky-500/[0.05] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.16)]'
            : 'border-[var(--hairline-strong)] bg-[var(--surface-subtle)] hover:border-zinc-400/50 hover:bg-[var(--surface-hover)] dark:hover:border-zinc-500/50'
        )); }
function __vref_10(el: any) { const __r: any = (inputRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vh_11($event: any) { return ((e) => {
            handleFileList(e.target.files);
            e.target.value = '';
          })($event); }
function __vf_12() { return (cn(
            'mb-2 flex h-7 w-7 items-center justify-center rounded-[8px] shadow-[var(--shadow-hairline)] transition-colors duration-150',
            isDragging.value
              ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
              : 'bg-[var(--surface)] text-[var(--fg-muted)] group-hover:text-[var(--fg)]'
          )); }
function __vf_13() { return (__agStyle(null, { y: isDragging.value ? -2 : 0, scale: isDragging.value ? 1.04 : 1 })); }
function __vf_14() { return (isDragging.value ? 'Release to ingest into agent context' : 'Drop files here or click to browse'); }
function __vh_15($event: any, sample: any, __idx_15: any) { return (() => handleAddSample(sample))($event); }
function __vf_16() { return (files.value.length > 0); }
function __vlist_17() {
  return (files.value || []).map((file: any, __idx: number) => {
                  const isUploading = file.status === 'uploading';
                  return { __br: 0, file, isUploading, __idx };
                });
}
function __vf_18(__r_18: any, __idx_18: any) { return (__agStyle(null, { opacity: 1, y: 0 })); }
function __vsub_19(__r_18: any, __idx_18: any) {
  const __p: any = { "kind": __r_18.file.kind };
  const kind = __p["kind"];
  const cls = 'h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]';
  return { kind, cls };
}
function __vf_20(__sc_20: any) { return (__sc_20.kind === 'sql'); }
function __vf_21(__sc_20: any) { return (__sc_20.kind === 'json'); }
function __vf_22(__sc_20: any) { return (__sc_20.kind === 'pdf'); }
function __vf_23(__r_18: any, __idx_18: any) { return (formatSize(__r_18.file.sizeKb)); }
function __vf_24(__r_18: any, __idx_18: any) { return (11); }
function __vf_25(__r_18: any, __idx_18: any) { return (Math.round(__r_18.file.progress)); }
function __vf_26(__r_18: any, __idx_18: any) { return (__r_18.isUploading ? 'Cancel upload' : 'Remove file'); }
function __vh_27($event: any, __r_18: any, __idx_18: any) { return (() => handleRemoveFile(__r_18.file.id))($event); }
function __vf_28(__r_18: any, __idx_18: any) { return (__r_18.isUploading ? `Cancel ${__r_18.file.name}` : `Remove ${__r_18.file.name}`); }
function __vf_29(__r_18: any, __idx_18: any) { return (__agStyle(null, { width: `${__r_18.file.progress}%` })); }
function __vf_30() { return (uploadingCount.value > 0); }
function __vf_31() { return (uploadingCount.value > 0); }
function __vf_32() { return (uploadingCount.value === 1 ? 'file' : 'files'); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Upload class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Upload><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Context File Ingestion
          </span><span class="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]"><AnimatedCount :value="indexedCount"></AnimatedCount>indexed
          </span></div><div class="flex items-center gap-2.5"><div class="text-right"><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]"><AnimatedCount :value="totalIndexedTokens" suffix=" tok"></AnimatedCount></span></div><template v-if="__vf_1()"><Button size="xs" variant="ghost" @click="handleClearAll($event)" class="text-[var(--fg-subtle)]">Clear
            </Button></template></div></div><div role="button" :tabIndex="__vf_2()" aria-label="Drop files to index into context or press Enter to browse" @click="__vh_3($event)" @keydown="__vh_4($event)" @dragenter="__vh_5($event)" @dragover="__vh_6($event)" @dragleave="__vh_7($event)" @drop="__vh_8($event)" :class="__vf_9()"><input :ref="__vref_10" type="file" multiple class="hidden" @input="__vh_11($event)" /><div :class="__vf_12()" :style="__vf_13()"><Upload class="h-3.5 w-3.5"></Upload></div><p class="text-[12.5px] font-medium text-[var(--fg)]">{{ __vf_14() }}</p><p class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">PDF, SQL, JSON, or Markdown · chunked and tokenized locally
        </p></div><div class="mt-3 flex flex-wrap items-center gap-1.5"><span class="mr-0.5 text-[11px] text-[var(--fg-subtle)]">Add sample:</span><template v-for="(sample, __idx_15) in SAMPLE_FILES" :key="__idx_15"><Button size="xs" variant="secondary" @click="__vh_15($event, sample, __idx_15)" class="font-mono-code text-[11px]"><Plus class="h-2.5 w-2.5 text-[var(--fg-subtle)]"></Plus>{{ sample.name }}</Button></template></div><div class="mt-3.5 overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><template v-if="__vf_16()"><div class="divide-y divide-[var(--hairline)]"><template v-for="(__r_18, __idx_18) in __vlist_17()" :key="__idx_18"><div class="flex flex-col px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]" :style="__vf_18(__r_18, __idx_18)"><div class="flex items-center justify-between gap-2.5"><div class="flex min-w-0 items-center gap-2.5"><template v-for="__sc_20 in [__vsub_19(__r_18, __idx_18)]" :key="0"><template v-if="__vf_20(__sc_20)"><Database :class="__sc_20.cls"></Database></template><template v-else><template v-if="__vf_21(__sc_20)"><FileJson2 :class="__sc_20.cls"></FileJson2></template><template v-else><template v-if="__vf_22(__sc_20)"><FileText :class="__sc_20.cls"></FileText></template><template v-else><FileCode2 :class="__sc_20.cls"></FileCode2></template></template></template></template><div class="min-w-0"><div class="truncate text-[12.5px] font-medium text-[var(--fg)]">{{ __r_18.file.name }}</div><div class="font-mono-num flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span>{{ __vf_23(__r_18, __idx_18) }}</span><span>·</span><span>~<AnimatedCount :value="__r_18.file.estimatedTokens"></AnimatedCount>tokens
                              </span></div></div></div><div class="flex shrink-0 items-center gap-2"><template v-if="__r_18.isUploading"><span class="inline-flex items-center gap-1.5 rounded-[5px] bg-sky-500/[0.08] px-2 py-[2px] text-[11px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400"><RaySpinner :size="__vf_24(__r_18, __idx_18)"></RaySpinner><span class="font-mono-num">{{ __vf_25(__r_18, __idx_18) }}%</span></span></template><template v-else><span class="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.09] px-2 py-[2px] text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400"><AnimatedCheck class="h-2.5 w-2.5"></AnimatedCheck>Indexed
                            </span></template><Tooltip :content="__vf_26(__r_18, __idx_18)"><button type="button" @click="__vh_27($event, __r_18, __idx_18)" :aria-label="__vf_28(__r_18, __idx_18)" class="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"><template v-if="__r_18.isUploading"><X class="h-3 w-3"></X></template><template v-else><Trash2 class="h-3 w-3"></Trash2></template></button></Tooltip></div></div><FoldPanel :open="__r_18.isUploading"><div class="mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class="h-full rounded-full bg-sky-500/85" :style="__vf_29(__r_18, __idx_18)"></div></div></FoldPanel></div></template></div></template><template v-else><div class="px-3 py-4 text-center text-[11.5px] text-[var(--fg-subtle)]">No files attached yet. Drop a file or click a sample above.
            </div></template></div><FoldPanel :open="__vf_30()"><div class="mt-2.5 flex items-center justify-between text-[11px] text-[var(--fg-subtle)]"><ShimmerText :active="__vf_31()">Indexing {{ uploadingCount }}{{ __vf_32() }}into vector cache…
          </ShimmerText><span class="font-mono-num">~24ms / chunk</span></div></FoldPanel></div>
</template>

<style scoped>

:host, .ag-root {
  --canvas: #f8f9fb;
  --stage: #f3f4f7;
  --surface: #ffffff;
  --surface-elevated: #ffffff;
  --surface-subtle: rgba(15, 23, 42, 0.028);
  --surface-muted: rgba(15, 23, 42, 0.052);
  --surface-hover: rgba(15, 23, 42, 0.044);
  --chart-tile: rgba(15, 23, 42, 0.04);
  --fg: rgba(15, 23, 42, 0.89);
  --fg-strong: #0c1220;
  --fg-muted: rgba(15, 23, 42, 0.62);
  --fg-subtle: rgba(15, 23, 42, 0.49);
  --hairline: rgba(15, 23, 42, 0.076);
  --hairline-strong: rgba(15, 23, 42, 0.14);
  --accent-sky: #0190fe;
  --accent-emerald: #1e9e68;
  --accent-amber: #d97706;
  --accent-rose: #e5484d;
  --accent-violet: #6b5bc6;
  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  color: var(--fg);
  box-sizing: border-box;
}
*, *::before, *::after { box-sizing: border-box; }
button, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }
.surface-frame {
  background: var(--surface);
  border-radius: 14px;
  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);
}
.surface-inset {
  background: var(--surface-subtle);
  border-radius: 8px;
  box-shadow: inset 0 0 0 0.5px var(--hairline);
}
.font-mono-num {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1;
}
.font-mono-code {
  font-family: ui-monospace, "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.ag-fold-grid {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;
}
.ag-fold-grid[data-open="true"] {
  grid-template-rows: 1fr;
  opacity: 1;
}
.ag-fold-inner { overflow: hidden; min-height: 0; }
@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }
.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }


</style>
