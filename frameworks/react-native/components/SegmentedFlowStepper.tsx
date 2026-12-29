import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  ForeignObject,
  G,
  Line,
  LinearGradient,
  Mask,
  Path,
  Pattern,
  Polygon,
  Polyline,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';
import { animateLayout, tokens } from '../foundation/tokens';
import {
  CheckCircle,
  HairlineDivider,
  OpticalSpinner,
  StudioButton,
  SurfaceFrame,
  SurfaceInset,
} from '../foundation/SurfaceFrame';

/* --------------------------------------------------------------------------
 * React Native Layout, Pointer & Tailwind AST Runtime Bridge
 * ------------------------------------------------------------------------ */

const __rnTokens = tokens;

interface __RnBoundingRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  x: number;
  y: number;
}

interface __RnElement {
  getBoundingClientRect: () => __RnBoundingRect;
  focus?: () => void;
  blur?: () => void;
  click?: () => void;
  select?: () => void;
  setSelectionRange?: (start: number, end: number) => void;
  contains?: (other: any) => boolean;
  closest: (selector?: string) => any;
  scrollTo: (optsOrX?: any, y?: number) => void;
  scrollBy: (optsOrX?: any, y?: number) => void;
  scrollIntoView: (opts?: any) => void;
  setPointerCapture: (pointerId?: number) => void;
  releasePointerCapture: (pointerId?: number) => void;
  hasPointerCapture: (pointerId?: number) => boolean;
  setAttribute: (k: string, v: string) => void;
  removeAttribute: (k: string) => void;
  getAttribute?: (k: string) => string | null;
  style: Record<string, any>;
  dataset: Record<string, string>;
  clientWidth: number;
  clientHeight: number;
  offsetWidth: number;
  offsetHeight: number;
  scrollWidth: number;
  scrollHeight: number;
  scrollLeft: number;
  scrollTop: number;
  [key: string]: any;
}

interface __RnPointerEvent {
  clientX: number;
  clientY: number;
  pageX?: number;
  pageY?: number;
  button?: number;
  buttons?: number;
  pointerId?: number;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  currentTarget: __RnElement;
  target: __RnElement;
  preventDefault: () => void;
  stopPropagation: () => void;
}

interface __RnKeyEvent {
  key: string;
  code?: string;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  preventDefault: () => void;
  stopPropagation: () => void;
}

interface __RnChangeEvent {
  target: { value: string; valueAsNumber?: number; checked?: boolean; files?: any[] };
  currentTarget: { value: string; valueAsNumber?: number; checked?: boolean };
  preventDefault: () => void;
}

interface __RnFormEvent {
  preventDefault: () => void;
  stopPropagation: () => void;
}

interface __RnLucideProps {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  className?: string;
  style?: any;
  __inheritCls?: string | Array<string | undefined | false | null>;
}

const __DUMMY_RN_ELEMENT: __RnElement = {
  getBoundingClientRect: () => ({
    left: 0,
    top: 0,
    right: 320,
    bottom: 186,
    width: 320,
    height: 186,
    x: 0,
    y: 0,
  }),
  focus: () => {},
  blur: () => {},
  click: () => {},
  select: () => {},
  setSelectionRange: () => {},
  contains: () => true,
  closest: () => null,
  scrollTo: () => {},
  scrollBy: () => {},
  scrollIntoView: () => {},
  setPointerCapture: () => {},
  releasePointerCapture: () => {},
  hasPointerCapture: () => false,
  setAttribute: () => {},
  removeAttribute: () => {},
  getAttribute: () => null,
  style: {},
  dataset: {},
  clientWidth: 320,
  clientHeight: 186,
  offsetWidth: 320,
  offsetHeight: 186,
  scrollWidth: 320,
  scrollHeight: 186,
  scrollLeft: 0,
  scrollTop: 0,
};

function __synthRnEvent(e?: any, hostNode?: any): __RnPointerEvent {
  const ne = e?.nativeEvent;
  const el: __RnElement = hostNode || __DUMMY_RN_ELEMENT;
  const cx =
    typeof ne?.locationX === 'number'
      ? ne.locationX
      : typeof ne?.pageX === 'number'
        ? ne.pageX
        : 0;
  const cy =
    typeof ne?.locationY === 'number'
      ? ne.locationY
      : typeof ne?.pageY === 'number'
        ? ne.pageY
        : 0;
  const px = typeof ne?.pageX === 'number' ? ne.pageX : cx;
  const py = typeof ne?.pageY === 'number' ? ne.pageY : cy;
  return {
    clientX: cx,
    clientY: cy,
    pageX: px,
    pageY: py,
    button: 0,
    buttons: 1,
    pointerId: ne?.identifier ?? 1,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    currentTarget: el,
    target: el,
    preventDefault: () => {},
    stopPropagation: () => {},
  };
}

function __callRnHandler(fn: ((e: any) => any) | undefined | null, evt?: any) {
  if (typeof fn === 'function') fn(evt);
}

function __createRnRef(init?: any) {
  const ref: any = {
    __w: 320,
    __h: 186,
    __observers: [] as Array<() => void>,
  };
  const node: __RnElement = {
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      right: ref.__w || 320,
      bottom: ref.__h || 186,
      width: ref.__w || 320,
      height: ref.__h || 186,
      x: 0,
      y: 0,
    }),
    focus: () => ref.__host?.focus?.(),
    blur: () => ref.__host?.blur?.(),
    click: () => {},
    select: () => {},
    setSelectionRange: () => {},
    contains: () => true,
    closest: () => null,
    scrollTo: (optsOrX?: any, y?: number) => {
      if (typeof optsOrX === 'number') {
        node.scrollLeft = optsOrX;
        node.scrollTop = Number(y || 0);
        ref.__host?.scrollTo?.({ x: node.scrollLeft, y: node.scrollTop, animated: true });
      } else {
        if (typeof optsOrX?.left === 'number') node.scrollLeft = optsOrX.left;
        if (typeof optsOrX?.top === 'number') node.scrollTop = optsOrX.top;
        ref.__host?.scrollTo?.(optsOrX);
      }
    },
    scrollBy: (optsOrX?: any, y?: number) => {
      const dx = typeof optsOrX === 'number' ? optsOrX : Number(optsOrX?.left || 0);
      const dy = typeof optsOrX === 'number' ? Number(y || 0) : Number(optsOrX?.top || 0);
      node.scrollLeft = Math.max(0, (node.scrollLeft || 0) + dx);
      node.scrollTop = Math.max(0, (node.scrollTop || 0) + dy);
      ref.__host?.scrollTo?.({ x: node.scrollLeft, y: node.scrollTop, animated: true });
    },
    scrollIntoView: () => {},
    setPointerCapture: () => {},
    releasePointerCapture: () => {},
    hasPointerCapture: () => false,
    setAttribute: (k: string, v: string) => {
      const n = Number(v);
      ref.__host?.setNativeProps?.({ [k]: Number.isNaN(n) ? v : n });
    },
    removeAttribute: () => {},
    getAttribute: () => null,
    style: {},
    dataset: {},
    clientWidth: 320,
    clientHeight: 186,
    offsetWidth: 320,
    offsetHeight: 186,
    scrollWidth: 320,
    scrollHeight: 186,
    scrollLeft: 0,
    scrollTop: 0,
  };
  ref.current = init !== undefined && init !== null ? init : node;
  ref.__bindHost = (host: any) => {
    ref.__host = host;
    ref.current = node;
  };
  ref.__onLayout = (e: any) => {
    const l = e?.nativeEvent?.layout;
    if (l) {
      ref.__w = l.width;
      ref.__h = l.height;
      node.clientWidth = l.width;
      node.clientHeight = l.height;
      node.offsetWidth = l.width;
      node.offsetHeight = l.height;
      node.scrollWidth = l.width;
      node.scrollHeight = l.height;
    }
    if (Array.isArray(ref.__observers)) {
      for (const cb of ref.__observers) cb();
    }
  };
  return ref;
}

function __createRnRefHook(init?: any) {
  const slot = useRef<any>(null);
  if (!slot.current) slot.current = __createRnRef(init);
  return slot.current;
}

function __bindRnCallbackRef(cb: any, host: any) {
  if (typeof cb !== 'function') return;
  if (!host) {
    cb(null);
    return;
  }
  const wrapped: __RnElement = {
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 240, bottom: 40, width: 240, height: 40, x: 0, y: 0 }),
    focus: () => host?.focus?.(),
    blur: () => host?.blur?.(),
    click: () => {},
    select: () => {},
    setSelectionRange: () => {},
    contains: () => true,
    closest: () => null,
    scrollTo: (opts?: any) => host?.scrollTo?.(opts),
    scrollBy: () => {},
    scrollIntoView: () => {},
    setPointerCapture: () => {},
    releasePointerCapture: () => {},
    hasPointerCapture: () => false,
    setAttribute: (k: string, v: string) => {
      const n = Number(v);
      host?.setNativeProps?.({ [k]: Number.isNaN(n) ? v : n });
    },
    removeAttribute: () => {},
    getAttribute: () => null,
    style: {},
    dataset: {},
    clientWidth: 240,
    clientHeight: 40,
    offsetWidth: 240,
    offsetHeight: 40,
    scrollWidth: 240,
    scrollHeight: 40,
    scrollLeft: 0,
    scrollTop: 0,
  };
  cb(wrapped);
}

