import { createEffect, createMemo, createSignal, createUniqueId, onCleanup, type JSX } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import '../foundation/tokens.css';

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

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Database = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Database" class={p.class} size={p.size} style={p.style} />;
const FileCode2 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="FileCode2" class={p.class} size={p.size} style={p.style} />;
const FileJson2 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="FileJson2" class={p.class} size={p.size} style={p.style} />;
const FileText = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="FileText" class={p.class} size={p.size} style={p.style} />;
const Plus = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Plus" class={p.class} size={p.size} style={p.style} />;
const Trash2 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Trash2" class={p.class} size={p.size} style={p.style} />;
const Upload = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Upload" class={p.class} size={p.size} style={p.style} />;
const X = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="X" class={p.class} size={p.size} style={p.style} />;
function Button(p: any) {
  const v = p.variant ?? 'secondary';
  const sz = p.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return <button type={p.type ?? 'button'} disabled={p.disabled} aria-label={p['aria-label']} title={p.title} onClick={p.onClick} onPointerDown={p.onPointerDown} class={cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p.class)}>{p.children}</button>;
}
function AnimatedCount(p: { value: number; suffix?: string; prefix?: string; class?: string }) {
  return <span class={cn('font-mono-num', p.class)}>{p.prefix ?? ''}{typeof p.value === 'number' ? p.value.toLocaleString('en-US') : p.value}{p.suffix ?? ''}</span>;
}
function AnimatedCost(p: { value: number; decimals?: number; class?: string }) {
  return <span class={cn('font-mono-num', p.class)}>${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}</span>;
}
function BlurSwapLabel(p: { text: string; shimmer?: boolean; class?: string }) {
  return <span class={cn('inline-block transition-opacity duration-150', p.class)}>{p.text}</span>;
}
function FoldPanel(p: { open: boolean; calm?: boolean; class?: string; innerClassName?: string; children?: any }) {
  return <div class={cn('ag-fold-grid', p.class)} data-open={p.open ? 'true' : 'false'}><div class={cn('ag-fold-inner', p.innerClassName)}>{p.children}</div></div>;
}
function CopyMorphButton(p: { text: string; label?: string; copiedLabel?: string; size?: string; class?: string; onCopied?: () => void }) {
  const [copied, setCopied] = createSignal(false);
  return (
    <button type="button" class={cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', p.class)}
      onClick={(e) => { e.stopPropagation(); navigator?.clipboard?.writeText?.(p.text); p.onCopied?.(); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
      {copied() ? (p.copiedLabel ?? 'Copied') : (p.label ?? 'Copy')}
    </button>
  );
}
function SpringSwitch(p: { checked: boolean; onCheckedChange?: (v: boolean) => void; 'aria-label'?: string; class?: string }) {
  return (
    <button type="button" role="switch" aria-checked={p.checked} aria-label={p['aria-label']} onClick={() => p.onCheckedChange?.(!p.checked)}
      class={cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', p.class)}>
      <span class="block h-4 w-4 rounded-full bg-white shadow" />
    </button>
  );
}
function RaySpinner(p: { size?: number; class?: string }) {
  const s = p.size ?? 14;
  return <svg width={s} height={s} viewBox="0 0 16 16" fill="none" class={cn('ui-ray-spinner shrink-0', p.class)}>{[0,1,2,3,4,5,6,7].map((i) => <line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={`animation-delay:${(i - 8) * 100}ms`} />)}</svg>;
}
function SpinnerRing(p: { class?: string }) { return <RaySpinner size={14} class={p.class} />; }
function AnimatedCheck(p: { class?: string }) {
  return <svg viewBox="0 0 14 14" fill="none" class={p.class ?? 'h-2.5 w-2.5'} aria-hidden="true"><path d="M2.8 7.3L5.6 10.2L11.4 3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>;
}
function DrawCheckCircle(p: { checked?: boolean; size?: number; class?: string }) {
  const s = p.size ?? 16;
  return <span style={`width:${s}px;height:${s}px`} class={cn('inline-flex items-center justify-center rounded-full text-[10px]', p.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', p.class)}>{p.checked !== false ? '✓' : ''}</span>;
}
function ShimmerText(p: { children?: any; text?: string; active?: boolean; class?: string }) { return <span class={cn(p.active !== false && 'animate-pulse', p.class)}>{p.text ?? p.children}</span>; }
function Kbd(p: { children?: any; class?: string }) { return <kbd class={cn('font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]', p.class)}>{p.children}</kbd>; }
function Tooltip(p: { content?: any; side?: string; children?: any }) { return <span title={typeof p.content === 'string' ? p.content : undefined}>{p.children}</span>; }
function Popover(p: { open?: boolean; onOpenChange?: (v: boolean) => void; children?: any }) { return <div class="relative inline-block">{p.children}</div>; }
function PopoverTrigger(p: { asChild?: boolean; children?: any }) { return <>{p.children}</>; }
function PopoverContent(p: { align?: string; onClick?: any; children?: any; class?: string }) { return <div onClick={p.onClick} class={cn('rounded-[11px] bg-[var(--surface)] p-3 shadow-[var(--shadow-floating)]', p.class)}>{p.children}</div>; }
function FixedSkeleton(p: { class?: string; style?: any }) { return <div style={p.style} class={cn('animate-pulse rounded bg-[var(--surface-muted)]', p.class)} />; }
function ToolBadgeCluster(p: { tools?: string[]; size?: string; withTooltips?: boolean; class?: string }) { return <span class={cn('inline-flex items-center gap-1', p.class)}>{(p.tools || []).map((t) => <span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">{t}</span>)}</span>; }
function AgentStatusPill(p: { status?: string; label?: string; class?: string }) { return <span class={cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', p.class)}>{p.label ?? p.status}</span>; }
function StatusPill(p: { status?: string; interactive?: boolean; onClick?: any; class?: string }) {
  const s = p.status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const lbl = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return p.interactive ? <button type="button" onClick={p.onClick} class={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium cursor-pointer', cls, p.class)}>{lbl}</button> : <span class={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium', cls, p.class)}>{lbl}</span>;
}
function ToolChip(p: { tool?: string; label?: string; class?: string }) { return <span class={cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', p.class)}>{p.label ?? p.tool}</span>; }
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
function FileKindGlyph(__props: Record<string, any> = {}): JSX.Element {
  const kind = () => __props["kind"];
  const cls = createMemo(() => ('h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]'));
  return (((kind() === 'sql') ? (<Database class={cls()} />) : (((kind() === 'json') ? (<FileJson2 class={cls()} />) : (((kind() === 'pdf') ? (<FileText class={cls()} />) : (<FileCode2 class={cls()} />)))))));
}

export function FileDropUploadFlow(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const dragDepthRef: { current: any } = { current: 0 };
  const inputRef: { current: any } = { current: null };
  const timersRef: { current: any } = { current: new Map() };
  const [files, setFiles] = createSignal<IngestedFile[]>(INITIAL_FILES);
  const [isDragging, setIsDragging] = createSignal(false);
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
    const existingCount = files().filter(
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
  const indexedCount = createMemo(() => (files().filter((f) => f.status === 'indexed').length));
  const uploadingCount = createMemo(() => (files().length - indexedCount()));
  const totalIndexedTokens = createMemo(() => (files().reduce(
    (sum, f) =>
      sum +
      (f.status === 'indexed'
        ? f.estimatedTokens
        : Math.round((f.estimatedTokens * f.progress) / 100)),
    0
  )));
  createEffect(() => {
    void ([]); const __cleanup = (() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearInterval(id));
      timers.clear();
    };
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Upload class="h-3.5 w-3.5 text-[var(--fg-muted)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Context File Ingestion
          </span><span class="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]"><AnimatedCount value={indexedCount()} />indexed
          </span></div><div class="flex items-center gap-2.5"><div class="text-right"><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]"><AnimatedCount value={totalIndexedTokens()} suffix=" tok" /></span></div>{files().length > 0 && (
            <Button size="xs" variant="ghost" onClick={handleClearAll} class="text-[var(--fg-subtle)]">Clear
            </Button>
          )}</div></div><div role="button" tabIndex={0} aria-label="Drop files to index into context or press Enter to browse" onClick={() => inputRef.current?.click()} onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }} onDragEnter={(e) => {
          e.preventDefault();
          dragDepthRef.current += 1;
          setIsDragging(true);
        }} onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }} onDragLeave={(e) => {
          e.preventDefault();
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
          if (dragDepthRef.current === 0) setIsDragging(false);
        }} onDrop={(e) => {
          e.preventDefault();
          dragDepthRef.current = 0;
          setIsDragging(false);
          handleFileList(e.dataTransfer.files);
        }} class={cn(
          'group relative flex cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed px-4 py-5 text-center transition-[background-color,border-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
          isDragging()
            ? 'border-sky-500/60 bg-sky-500/[0.05] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.16)]'
            : 'border-[var(--hairline-strong)] bg-[var(--surface-subtle)] hover:border-zinc-400/50 hover:bg-[var(--surface-hover)] dark:hover:border-zinc-500/50'
        )}><input ref={(__el: any) => { const __r: any = (inputRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} type="file" multiple class="hidden" onInput={(e) => {
            handleFileList(e.target.files);
            e.target.value = '';
          }} /><div class={cn(
            'mb-2 flex h-7 w-7 items-center justify-center rounded-[8px] shadow-[var(--shadow-hairline)] transition-colors duration-150',
            isDragging()
              ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
              : 'bg-[var(--surface)] text-[var(--fg-muted)] group-hover:text-[var(--fg)]'
          )} style={__agStyle(null, { y: isDragging() ? -2 : 0, scale: isDragging() ? 1.04 : 1 })}><Upload class="h-3.5 w-3.5" /></div><p class="text-[12.5px] font-medium text-[var(--fg)]">{isDragging() ? 'Release to ingest into agent context' : 'Drop files here or click to browse'}</p><p class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">PDF, SQL, JSON, or Markdown · chunked and tokenized locally
        </p></div><div class="mt-3 flex flex-wrap items-center gap-1.5"><span class="mr-0.5 text-[11px] text-[var(--fg-subtle)]">Add sample:</span>{SAMPLE_FILES.map((sample) => (
          <Button size="xs" variant="secondary" onClick={() => handleAddSample(sample)} class="font-mono-code text-[11px]"><Plus class="h-2.5 w-2.5 text-[var(--fg-subtle)]" />{sample.name}</Button>
        ))}</div><><div class="mt-3.5 overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">{files().length > 0 ? (
            <div class="divide-y divide-[var(--hairline)]"><>{files().map((file) => {
                  const isUploading = file.status === 'uploading';
                  return (
                    <div class="flex flex-col px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]" style={__agStyle(null, { opacity: 1, y: 0 })}><div class="flex items-center justify-between gap-2.5"><div class="flex min-w-0 items-center gap-2.5"><FileKindGlyph kind={file.kind} /><div class="min-w-0"><div class="truncate text-[12.5px] font-medium text-[var(--fg)]">{file.name}</div><div class="font-mono-num flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span>{formatSize(file.sizeKb)}</span><span>·</span><span>~<AnimatedCount value={file.estimatedTokens} />tokens
                              </span></div></div></div><div class="flex shrink-0 items-center gap-2">{isUploading ? (
                            <span class="inline-flex items-center gap-1.5 rounded-[5px] bg-sky-500/[0.08] px-2 py-[2px] text-[11px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400"><RaySpinner size={11} /><span class="font-mono-num">{Math.round(file.progress)}%</span></span>
                          ) : (
                            <span class="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.09] px-2 py-[2px] text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400"><AnimatedCheck class="h-2.5 w-2.5" />Indexed
                            </span>
                          )}<Tooltip content={isUploading ? 'Cancel upload' : 'Remove file'}><button type="button" onClick={() => handleRemoveFile(file.id)} aria-label={isUploading ? `Cancel ${file.name}` : `Remove ${file.name}`} class="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">{isUploading ? (
                                <X class="h-3 w-3" />
                              ) : (
                                <Trash2 class="h-3 w-3" />
                              )}</button></Tooltip></div></div><FoldPanel open={isUploading}><div class="mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class="h-full rounded-full bg-sky-500/85" style={__agStyle(null, { width: `${file.progress}%` })} /></div></FoldPanel></div>
                  );
                })}</></div>
          ) : (
            <div class="px-3 py-4 text-center text-[11.5px] text-[var(--fg-subtle)]">No files attached yet. Drop a file or click a sample above.
            </div>
          )}</div></><FoldPanel open={uploadingCount() > 0}><div class="mt-2.5 flex items-center justify-between text-[11px] text-[var(--fg-subtle)]"><ShimmerText active={uploadingCount() > 0}>Indexing {uploadingCount()}{uploadingCount() === 1 ? 'file' : 'files'}into vector cache…
          </ShimmerText><span class="font-mono-num">~24ms / chunk</span></div></FoldPanel></div>);
}

export default FileDropUploadFlow;