const __PALETTE: Record<string, string> = { "white": "#ffffff", "black": "#000000", "transparent": "transparent", "zinc-50": "#fafafa", "zinc-100": "#f4f4f5", "zinc-200": "#e4e4e7", "zinc-300": "#d4d4d8", "zinc-400": "#a1a1aa", "zinc-500": "#71717a", "zinc-600": "#52525b", "zinc-700": "#3f3f46", "zinc-800": "#27272a", "zinc-900": "#18181b", "zinc-950": "#09090b", "slate-50": "#f8fafc", "slate-100": "#f1f5f9", "slate-200": "#e2e8f0", "slate-300": "#cbd5e1", "slate-400": "#94a3b8", "slate-500": "#64748b", "slate-600": "#475569", "slate-700": "#334155", "slate-800": "#1e293b", "slate-900": "#0f172a", "neutral-100": "#f5f5f5", "neutral-200": "#e5e5e5", "neutral-500": "#737373", "neutral-800": "#262626", "neutral-900": "#171717", "gray-100": "#f3f4f6", "gray-200": "#e5e7eb", "gray-400": "#9ca3af", "gray-500": "#6b7280", "gray-700": "#374151", "gray-900": "#111827", "sky-50": "#f0f9ff", "sky-100": "#e0f2fe", "sky-200": "#bae6fd", "sky-300": "#7dd3fc", "sky-400": "#38bdf8", "sky-500": "#0ea5e9", "sky-600": "#0284c7", "sky-700": "#0369a1", "sky-800": "#075985", "blue-50": "#eff6ff", "blue-100": "#dbeafe", "blue-400": "#60a5fa", "blue-500": "#3b82f6", "blue-600": "#2563eb", "blue-700": "#1d4ed8", "indigo-50": "#eef2ff", "indigo-100": "#e0e7ff", "indigo-400": "#818cf8", "indigo-500": "#6366f1", "indigo-600": "#4f46e5", "indigo-700": "#4338ca", "violet-50": "#f5f3ff", "violet-100": "#ede9fe", "violet-400": "#a78bfa", "violet-500": "#8b5cf6", "violet-600": "#7c3aed", "violet-700": "#6d28d9", "purple-500": "#a855f7", "purple-600": "#9333ea", "purple-700": "#7e22ce", "fuchsia-500": "#d946ef", "fuchsia-600": "#c026d3", "pink-500": "#ec4899", "pink-600": "#db2777", "rose-50": "#fff1f2", "rose-100": "#ffe4e6", "rose-300": "#fda4af", "rose-400": "#fb7185", "rose-500": "#f43f5e", "rose-600": "#e11d48", "rose-700": "#be123c", "rose-800": "#9f1239", "red-50": "#fef2f2", "red-100": "#fee2e2", "red-500": "#ef4444", "red-600": "#dc2626", "red-700": "#b91c1c", "emerald-50": "#ecfdf5", "emerald-100": "#d1fae5", "emerald-300": "#6ee7b7", "emerald-400": "#34d399", "emerald-500": "#10b981", "emerald-600": "#059669", "emerald-700": "#047857", "emerald-800": "#065f46", "green-50": "#f0fdf4", "green-500": "#22c55e", "green-600": "#16a34a", "green-700": "#15803d", "teal-500": "#14b8a6", "teal-600": "#0d9488", "teal-700": "#0f766e", "cyan-500": "#06b6d4", "cyan-600": "#0891b2", "cyan-700": "#0e7490", "amber-50": "#fffbeb", "amber-100": "#fef3c7", "amber-200": "#fde68a", "amber-300": "#fcd34d", "amber-400": "#fbbf24", "amber-500": "#f59e0b", "amber-600": "#d97706", "amber-700": "#b45309", "amber-800": "#92400e", "orange-50": "#fff7ed", "orange-500": "#f97316", "orange-600": "#ea580c", "orange-700": "#c2410c", "yellow-500": "#eab308" };

const __CSS_VARS: Record<string, string> = {
  '--canvas': tokens.colors.canvas,
  '--stage': tokens.colors.stage,
  '--surface': tokens.colors.surface,
  '--surface-elevated': tokens.colors.surfaceElevated,
  '--surface-subtle': tokens.colors.surfaceSubtle,
  '--surface-inset': tokens.colors.surfaceSubtle,
  '--surface-muted': tokens.colors.surfaceMuted,
  '--surface-hover': tokens.colors.surfaceHover,
  '--fg': tokens.colors.fg,
  '--fg-strong': tokens.colors.fgStrong,
  '--fg-muted': tokens.colors.fgMuted,
  '--fg-subtle': tokens.colors.fgSubtle,
  '--hairline': tokens.colors.hairline,
  '--hairline-strong': tokens.colors.hairlineStrong,
  '--aui-primary': tokens.colors.primary,
  '--aui-on-primary': tokens.colors.onPrimary,
  '--aui-blue': tokens.colors.blue,
  '--aui-green': tokens.colors.green,
  '--aui-amber': tokens.colors.amber,
  '--aui-red': tokens.colors.red,
  '--aui-focus': 'rgba(1, 144, 254, 0.32)',
  '--aui-placeholder': tokens.colors.fgSubtle,
  '--chart-tile': 'rgba(15, 23, 42, 0.04)',
  '--chart-grid': 'rgba(15, 23, 42, 0.065)',
  '--chart-axis-zero': 'rgba(15, 23, 42, 0.14)',
  '--chart-baseline': 'rgba(15, 23, 42, 0.14)',
  '--chart-slate-line': '#475569',
  '--chart-blue': tokens.colors.blue,
  '--chart-green': tokens.colors.green,
  '--chart-amber': tokens.colors.amber,
  '--chart-red': tokens.colors.red,
  '--chart-violet': '#5e3ee0',
  '--chart-magenta': '#dd0674',
  '--ui-agtc-link': tokens.colors.blue,
  '--ui-agtc-link-failed': tokens.colors.red,
};

function __hexAlpha(hex: string, alpha: number): string {
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const c = hex.replace('#', '');
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c;
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${Number(Math.max(0, Math.min(1, alpha)).toFixed(3))})`;
}

function __resolveCssVar(val: any): any {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim();
  const m = trimmed.match(/^var\((--[a-zA-Z0-9_-]+)(?:,\s*([^)]+))?\)$/);
  if (m) return __CSS_VARS[m[1]] ?? m[2] ?? tokens.colors.fg;
  if (trimmed.includes('var(--')) {
    return trimmed.replace(/var\((--[a-zA-Z0-9_-]+)\)/g, (_, k) => __CSS_VARS[k] ?? '#0f172a');
  }
  return trimmed;
}

function __parseTwColor(tok: string): string | null {
  if (!tok) return null;
  let alpha: number | null = null;
  let base = tok;
  const slash = tok.lastIndexOf('/');
  if (slash > 0 && !tok.slice(slash).includes(')')) {
    const rawA = tok.slice(slash + 1).replace(/^\[|\]$/g, '');
    const numA = Number(rawA);
    if (!Number.isNaN(numA)) alpha = numA <= 1 && rawA.includes('.') ? numA : numA / 100;
    base = tok.slice(0, slash);
  }
  if (base.startsWith('[') && base.endsWith(']')) {
    const inner = __resolveCssVar(base.slice(1, -1));
    if (typeof inner === 'string') {
      return alpha !== null && inner.startsWith('#') ? __hexAlpha(inner, alpha) : inner;
    }
    return null;
  }
  const hex = __PALETTE[base];
  if (!hex) return null;
  if (hex === 'transparent') return 'transparent';
  return alpha !== null ? __hexAlpha(hex, alpha) : hex;
}

function __parseTwLen(raw: string): number | string | null {
  if (!raw) return null;
  if (raw === 'px') return 1;
  if (raw === 'full') return '100%';
  if (raw === '1/2') return '50%';
  if (raw === '1/3') return '33.333%';
  if (raw === '2/3') return '66.667%';
  if (raw === '1/4') return '25%';
  if (raw === '3/4') return '75%';
  if (raw === 'auto') return 'auto';
  if (raw.startsWith('[') && raw.endsWith(']')) {
    const inner = raw.slice(1, -1);
    if (inner.endsWith('px')) return Number(inner.slice(0, -2));
    if (inner.endsWith('rem')) return Number(inner.slice(0, -3)) * 16;
    if (inner.endsWith('%')) return inner;
    const v = __resolveCssVar(inner);
    const n = Number(v);
    return Number.isNaN(n) ? null : n;
  }
  const n = Number(raw);
  return Number.isNaN(n) ? null : n * 4;
}

function __unwrapAnimVal(v: any): any {
  let cur = v;
  if (cur && typeof cur === 'object' && typeof cur.get === 'function') cur = cur.get();
  if (Array.isArray(cur) && cur.length > 0) cur = cur[cur.length - 1];
  return __resolveCssVar(cur);
}

function __coerceRnDim(v: any): { dim?: number | string; offsetPx?: number } {
  const u = __unwrapAnimVal(v);
  if (typeof u === 'number') return { dim: u };
  if (typeof u !== 'string') return {};
  const s = u.trim();
  if (/^-?[\d.]+%$/.test(s)) return { dim: s };
  if (/^-?[\d.]+px$/.test(s)) return { dim: Number(s.slice(0, -2)) };
  if (/^-?[\d.]+$/.test(s)) return { dim: Number(s) };
  const calcM = s.match(/calc\(\s*([\d.]+%)\s*([+-])\s*([\d.]+)px\s*\)/);
  if (calcM) {
    const sign = calcM[2] === '-' ? -1 : 1;
    return { dim: calcM[1], offsetPx: sign * Number(calcM[3]) };
  }
  return {};
}

const __RnColorCtx = React.createContext<string>(tokens.colors.fg);

function __tw(
  classInput?: string | Array<string | undefined | false | null>,
  inlineStyle?: Record<string, any>,
  animateObj?: Record<string, any>
): {
  viewStyle: ViewStyle;
  textStyle: TextStyle;
  maskSpec: string | null;
  clipSpec: string | null;
  gridCols: number;
} {
  const viewStyle: any = {};
  const textStyle: any = {};
  let maskSpec: string | null = null;
  let clipSpec: string | null = null;
  let gridCols = 0;
  let txHalfNeg = false;
  let tyHalfNeg = false;
  const transforms: any[] = [];

  const classStr = Array.isArray(classInput)
    ? classInput.filter(Boolean).join(' ')
    : classInput || '';

  if (classStr) {
    const parts = classStr.split(/\s+/).filter(Boolean);
    for (const raw of parts) {
      if (/^(?:dark|hover|focus|focus-visible|active|disabled|group-hover):/.test(raw)) continue;
      const t = raw.replace(/^(?:sm|md|lg):/, '');

      if (t === 'surface-frame') {
        viewStyle.backgroundColor = tokens.colors.surface;
        viewStyle.borderRadius = tokens.radii.frame;
        viewStyle.borderWidth = tokens.border.hairline;
        viewStyle.borderColor = tokens.colors.hairline;
        Object.assign(viewStyle, tokens.shadows.frame);
        continue;
      }
      if (t === 'surface-inset') {
        viewStyle.backgroundColor = tokens.colors.surfaceSubtle;
        viewStyle.borderRadius = tokens.radii.inner;
        viewStyle.borderWidth = tokens.border.hairline;
        viewStyle.borderColor = tokens.colors.hairline;
        continue;
      }
      if (t === 'chart-tooltip-popover') {
        viewStyle.backgroundColor = tokens.colors.surfaceElevated;
        viewStyle.borderRadius = 10;
        viewStyle.borderWidth = tokens.border.hairline;
        viewStyle.borderColor = tokens.colors.hairlineStrong;
        Object.assign(viewStyle, tokens.shadows.card);
        continue;
      }
      if (t === 'surface-hairline-row') {
        viewStyle.borderTopWidth = tokens.border.hairline;
        viewStyle.borderTopColor = tokens.colors.hairline;
        continue;
      }
      if (t === 'font-mono-num' || t === 'tabular-nums') {
        textStyle.fontVariant = ['tabular-nums'];
        continue;
      }
      if (t === 'font-mono-code') {
        textStyle.fontFamily = tokens.typography.monoFont;
        textStyle.fontVariant = ['tabular-nums'];
        continue;
      }

      if (t === 'hidden') { viewStyle.display = 'none'; continue; }
      if (t === 'flex' || t === 'inline-flex') {
        if (!viewStyle.flexDirection) viewStyle.flexDirection = 'row';
        if (t === 'inline-flex' && !viewStyle.alignSelf) viewStyle.alignSelf = 'flex-start';
        continue;
      }
      if (t === 'flex-col') { viewStyle.flexDirection = 'column'; continue; }
      if (t === 'flex-row') { viewStyle.flexDirection = 'row'; continue; }
      if (t === 'flex-wrap') { viewStyle.flexWrap = 'wrap'; continue; }
      if (t === 'flex-1') { viewStyle.flex = 1; continue; }
      if (t === 'shrink-0') { viewStyle.flexShrink = 0; continue; }
      if (t === 'place-items-center') { viewStyle.alignItems = 'center'; viewStyle.justifyContent = 'center'; continue; }

      const gm = t.match(/^grid-cols-(\d+)$/);
      if (gm) { gridCols = Math.max(gridCols, Number(gm[1])); continue; }

      if (t === 'items-center') { viewStyle.alignItems = 'center'; continue; }
      if (t === 'items-start') { viewStyle.alignItems = 'flex-start'; continue; }
      if (t === 'items-end') { viewStyle.alignItems = 'flex-end'; continue; }
      if (t === 'items-baseline') { viewStyle.alignItems = 'baseline'; continue; }
      if (t === 'items-stretch') { viewStyle.alignItems = 'stretch'; continue; }

      if (t === 'justify-between') { viewStyle.justifyContent = 'space-between'; continue; }
      if (t === 'justify-center') { viewStyle.justifyContent = 'center'; continue; }
      if (t === 'justify-end') { viewStyle.justifyContent = 'flex-end'; continue; }
      if (t === 'justify-start') { viewStyle.justifyContent = 'flex-start'; continue; }
      if (t === 'justify-around') { viewStyle.justifyContent = 'space-around'; continue; }

      if (t.startsWith('gap-x-')) { const v = __parseTwLen(t.slice(6)); if (typeof v === 'number') viewStyle.columnGap = v; continue; }
      if (t.startsWith('gap-y-')) { const v = __parseTwLen(t.slice(6)); if (typeof v === 'number') viewStyle.rowGap = v; continue; }
      if (t.startsWith('gap-')) { const v = __parseTwLen(t.slice(4)); if (typeof v === 'number') viewStyle.gap = v; continue; }
      if (t.startsWith('space-y-')) { const v = __parseTwLen(t.slice(8)); if (typeof v === 'number') viewStyle.rowGap = v; continue; }
      if (t.startsWith('space-x-')) { const v = __parseTwLen(t.slice(8)); if (typeof v === 'number') viewStyle.columnGap = v; continue; }

      if (t === 'relative') { viewStyle.position = 'relative'; continue; }
      if (t === 'absolute' || t === 'fixed') { viewStyle.position = 'absolute'; continue; }
      if (t.startsWith('inset-x-')) { const v = __parseTwLen(t.slice(8)); if (v !== null) { viewStyle.left = v; viewStyle.right = v; } continue; }
      if (t.startsWith('inset-y-')) { const v = __parseTwLen(t.slice(8)); if (v !== null) { viewStyle.top = v; viewStyle.bottom = v; } continue; }
      if (t.startsWith('inset-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) { viewStyle.top = v; viewStyle.right = v; viewStyle.bottom = v; viewStyle.left = v; } continue; }
      if (t.startsWith('top-')) { const v = __parseTwLen(t.slice(4)); if (v !== null) viewStyle.top = v; continue; }
      if (t.startsWith('right-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.right = v; continue; }
      if (t.startsWith('bottom-')) { const v = __parseTwLen(t.slice(7)); if (v !== null) viewStyle.bottom = v; continue; }
      if (t.startsWith('left-')) { const v = __parseTwLen(t.slice(5)); if (v !== null) viewStyle.left = v; continue; }
      if (t === '-translate-x-1/2') { txHalfNeg = true; continue; }
      if (t === '-translate-y-1/2') { tyHalfNeg = true; continue; }
      if (t === '-rotate-90') { transforms.push({ rotate: '-90deg' }); continue; }
      if (t === 'rotate-90') { transforms.push({ rotate: '90deg' }); continue; }
      if (t === 'rotate-180') { transforms.push({ rotate: '180deg' }); continue; }
      if (t.startsWith('z-')) { const n = Number(t.slice(2).replace(/^\[|\]$/g, '')); if (!Number.isNaN(n)) viewStyle.zIndex = n; continue; }
      if (t.startsWith('-z-')) { const n = Number(t.slice(3).replace(/^\[|\]$/g, '')); if (!Number.isNaN(n)) viewStyle.zIndex = -n; continue; }

      if (t.startsWith('w-')) { const v = __parseTwLen(t.slice(2)); if (v !== null && v !== 'auto') viewStyle.width = v; continue; }
      if (t.startsWith('h-')) { const v = __parseTwLen(t.slice(2)); if (v !== null && v !== 'auto') viewStyle.height = v; continue; }
      if (t.startsWith('min-w-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.minWidth = v; continue; }
      if (t.startsWith('max-w-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.maxWidth = v; continue; }
      if (t.startsWith('min-h-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.minHeight = v; continue; }
      if (t.startsWith('max-h-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.maxHeight = v; continue; }

      if (t.startsWith('px-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingHorizontal = v; continue; }
      if (t.startsWith('py-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingVertical = v; continue; }
      if (t.startsWith('pt-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingTop = v; continue; }
      if (t.startsWith('pr-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingRight = v; continue; }
      if (t.startsWith('pb-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingBottom = v; continue; }
      if (t.startsWith('pl-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingLeft = v; continue; }
      if (t.startsWith('p-')) { const v = __parseTwLen(t.slice(2)); if (typeof v === 'number') viewStyle.padding = v; continue; }

      if (t.startsWith('mx-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginHorizontal = v; continue; }
      if (t.startsWith('my-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginVertical = v; continue; }
      if (t.startsWith('mt-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginTop = v; continue; }
      if (t.startsWith('mr-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginRight = v; continue; }
      if (t.startsWith('mb-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginBottom = v; continue; }
      if (t.startsWith('ml-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginLeft = v; continue; }
      if (t.startsWith('m-')) { const v = __parseTwLen(t.slice(2)); if (typeof v === 'number') viewStyle.margin = v; continue; }

      if (t === 'rounded') { viewStyle.borderRadius = 4; continue; }
      if (t === 'rounded-sm') { viewStyle.borderRadius = 3; continue; }
      if (t === 'rounded-md') { viewStyle.borderRadius = 6; continue; }
      if (t === 'rounded-lg') { viewStyle.borderRadius = 8; continue; }
      if (t === 'rounded-xl') { viewStyle.borderRadius = 12; continue; }
      if (t === 'rounded-2xl') { viewStyle.borderRadius = 16; continue; }
      if (t === 'rounded-full') { viewStyle.borderRadius = 999; continue; }
      if (t.startsWith('rounded-')) { const v = __parseTwLen(t.slice(8)); if (typeof v === 'number') viewStyle.borderRadius = v; continue; }

      if (t === 'border') { viewStyle.borderWidth = 1; if (!viewStyle.borderColor) viewStyle.borderColor = tokens.colors.hairline; continue; }
      if (t === 'border-2') { viewStyle.borderWidth = 2; if (!viewStyle.borderColor) viewStyle.borderColor = tokens.colors.hairline; continue; }
      if (t === 'border-[0.5px]') { viewStyle.borderWidth = 0.5; if (!viewStyle.borderColor) viewStyle.borderColor = tokens.colors.hairline; continue; }
      if (t === 'border-t' || t === 'border-t-[0.5px]') { viewStyle.borderTopWidth = t.includes('0.5') ? 0.5 : 1; if (!viewStyle.borderTopColor) viewStyle.borderTopColor = tokens.colors.hairline; continue; }
      if (t === 'border-b' || t === 'border-b-[0.5px]') { viewStyle.borderBottomWidth = t.includes('0.5') ? 0.5 : 1; if (!viewStyle.borderBottomColor) viewStyle.borderBottomColor = tokens.colors.hairline; continue; }
      if (t === 'border-l' || t === 'border-l-2') { viewStyle.borderLeftWidth = t.endsWith('2') ? 2 : 1; if (!viewStyle.borderLeftColor) viewStyle.borderLeftColor = tokens.colors.hairlineStrong; continue; }
      if (t === 'border-dashed') { viewStyle.borderStyle = 'dashed'; continue; }
      if (t.startsWith('border-')) {
        const c = __parseTwColor(t.slice(7));
        if (c) {
          viewStyle.borderColor = c;
          if (!viewStyle.borderWidth && !viewStyle.borderTopWidth && !viewStyle.borderBottomWidth && !viewStyle.borderLeftWidth) {
            viewStyle.borderWidth = 1;
          }
          continue;
        }
      }

      if (t.startsWith('bg-')) {
        const c = __parseTwColor(t.slice(3));
        if (c) { viewStyle.backgroundColor = c; continue; }
      }

      if (t === 'text-xs') { textStyle.fontSize = 12; textStyle.lineHeight = 16; continue; }
      if (t === 'text-sm') { textStyle.fontSize = 14; textStyle.lineHeight = 20; continue; }
      if (t === 'text-base') { textStyle.fontSize = 16; textStyle.lineHeight = 24; continue; }
      if (t === 'text-lg') { textStyle.fontSize = 18; textStyle.lineHeight = 26; continue; }
      if (t === 'text-xl') { textStyle.fontSize = 20; textStyle.lineHeight = 28; continue; }
      if (t === 'text-2xl') { textStyle.fontSize = 24; textStyle.lineHeight = 32; continue; }
      if (t === 'text-left' || t === 'text-center' || t === 'text-right') { textStyle.textAlign = t.slice(5); continue; }
      if (t.startsWith('text-[') && t.endsWith(']')) {
        const inner = t.slice(6, -1);
        if (inner.endsWith('px')) { textStyle.fontSize = Number(inner.slice(0, -2)); continue; }
        if (inner.endsWith('rem')) { textStyle.fontSize = Number(inner.slice(0, -3)) * 16; continue; }
      }
      if (t.startsWith('text-')) {
        const c = __parseTwColor(t.slice(5));
        if (c) { textStyle.color = c; continue; }
      }

      if (t === 'font-normal') { textStyle.fontWeight = '400'; continue; }
      if (t === 'font-medium') { textStyle.fontWeight = '500'; continue; }
      if (t === 'font-semibold') { textStyle.fontWeight = '600'; continue; }
      if (t === 'font-bold') { textStyle.fontWeight = '700'; continue; }
      if (t === 'italic') { textStyle.fontStyle = 'italic'; continue; }
      if (t === 'uppercase') { textStyle.textTransform = 'uppercase'; continue; }
      if (t === 'tracking-tight') { textStyle.letterSpacing = -0.2; continue; }
      if (t === 'tracking-wider') { textStyle.letterSpacing = 0.6; continue; }
      if (t === 'tracking-widest') { textStyle.letterSpacing = 1.0; continue; }
      if (t.startsWith('tracking-[') && t.endsWith(']')) {
        const inner = t.slice(10, -1);
        if (inner.endsWith('em')) textStyle.letterSpacing = Number(inner.slice(0, -2)) * 13;
        else if (inner.endsWith('px')) textStyle.letterSpacing = Number(inner.slice(0, -2));
        continue;
      }
      if (t === 'leading-none') { textStyle.lineHeight = (textStyle.fontSize || 14) * 1.05; continue; }
      if (t === 'leading-tight' || t === 'leading-snug') { textStyle.lineHeight = (textStyle.fontSize || 13) * 1.3; continue; }
      if (t === 'leading-relaxed') { textStyle.lineHeight = (textStyle.fontSize || 13) * 1.55; continue; }

      if (t === 'overflow-hidden') { viewStyle.overflow = 'hidden'; continue; }
      if (t === 'overflow-visible') { viewStyle.overflow = 'visible'; continue; }
      if (t.startsWith('opacity-')) {
        const n = Number(t.slice(8));
        if (!Number.isNaN(n)) viewStyle.opacity = n / 100;
        continue;
      }
      if (t.startsWith('shadow-') && t !== 'shadow-none') {
        if (!viewStyle.borderWidth) {
          viewStyle.borderWidth = tokens.border.hairline;
          viewStyle.borderColor = tokens.colors.hairline;
        }
      }
    }
  }

  const applyDynamicMap = (srcObj?: Record<string, any>) => {
    if (!srcObj || typeof srcObj !== 'object') return;
    for (const [k, rawV] of Object.entries(srcObj)) {
      if (rawV === undefined || k === 'transition') continue;
      const v = __unwrapAnimVal(rawV);
      if (v === undefined || v === null) continue;

      if (k === 'maskImage' || k === 'WebkitMaskImage') { maskSpec = String(v); continue; }
      if (k === 'clipPath') { clipSpec = String(v); continue; }
      if (k === 'backgroundColor' || k === 'background') {
        if (typeof v === 'string' && !v.includes('gradient(')) viewStyle.backgroundColor = v;
        continue;
      }
      if (k === 'borderColor') { viewStyle.borderColor = String(v); continue; }
      if (k === 'color') { textStyle.color = String(v); continue; }
      if (k === 'fontSize') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') textStyle.fontSize = d.dim; continue; }
      if (k === 'fontWeight') { textStyle.fontWeight = String(v); continue; }
      if (k === 'fontFamily') { textStyle.fontFamily = tokens.typography.monoFont; continue; }
      if (k === 'letterSpacing') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') textStyle.letterSpacing = d.dim; continue; }
      if (k === 'lineHeight') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') textStyle.lineHeight = d.dim; continue; }
      if (k === 'opacity') { const n = Number(v); if (!Number.isNaN(n)) viewStyle.opacity = n; continue; }
      if (k === 'zIndex') { const n = Number(v); if (!Number.isNaN(n)) viewStyle.zIndex = n; continue; }
      if (k === 'flexGrow') { const n = Number(v); if (!Number.isNaN(n)) viewStyle.flexGrow = n; continue; }
      if (k === 'borderRadius' || k === 'borderBottomLeftRadius') {
        const d = __coerceRnDim(v);
        if (typeof d.dim === 'number') viewStyle[k] = d.dim;
        continue;
      }
      if (
        k === 'width' || k === 'height' || k === 'minWidth' || k === 'maxWidth' || k === 'minHeight' || k === 'maxHeight' ||
        k === 'left' || k === 'top' || k === 'right' || k === 'bottom' ||
        k === 'padding' || k === 'paddingLeft' || k === 'marginTop' || k === 'marginLeft' || k === 'gap'
      ) {
        const d = __coerceRnDim(v);
        if (d.dim !== undefined) viewStyle[k] = d.dim;
        if (d.offsetPx) {
          if (k === 'left') transforms.push({ translateX: d.offsetPx });
          if (k === 'top') transforms.push({ translateY: d.offsetPx });
        }
        continue;
      }
      if (k === 'x') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') transforms.push({ translateX: d.dim }); continue; }
      if (k === 'y') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') transforms.push({ translateY: d.dim }); continue; }
      if (k === 'scale') { const n = Number(v); if (!Number.isNaN(n)) transforms.push({ scale: n }); continue; }
      if (k === 'scaleX') { const n = Number(v); if (!Number.isNaN(n)) transforms.push({ scaleX: n }); continue; }
      if (k === 'scaleY') { const n = Number(v); if (!Number.isNaN(n)) transforms.push({ scaleY: n }); continue; }
      if (k === 'perspective') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') transforms.push({ perspective: d.dim }); continue; }
      if (k === 'rotate' || k === 'rotateX' || k === 'rotateY' || k === 'rotateZ' || k === 'skewX') {
        const deg = typeof v === 'number' ? `${v}deg` : String(v);
        transforms.push({ [k]: deg });
        continue;
      }
      if (k === 'transform' && typeof v === 'string') {
        const txM = v.match(/translateX\(([-\d.]+)px\)/);
        if (txM) transforms.push({ translateX: Number(txM[1]) });
        else if (v.includes('translateX(-100%)')) transforms.push({ translateX: -184 });
        const tyM = v.match(/translateY\(([-\d.]+)px\)/);
        if (tyM) transforms.push({ translateY: Number(tyM[1]) });
        const rotM = v.match(/rotate\(([-\d.]+deg)\)/);
        if (rotM) transforms.push({ rotate: rotM[1] });
        const scM = v.match(/scale\(([-\d.]+)\)/);
        if (scM) transforms.push({ scale: Number(scM[1]) });
      }
    }
  };

  applyDynamicMap(inlineStyle);
  applyDynamicMap(animateObj);

  if (txHalfNeg) {
    const w = typeof viewStyle.width === 'number' ? viewStyle.width : 24;
    transforms.push({ translateX: -w / 2 });
  }
  if (tyHalfNeg) {
    const h = typeof viewStyle.height === 'number' ? viewStyle.height : 24;
    transforms.push({ translateY: -h / 2 });
  }
  if (transforms.length > 0) {
    viewStyle.transform = transforms;
  }

  return { viewStyle, textStyle, maskSpec, clipSpec, gridCols };
}

function __twText(
  classInput?: string | Array<string | undefined | false | null>,
  inlineStyle?: Record<string, any>,
  tagHint?: 'strong' | 'mono' | 'italic'
): TextStyle {
  const base: TextStyle = { fontSize: 13, color: tokens.colors.fg };
  if (tagHint === 'strong') base.fontWeight = '600';
  if (tagHint === 'mono') {
    base.fontFamily = tokens.typography.monoFont;
    base.fontVariant = ['tabular-nums'];
  }
  if (tagHint === 'italic') base.fontStyle = 'italic';
  const parsed = __tw(classInput, inlineStyle);
  if (parsed.viewStyle.marginTop !== undefined) (base as any).marginTop = parsed.viewStyle.marginTop;
  if (parsed.viewStyle.marginBottom !== undefined) (base as any).marginBottom = parsed.viewStyle.marginBottom;
  if (parsed.viewStyle.opacity !== undefined) (base as any).opacity = parsed.viewStyle.opacity;
  return { ...base, ...parsed.textStyle };
}

function __rnTextWrap(val: any, textStyle?: StyleProp<TextStyle>): React.ReactNode {
  if (val === null || val === undefined || typeof val === 'boolean') return null;
  if (typeof val === 'string' || typeof val === 'number') {
    return <Text style={textStyle}>{val}</Text>;
  }
  if (Array.isArray(val)) {
    return val.map((item, idx) => (
      <React.Fragment key={idx}>{__rnTextWrap(item, textStyle)}</React.Fragment>
    ));
  }
  return val;
}

function __svgColor(val: any, classHint?: string): string {
  if (val === undefined || val === null) return 'none';
  const s = String(__resolveCssVar(val));
  if (s === 'currentColor') {
    if (classHint) {
      const c = __tw(classHint).textStyle.color;
      if (typeof c === 'string') return c;
    }
    return tokens.colors.fg;
  }
  return s;
}

function __svgRootProps(
  viewBox?: string,
  width?: number | string,
  height?: number | string,
  classStr?: string,
  styleObj?: Record<string, any>
) {
  const tw = __tw(classStr, styleObj);
  const out: Record<string, any> = {};
  if (viewBox) out.viewBox = viewBox;
  const resolvedW = width ?? tw.viewStyle.width ?? '100%';
  let resolvedH = height ?? tw.viewStyle.height;
  const style: Record<string, any> = { ...tw.viewStyle };
  if (!resolvedH && viewBox) {
    const parts = String(viewBox).trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      style.aspectRatio = parts[2] / parts[3];
      resolvedH = undefined;
    }
  }
  out.width = resolvedW;
  if (resolvedH !== undefined) out.height = resolvedH;
  out.style = style;
  return out;
}

function __svgAnimProps(anim?: Record<string, any>, classHint?: string): Record<string, any> {
  if (!anim || typeof anim !== 'object') return {};
  const out: Record<string, any> = {};
  const keys = [
    'opacity', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2',
    'width', 'height', 'd', 'points', 'strokeWidth', 'strokeOpacity', 'fillOpacity', 'strokeDashoffset',
  ];
  for (const k of keys) {
    if (anim[k] !== undefined) out[k] = __unwrapAnimVal(anim[k]);
  }
  if (anim.fill !== undefined) out.fill = __svgColor(__unwrapAnimVal(anim.fill), classHint);
  if (anim.stroke !== undefined) out.stroke = __svgColor(__unwrapAnimVal(anim.stroke), classHint);
  return out;
}

function __rnNow(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function __createCubicBezier(
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number
): (x: number) => number {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t2 = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t2) - x;
      if (Math.abs(err) < 1e-6) return sampleY(t2);
      const d = sampleDerivX(t2);
      if (Math.abs(d) < 1e-6) break;
      t2 -= err / d;
    }
    let t0 = 0;
    let t1 = 1;
    t2 = x;
    for (let i = 0; i < 14 && t0 < t1; i++) {
      const x2 = sampleX(t2);
      if (Math.abs(x2 - x) < 1e-6) return sampleY(t2);
      if (x > x2) t0 = t2;
      else t1 = t2;
      t2 = (t1 - t0) * 0.5 + t0;
    }
    return sampleY(t2);
  };
}

// cubic-bezier(0.22, 1, 0.36, 1)
const __easeSilky = __createCubicBezier(0.22, 1, 0.36, 1);

function __useRollingNumber(target: number, durationMs = 300): number {
  const currRef = useRef<number>(target);
  const [display, setDisplay] = useState<number>(target);
  useEffect(() => {
    if (!Number.isFinite(target)) {
      currRef.current = target;
      setDisplay(target);
      return undefined;
    }
    const from = Number.isFinite(currRef.current) ? currRef.current : target;
    if (Math.abs(from - target) < 1e-6) {
      currRef.current = target;
      setDisplay((prev) => (prev === target ? prev : target));
      return undefined;
    }
    const startTs = __rnNow();
    let raf = 0;
    const tick = () => {
      const elapsed = __rnNow() - startTs;
      const t = Math.min(1, Math.max(0, elapsed / durationMs));
      const eased = __easeSilky(t);
      const next = from + (target - from) * eased;
      currRef.current = next;
      if (t >= 1) {
        currRef.current = target;
        setDisplay(target);
        return;
      }
      setDisplay(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return display;
}

const __RnGrid: React.FC<{
  cols: number;
  classStr?: string;
  styleObj?: Record<string, any>;
  animateObj?: Record<string, any>;
  children?: React.ReactNode;
}> = ({ cols, classStr, styleObj, animateObj, children }) => {
  const parsed = __tw(classStr, styleObj, animateObj);
  const gap = (parsed.viewStyle as any).gap ?? (parsed.viewStyle as any).columnGap ?? 8;
  const rowGap = (parsed.viewStyle as any).rowGap ?? gap;
  const items = React.Children.toArray(children);
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < items.length; i += cols) {
    rows.push(items.slice(i, i + cols));
  }
  const containerStyle: any = { ...parsed.viewStyle, flexDirection: 'column', gap: rowGap };
  const stretchRows = containerStyle.position === 'absolute' && containerStyle.top === 0 && containerStyle.bottom === 0;
  return (
    <View style={containerStyle}>
      {rows.map((row, rIdx) => (
        <View key={rIdx} style={{ flexDirection: 'row', gap, ...(stretchRows ? { flex: 1 } : {}) }}>
          {row.map((cell, cIdx) => (
            <View key={cIdx} style={{ flex: 1, minWidth: 0 }}>
              {cell}
            </View>
          ))}
          {row.length < cols &&
            Array.from({ length: cols - row.length }).map((_, padIdx) => (
              <View key={`pad-${padIdx}`} style={{ flex: 1 }} />
            ))}
        </View>
      ))}
    </View>
  );
};

function __resolveRnMotionAnim(
  anim: any,
  variants?: any,
  custom?: any
): Record<string, any> | undefined {
  if (anim && typeof anim === 'object' && !Array.isArray(anim)) return anim;
  if (typeof anim === 'string' && variants && typeof variants === 'object') {
    const entry = variants[anim];
    const resolved = typeof entry === 'function' ? entry(custom) : entry;
    if (resolved && typeof resolved === 'object') return resolved;
  }
  return undefined;
}

function __resolveLucideProps(
  sizeProp: number | string | undefined,
  colorProp: string | undefined,
  strokeWidthProp: number | string | undefined,
  className: string | undefined,
  style: any,
  inheritCls: string | Array<string | undefined | false | null> | undefined,
  inheritedColor: string
) {
  const tw = __tw(className, style);
  const inhTwColor = inheritCls ? __tw(inheritCls).textStyle.color : undefined;
  const sz =
    typeof sizeProp === 'number'
      ? sizeProp
      : typeof tw.viewStyle.width === 'number'
        ? tw.viewStyle.width
        : typeof tw.viewStyle.height === 'number'
          ? tw.viewStyle.height
          : 15;
  const col =
    colorProp
      ? String(__resolveCssVar(colorProp))
      : typeof tw.textStyle.color === 'string'
        ? tw.textStyle.color
        : typeof inhTwColor === 'string'
          ? inhTwColor
          : inheritedColor || tokens.colors.fg;
  let sw = Number(strokeWidthProp ?? 2) || 2;
  if (className) {
    const swM = className.match(/stroke-\[([\d.]+)\]/);
    if (swM) sw = Number(swM[1]) || sw;
  }
  const cleanStyle: any = { ...tw.viewStyle };
  delete cleanStyle.width;
  delete cleanStyle.height;
  return { size: sz, color: col, strokeWidth: sw, style: cleanStyle };
}

const Rocket: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const ArrowLeft: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const ArrowRight: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const RotateCcw: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const ShieldCheck: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const Server: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const Globe: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const Cpu: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const Check: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

function cn(...inputs: any[]): string {
  const out: string[] = [];
  const push = (v: any) => {
    if (!v) return;
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(push);
    else if (typeof v === 'object') {
      for (const [k, cond] of Object.entries(v)) if (cond) out.push(k);
    }
  };
  inputs.forEach(push);
  return out.join(' ');
}

const EASE_OUT_FAST: [number, number, number, number] = [0.22, 1, 0.36, 1];
function perceptualSpring(durationSec = 0.36, bounce = 0) {
  const d = Math.max(0.08, durationSec);
  const b = Math.max(-0.9, Math.min(0.9, bounce));
  const omega = (2 * Math.PI) / d;
  return {
    type: 'spring' as const,
    mass: 1,
    stiffness: Number((omega * omega).toFixed(2)),
    damping: Number((b >= 0 ? (4 * Math.PI * (1 - b)) / d : (4 * Math.PI) / (d * (1 + b))).toFixed(2)),
  };
}

function useAutoPlayState(_ref: any, options?: { threshold?: number; defaultPlaying?: boolean }) {
  const [userStopped, setUserStopped] = useState(false);
  const [playing, setPlaying] = useState(options?.defaultPlaying ?? true);
  const active = playing && !userStopped;
  const yieldToUser = () => {
    setUserStopped(true);
    setPlaying(false);
  };
  const resumeAutoPlay = () => {
    setUserStopped(false);
    setPlaying(true);
  };
  return {
    inView: true,
    hasEntered: true,
    active,
    playing: active,
    setPlaying,
    yieldToUser,
    resumeAutoPlay,
  };
}

const AnimatePresence: React.FC<{ children?: React.ReactNode; [k: string]: any }> = ({ children }) => <>{children}</>;

const LayoutGroup: React.FC<{ children?: React.ReactNode; [k: string]: any }> = ({ children }) => <>{children}</>;

const Button: React.FC<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'amber' | 'danger' | 'sky';
  size?: 'xs' | 'sm' | 'md' | 'icon';
  disabled?: boolean;
  onClick?: (e?: any) => void;
  onPress?: (e?: any) => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  [k: string]: any;
}> = ({ variant = 'secondary', size = 'sm', disabled = false, onClick, onPress, className, style, children, ...rest }) => {
  const tw = __tw(className);
  const bg =
    variant === 'primary'
      ? tokens.colors.primary
      : variant === 'secondary'
        ? tokens.colors.surface
        : variant === 'amber'
          ? tokens.colors.amberSoft
          : variant === 'danger'
            ? tokens.colors.redSoft
            : variant === 'sky'
              ? tokens.colors.blueSoft
              : 'transparent';
  const fg =
    variant === 'primary'
      ? tokens.colors.onPrimary
      : variant === 'amber'
        ? tokens.colors.amberText
        : variant === 'danger'
          ? tokens.colors.redText
          : variant === 'sky'
            ? tokens.colors.blueText
            : variant === 'ghost'
              ? tokens.colors.fgMuted
              : tokens.colors.fg;
  const borderCol =
    variant === 'secondary'
      ? tokens.colors.hairlineStrong
      : variant === 'danger'
        ? tokens.colors.redBorder
        : variant === 'amber'
          ? 'rgba(217, 119, 6, 0.25)'
          : variant === 'sky'
            ? 'rgba(1, 144, 254, 0.24)'
            : 'transparent';
  const h = size === 'xs' ? 26 : size === 'md' ? 34 : 30;
  const px = size === 'icon' ? 0 : size === 'xs' ? 8 : size === 'md' ? 12 : 10;
  const fontSize = size === 'xs' ? 11 : 12;

  return (
    <__RnColorCtx.Provider value={fg}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={rest['aria-label']}
        disabled={disabled}
        onPress={(e) => {
          onPress?.(e);
          onClick?.(__synthRnEvent(e));
        }}
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            height: h,
            ...(size === 'icon' ? { width: h } : { paddingHorizontal: px }),
            borderRadius: size === 'xs' ? 6 : tokens.radii.control,
            backgroundColor: bg,
            borderWidth: borderCol === 'transparent' ? 0 : tokens.border.hairline,
            borderColor: borderCol,
            opacity: disabled ? 0.42 : 1,
          },
          tw.viewStyle,
          style,
        ]}
      >
        {__rnTextWrap(children, [{ fontSize, fontWeight: '500', color: fg }, tw.textStyle])}
      </Pressable>
    </__RnColorCtx.Provider>
  );
};

const AnimatedCount: React.FC<{
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  __inheritCls?: string | Array<string | undefined | false | null>;
}> = ({ value, decimals, prefix = '', suffix = '', className, __inheritCls }) => {
  const rolling = __useRollingNumber(value, 300);
  const inhTw = __inheritCls ? __tw(__inheritCls) : null;
  const tw = __tw(className);
  const fracDigits = decimals !== undefined ? decimals : (() => {
    if (!Number.isFinite(value) || Number.isInteger(value)) return 0;
    const parts = String(value).split('.');
    return parts[1] ? Math.min(4, parts[1].length) : 0;
  })();
  const sample = fracDigits === 0 ? Math.round(rolling) : Number(rolling.toFixed(fracDigits));
  const formatted = Number.isFinite(sample)
    ? sample.toLocaleString('en-US', {
        minimumFractionDigits: fracDigits,
        maximumFractionDigits: fracDigits,
      })
    : String(value);
  return (
    <Text
      style={[
        tokens.typography.tabular,
        { color: tokens.colors.fgStrong },
        inhTw ? inhTw.textStyle : null,
        tw.textStyle,
      ]}
    >
      {prefix}{formatted}{suffix}
    </Text>
  );
};

const AnimatedCost: React.FC<{
  value: number;
  decimals?: number;
  className?: string;
  __inheritCls?: string | Array<string | undefined | false | null>;
}> = ({ value, decimals = 2, className, __inheritCls }) => {
  const rolling = __useRollingNumber(value, 300);
  const inhTw = __inheritCls ? __tw(__inheritCls) : null;
  const tw = __tw(className);
  const formatted = Number.isFinite(rolling)
    ? '$' +
      Number(rolling).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : '$0.00';
  return (
    <Text
      style={[
        tokens.typography.tabular,
        { color: tokens.colors.fgStrong },
        inhTw ? inhTw.textStyle : null,
        tw.textStyle,
      ]}
    >
      {formatted}
    </Text>
  );
};

const BlurSwapLabel: React.FC<{
  text: string;
  shimmer?: boolean;
  className?: string;
  __inheritCls?: string | Array<string | undefined | false | null>;
}> = ({ text, shimmer = false, className, __inheritCls }) => {
  const ctxColor = React.useContext(__RnColorCtx);
  const [current, setCurrent] = useState<string>(text);
  const [prev, setPrev] = useState<string | null>(null);
  const swapProgress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (text === current) return undefined;
    setPrev(current);
    setCurrent(text);
    swapProgress.setValue(0);
    const anim = Animated.timing(swapProgress, {
      toValue: 1,
      duration: 240,
      easing: tokens.easings.silky,
      useNativeDriver: true,
    });
    anim.start(({ finished }) => {
      if (finished) setPrev(null);
    });
    return () => anim.stop();
  }, [text, current, swapProgress]);

  const inhTw = __inheritCls ? __tw(__inheritCls) : null;
  const tw = __tw(className);
  const enterTranslateY = swapProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [5, 0],
  });
  const exitOpacity = swapProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  const exitTranslateY = swapProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
  });
  const baseColor =
    shimmer
      ? tokens.colors.blueText
      : ctxColor && ctxColor !== tokens.colors.fg
        ? ctxColor
        : tokens.colors.fgMuted;
  const resolvedTextStyle: StyleProp<TextStyle> = [
    { fontSize: 11.5, color: baseColor },
    inhTw ? inhTw.textStyle : null,
    tw.textStyle,
    shimmer ? { color: tokens.colors.blueText } : null,
  ];

  return (
    <View style={[{ position: 'relative', overflow: 'hidden', justifyContent: 'center' }, tw.viewStyle]}>
      <Animated.View style={{ opacity: swapProgress, transform: [{ translateY: enterTranslateY }] }}>
        <Text numberOfLines={1} style={resolvedTextStyle}>
          {current}
        </Text>
      </Animated.View>
      {prev !== null ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              justifyContent: 'center',
              opacity: exitOpacity,
              transform: [{ translateY: exitTranslateY }],
            },
          ]}
        >
          <Text numberOfLines={1} style={resolvedTextStyle}>
            {prev}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
};

const SpringSwitch: React.FC<{
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  'aria-label'?: string;
}> = ({ checked, onCheckedChange, 'aria-label': ariaLabel }) => (
  <Pressable
    accessibilityRole="switch"
    accessibilityLabel={ariaLabel}
    onPress={() => {
      animateLayout(180);
      onCheckedChange(!checked);
    }}
    style={{
      width: 35,
      height: 20,
      borderRadius: 999,
      padding: 2,
      backgroundColor: checked ? tokens.colors.blue : 'rgba(228, 228, 231, 0.92)',
      justifyContent: 'center',
      alignItems: checked ? 'flex-end' : 'flex-start',
    }}
  >
    <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: '#ffffff' }} />
  </Pressable>
);

const DrawCheckCircle: React.FC<{ checked: boolean; size?: number; className?: string }> = ({ checked, size = 16 }) => (
  <CheckCircle checked={checked} size={size} />
);

/* --------------------------------------------------------------------------
 * Component Implementation (1:1 Lowered from TypeScript AST)
 * ------------------------------------------------------------------------ */

interface StepMeta {
  index: number;
  id: string;
  label: string;
  phaseTitle: string;
}

const STEPS: StepMeta[] = [
  { index: 0, id: 'target', label: 'Target', phaseTitle: 'Configure runtime target' },
  { index: 1, id: 'guardrails', label: 'Guardrails', phaseTitle: 'Set execution guardrails' },
  { index: 2, id: 'review', label: 'Review', phaseTitle: 'Verify release manifest' },
  { index: 3, id: 'live', label: 'Live', phaseTitle: 'Deployment healthy' },
];

type EnvOption = 'Staging' | 'Canary 10%' | 'Production';

type RegionOption = 'us-east-1' | 'eu-west-1' | 'ap-northeast-1';

type ModelOption = 'Claude Sonnet 4.5' | 'GPT-4.1' | 'o3-mini';

interface DeployConfig {
  env: EnvOption;
  region: RegionOption;
  model: ModelOption;
  requireApproval: boolean;
  sandboxNetwork: boolean;
  autoRollback: boolean;
  spendCap: number;
}

const INITIAL_CONFIG: DeployConfig = {
  env: 'Canary 10%',
  region: 'us-east-1',
  model: 'Claude Sonnet 4.5',
  requireApproval: true,
  sandboxNetwork: true,
  autoRollback: true,
  spendCap: 15,
};

const STEP_SPRING = perceptualSpring(0.46, 0);

const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 28 : -28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: STEP_SPRING,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -22 : 22,
    opacity: 0,
    transition: { duration: 0.18, ease: EASE_OUT_FAST },
  }),
};

export const SegmentedFlowStepper: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const wrapRef = __createRnRefHook(null);
  const { active, yieldToUser } = useAutoPlayState(wrapRef);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [config, setConfig] = useState<DeployConfig>(INITIAL_CONFIG);

  useEffect(() => {
    if (!active) return;

    const delay = step === STEPS.length - 1 ? 3600 : 2600;
    const timer = setTimeout(() => {
      if (step === STEPS.length - 1) {
        setDirection(-1);
        setStep(0);
      } else {
        setDirection(1);
        setStep((s) => s + 1);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [active, step]);

  const goTo = (nextStep: number) => {
    if (nextStep === step || nextStep < 0 || nextStep >= STEPS.length) return;
    setDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };

  const handleReset = () => {
    setDirection(-1);
    setStep(0);
    setConfig(INITIAL_CONFIG);
  };

  const enabledGuardrails = [
    config.requireApproval && 'Human approval',
    config.sandboxNetwork && 'Network sandbox',
    config.autoRollback && 'Auto-rollback',
  ].filter(Boolean) as string[];

  const activeStep = STEPS[step];

  return (
    <LayoutGroup id={`segmented-flow-stepper-${uid}`}><View ref={(el) => wrapRef.__bindHost?.(el)} onLayout={(e) => { wrapRef.__w = e.nativeEvent.layout.width; wrapRef.__h = e.nativeEvent.layout.height; wrapRef.__onLayout?.(e); }} onStartShouldSetResponder={() => true} onResponderGrant={(e) => __callRnHandler(yieldToUser, __synthRnEvent(e, wrapRef.current))} style={__tw(cn('surface-frame flex flex-col p-5', className)).viewStyle}><View style={__tw("mb-4 flex flex-wrap items-center justify-between gap-2").viewStyle}><View style={__tw("flex min-w-0 items-center gap-2").viewStyle}><Rocket className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" __inheritCls={cn('surface-frame flex flex-col p-5', className)} />
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]"])}>
              Deploy Flow
            </Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[var(--fg-subtle)]"])}>·</Text>
<BlurSwapLabel text={activeStep.phaseTitle} className="text-[11.5px] text-[var(--fg-muted)]" __inheritCls={cn('surface-frame flex flex-col p-5', className)} /></View>
<View style={__tw("flex items-center gap-2").viewStyle}><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "font-mono-num text-[11px] text-[var(--fg-subtle)]"])}>
              Step {step + 1} / {STEPS.length}
            </Text>
{(Boolean(step > 0) && <Button size="xs" variant="ghost" onClick={handleReset}><RotateCcw className="h-3 w-3" __inheritCls={cn('surface-frame flex flex-col p-5', className)} />
<Text style={__twText("text-[12px] font-medium")}>Reset</Text></Button>)}</View></View>
<__RnGrid cols={4} classStr={"mb-3.5 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]"}>{STEPS.map((s) => {
            const isActive = step === s.index;
            const isCompleted = step > s.index;
            const isReachable = s.index <= step || (step === 2 && s.index === 3);

            return (
              <Pressable key={s.id} accessibilityRole="button" disabled={Boolean(!isReachable && s.index > step + 1)} onPress={(e) => __callRnHandler(() => {
                  if (s.index <= step) goTo(s.index);
                }, __synthRnEvent(e))} style={__tw(cn(
                  'relative z-10 flex items-center justify-center gap-1.5 rounded-[7px] px-2 py-1.5 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  s.index <= step ? 'cursor-pointer' : 'cursor-default',
                  isActive
                    ? 'text-[var(--fg)]'
                    : isCompleted
                      ? 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                )).viewStyle}>{(Boolean(isActive) && <View style={__tw("absolute inset-0 -z-10 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]").viewStyle} />)}
{(isCompleted ? <DrawCheckCircle checked size={15} /> : <View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw(cn(
                      'font-mono-num flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full text-[9.5px] transition-colors duration-150',
                      isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )).viewStyle]}><Text style={__twText([cn('surface-frame flex flex-col p-5', className), cn(
                      'font-mono-num flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full text-[9.5px] transition-colors duration-150',
                      isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )])}>{s.index + 1}</Text></View>)}
<View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("hidden truncate sm:inline").viewStyle]}>{__rnTextWrap(s.label, __twText([cn('surface-frame flex flex-col p-5', className), "hidden truncate sm:inline"]))}</View></Pressable>
            );
          })}</__RnGrid>
<View style={__tw("relative min-h-[212px] overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] p-4 shadow-[var(--shadow-hairline)]").viewStyle}><AnimatePresence mode="wait" initial={false} custom={direction}>{(Boolean(step === 0) && <View key={"step-target"} style={__tw("space-y-3.5", undefined, __resolveRnMotionAnim("center", SLIDE_VARIANTS, direction)).viewStyle}><View><View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]").viewStyle]}><Server className="h-3 w-3 text-[var(--fg-subtle)]" __inheritCls={[cn('surface-frame flex flex-col p-5', className), "mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"]} />
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"])}>Deployment Environment</Text></View>
<__RnGrid cols={3} classStr={"grid grid-cols-3 gap-1.5"}>{(['Staging', 'Canary 10%', 'Production'] as EnvOption[]).map((env) => (
                      <Pressable key={env} accessibilityRole="button" onPress={(e) => __callRnHandler(() => setConfig((c) => ({ ...c, env })), __synthRnEvent(e))} style={__tw(cn(
                          'cursor-pointer rounded-[8px] px-2.5 py-2 text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          config.env === env
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )).viewStyle}>{__rnTextWrap(env, __twText([cn('surface-frame flex flex-col p-5', className), cn(
                          'cursor-pointer rounded-[8px] px-2.5 py-2 text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          config.env === env
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )]))}</Pressable>
                    ))}</__RnGrid></View>
<__RnGrid cols={2} classStr={"grid grid-cols-1 gap-3 border-t border-[var(--hairline)] pt-3 sm:grid-cols-2"}><View><View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]").viewStyle]}><Globe className="h-3 w-3 text-[var(--fg-subtle)]" __inheritCls={[cn('surface-frame flex flex-col p-5', className), "mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"]} />
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"])}>Region</Text></View>
<View style={__tw("flex flex-wrap gap-1.5").viewStyle}>{(['us-east-1', 'eu-west-1', 'ap-northeast-1'] as RegionOption[]).map(
                        (region) => (
                          <Pressable key={region} accessibilityRole="button" onPress={(e) => __callRnHandler(() => setConfig((c) => ({ ...c, region })), __synthRnEvent(e))} style={__tw(cn(
                              'font-mono-code cursor-pointer rounded-[6px] px-2 py-1 text-[11px] transition-[background-color,color] duration-150',
                              config.region === region
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )).viewStyle}>{__rnTextWrap(region, __twText([cn('surface-frame flex flex-col p-5', className), cn(
                              'font-mono-code cursor-pointer rounded-[6px] px-2 py-1 text-[11px] transition-[background-color,color] duration-150',
                              config.region === region
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )]))}</Pressable>
                        )
                      )}</View></View>
<View><View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]").viewStyle]}><Cpu className="h-3 w-3 text-[var(--fg-subtle)]" __inheritCls={[cn('surface-frame flex flex-col p-5', className), "mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"]} />
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"])}>Agent Model</Text></View>
<View style={__tw("flex flex-wrap gap-1.5").viewStyle}>{(['Claude Sonnet 4.5', 'GPT-4.1', 'o3-mini'] as ModelOption[]).map(
                        (model) => (
                          <Pressable key={model} accessibilityRole="button" onPress={(e) => __callRnHandler(() => setConfig((c) => ({ ...c, model })), __synthRnEvent(e))} style={__tw(cn(
                              'cursor-pointer rounded-[6px] px-2 py-1 text-[11px] font-medium transition-[background-color,color] duration-150',
                              config.model === model
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )).viewStyle}>{__rnTextWrap(model, __twText([cn('surface-frame flex flex-col p-5', className), cn(
                              'cursor-pointer rounded-[6px] px-2 py-1 text-[11px] font-medium transition-[background-color,color] duration-150',
                              config.model === model
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )]))}</Pressable>
                        )
                      )}</View></View></__RnGrid></View>)}
{(Boolean(step === 1) && <View key={"step-guardrails"} style={__tw("divide-y divide-[var(--hairline)]", undefined, __resolveRnMotionAnim("center", SLIDE_VARIANTS, direction)).viewStyle}><View style={__tw("flex items-center justify-between gap-3 pb-2.5").viewStyle}><View><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[12px] font-medium text-[var(--fg)]"])}>
                      Require human approval for writes
                    </Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[11px] text-[var(--fg-subtle)]"])}>
                      Pause before PR merges or schema changes
                    </Text></View>
<SpringSwitch checked={config.requireApproval} onCheckedChange={(v) => setConfig((c) => ({ ...c, requireApproval: v }))} aria-label="Require human approval for writes" /></View>
<View style={__tw("flex items-center justify-between gap-3 py-2.5").viewStyle}><View><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[12px] font-medium text-[var(--fg)]"])}>
                      Sandbox outbound egress
                    </Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[11px] text-[var(--fg-subtle)]"])}>
                      Allowlisted API hosts &amp; read-only replicas
                    </Text></View>
<SpringSwitch checked={config.sandboxNetwork} onCheckedChange={(v) => setConfig((c) => ({ ...c, sandboxNetwork: v }))} aria-label="Sandbox outbound egress" /></View>
<View style={__tw("flex items-center justify-between gap-3 py-2.5").viewStyle}><View><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[12px] font-medium text-[var(--fg)]"])}>
                      Auto-rollback on error spike
                    </Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[11px] text-[var(--fg-subtle)]"])}>
                      Revert deployment if failure rate exceeds 1%
                    </Text></View>
<SpringSwitch checked={config.autoRollback} onCheckedChange={(v) => setConfig((c) => ({ ...c, autoRollback: v }))} aria-label="Auto-rollback on error spike" /></View>
<View style={__tw("flex items-center justify-between pt-2.5").viewStyle}><View style={__tw("flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)]").viewStyle}><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)]"])}>Hourly spend cap</Text>
<AnimatedCost value={config.spendCap} className="font-medium text-[var(--fg)]" __inheritCls={[cn('surface-frame flex flex-col p-5', className), "flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)]"]} /></View>
<View style={__tw("flex items-center gap-1").viewStyle}>{[5, 15, 50].map((cap) => (
                      <Pressable key={cap} accessibilityRole="button" onPress={(e) => __callRnHandler(() => setConfig((c) => ({ ...c, spendCap: cap })), __synthRnEvent(e))} style={__tw(cn(
                          'font-mono-num cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
                          config.spendCap === cap
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                        )).viewStyle}><Text style={__twText([cn('surface-frame flex flex-col p-5', className), cn(
                          'font-mono-num cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
                          config.spendCap === cap
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                        )])}>$</Text>
{__rnTextWrap(cap, __twText([cn('surface-frame flex flex-col p-5', className), cn(
                          'font-mono-num cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
                          config.spendCap === cap
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                        )]))}</Pressable>
                    ))}</View></View></View>)}
{(Boolean(step === 2) && <View key={"step-review"} style={__tw("space-y-3", undefined, __resolveRnMotionAnim("center", SLIDE_VARIANTS, direction)).viewStyle}><View style={__tw("flex items-center justify-between border-b border-[var(--hairline)] pb-2").viewStyle}><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[12px] font-medium text-[var(--fg)]"])}>
                    Deployment Manifest
                  </Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "font-mono-code text-[11px] text-[var(--fg-subtle)]"])}>
                    rev · 4a9c2e
                  </Text></View>
<__RnGrid cols={2} classStr={"grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]"}><View><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "text-[var(--fg-subtle)]"])}>Environment</Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "mt-0.5 font-medium text-[var(--fg)]"])}>{config.env}</Text></View>
<View><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "text-[var(--fg-subtle)]"])}>Region</Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "font-mono-code mt-0.5 font-medium text-[var(--fg)]"])}>
                      {config.region}
                    </Text></View>
<View><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "text-[var(--fg-subtle)]"])}>Model</Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "mt-0.5 font-medium text-[var(--fg)]"])}>{config.model}</Text></View>
<View><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "text-[var(--fg-subtle)]"])}>Budget Cap</Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "mt-0.5 font-medium text-[var(--fg)]"])}>
                      <AnimatedCost value={config.spendCap} __inheritCls={[cn('surface-frame flex flex-col p-5', className), "grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]", "mt-0.5 font-medium text-[var(--fg)]"]} /> / hr
                    </Text></View></__RnGrid>
<View style={__tw("flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] pt-2.5").viewStyle}><ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" __inheritCls={cn('surface-frame flex flex-col p-5', className)} />
{(enabledGuardrails.length > 0 ? enabledGuardrails.map((g) => (
                      <View key={g} style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]").viewStyle]}>{__rnTextWrap(g, __twText([cn('surface-frame flex flex-col p-5', className), "rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"]))}</View>
                    )) : <Text style={__twText([cn('surface-frame flex flex-col p-5', className), "text-[11px] text-amber-600 dark:text-amber-400"])}>
                      No guardrails enabled
                    </Text>)}</View></View>)}
{(Boolean(step === 3) && <View key={"step-live"} style={__tw("flex min-h-[180px] flex-col items-center justify-center text-center", undefined, __resolveRnMotionAnim("center", SLIDE_VARIANTS, direction)).viewStyle}><DrawCheckCircle checked size={30} />
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-2.5 text-[13.5px] font-medium tracking-[-0.01em] text-[var(--fg)]"], undefined, "strong")}>
                  Agent live in {config.env}
                </Text>
<View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]").viewStyle]}><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]"])}>Serving </Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]", "text-[var(--fg-muted)]"])}>{config.model}</Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]"])}> in{' '}</Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]", "font-mono-code text-[var(--fg-muted)]"])}>{config.region}</Text>
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]"])}>{' '}with </Text>
{__rnTextWrap(enabledGuardrails.length, __twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]"]))}
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]"])}> active guardrails.</Text></View>
<View style={__tw("mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]").viewStyle}><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left"])}>
                    <Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left", "block text-[10.5px] text-[var(--fg-subtle)]"])}>Workers</Text>
                    <AnimatedCount value={4} className="font-medium text-[var(--fg)]" __inheritCls={[cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left"]} />
                  </Text>
<View style={__tw("h-5 w-px bg-[var(--hairline)]").viewStyle} />
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left"])}>
                    <Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left", "block text-[10.5px] text-[var(--fg-subtle)]"])}>Latency</Text>
                    <AnimatedCount value={38} suffix="ms" className="font-medium text-[var(--fg)]" __inheritCls={[cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left"]} />
                  </Text>
<View style={__tw("h-5 w-px bg-[var(--hairline)]").viewStyle} />
<Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left"])}>
                    <Text style={__twText([cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left", "block text-[10.5px] text-[var(--fg-subtle)]"])}>Spend Cap</Text>
                    <AnimatedCost value={config.spendCap} className="font-medium text-[var(--fg)]" __inheritCls={[cn('surface-frame flex flex-col p-5', className), "flex min-h-[180px] flex-col items-center justify-center text-center", "mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]", "text-left"]} />
                  </Text></View></View>)}</AnimatePresence></View>
<View style={__tw("mt-3.5 flex items-center justify-between").viewStyle}>{(step < 3 ? <><Button size="sm" variant="ghost" disabled={step === 0} onClick={() => goTo(step - 1)}><ArrowLeft className="h-3.5 w-3.5" __inheritCls={cn('surface-frame flex flex-col p-5', className)} />
<Text style={__twText("text-[12px] font-medium")}>Back</Text></Button>
<Button size="sm" variant="primary" onClick={() => goTo(step + 1)}>{(step === 2 ? <><Check className="h-3.5 w-3.5" __inheritCls={cn('surface-frame flex flex-col p-5', className)} />
<Text>Deploy Agent</Text></> : <><Text>Next</Text>
<ArrowRight className="h-3.5 w-3.5" __inheritCls={cn('surface-frame flex flex-col p-5', className)} /></>)}</Button></> : <><Text style={__twText([cn('surface-frame flex flex-col p-5', className), "font-mono-code text-[11px] text-[var(--fg-subtle)]"])}>
                dep_9f4a2c · healthy
              </Text>
<Button size="sm" variant="secondary" onClick={handleReset}><RotateCcw className="h-3 w-3" __inheritCls={cn('surface-frame flex flex-col p-5', className)} />
<Text style={__twText("text-[12px] font-medium")}>New Deployment</Text></Button></>)}</View></View></LayoutGroup>
  );
};

export default SegmentedFlowStepper;
