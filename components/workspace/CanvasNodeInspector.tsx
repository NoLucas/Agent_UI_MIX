import React, { useRef, useState } from 'react';
import {
  Maximize2,
  MoveHorizontal,
  RotateCcw,
  SlidersHorizontal,
  Square,
  SunMedium,
} from 'lucide-react';
import {
  cn,
  rubberBandClamp,
  useCriticallyDampedValue,
} from '../../foundations/lib/utils';
import { Button, SpringSwitch, Tooltip } from '../../foundations/components/ui/primitives';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';

interface InspectorState {
  radius: number;
  padding: number;
  opacity: number;
  scale: number;
}

const DEFAULTS: InspectorState = {
  radius: 16,
  padding: 10,
  opacity: 100,
  scale: 100,
};

interface ScrubControlSpec {
  key: keyof InspectorState;
  label: string;
  unit: string;
  min: number;
  max: number;
  pxPerUnit: number;
  Icon: React.ComponentType<{ className?: string }>;
}

const CONTROLS: ScrubControlSpec[] = [
  { key: 'radius', label: 'Radius', unit: 'px', min: 0, max: 28, pxPerUnit: 5, Icon: Square },
  {
    key: 'padding',
    label: 'Padding',
    unit: 'px',
    min: 8,
    max: 26,
    pxPerUnit: 6,
    Icon: MoveHorizontal,
  },
  {
    key: 'opacity',
    label: 'Opacity',
    unit: '%',
    min: 25,
    max: 100,
    pxPerUnit: 2.2,
    Icon: SunMedium,
  },
  { key: 'scale', label: 'Scale', unit: '%', min: 80, max: 115, pxPerUnit: 4, Icon: Maximize2 },
];

interface ScrubFieldProps {
  spec: ScrubControlSpec;
  value: number;
  defaultValue: number;
  onChange: (next: number) => void;
  onElasticChange: (elasticValue: number | null) => void;
}

const ScrubField: React.FC<ScrubFieldProps> = ({
  spec,
  value,
  defaultValue,
  onChange,
  onElasticChange,
}) => {
  const [scrubbing, setScrubbing] = useState(false);
  const [overshootPx, setOvershootPx] = useState(0);
  const originRef = useRef<{ x: number; startVal: number } | null>(null);
  const { Icon } = spec;

  const clamp = (n: number) => Math.max(spec.min, Math.min(spec.max, Math.round(n)));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    originRef.current = { x: e.clientX, startVal: value };
    setScrubbing(true);
    setOvershootPx(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!originRef.current) return;
    const dx = e.clientX - originRef.current.x;
    const precision = e.shiftKey ? 0.35 : 1;
    const raw = originRef.current.startVal + (dx / spec.pxPerUnit) * precision;
    const range = spec.max - spec.min;

    // Asymptotic iOS rubber-banding when scrubbing past min/max bounds
    const elastic = rubberBandClamp(raw, spec.min, spec.max, range * 0.36, 0.55);
    const overUnits = raw < spec.min ? raw - spec.min : raw > spec.max ? raw - spec.max : 0;
    const dampedNudge = rubberBandClamp(overUnits * spec.pxPerUnit, 0, 0, 10, 0.55);

    setOvershootPx(dampedNudge);
    onElasticChange(overUnits !== 0 ? elastic : null);
    onChange(clamp(raw));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (originRef.current) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      originRef.current = null;
      setScrubbing(false);
      setOvershootPx(0);
      onElasticChange(null);
    }
  };

  const pct = ((value - spec.min) / (spec.max - spec.min)) * 100;
  const smoothPct = useCriticallyDampedValue(pct, scrubbing ? 0.04 : 0.075, 0.05);
  const smoothNudge = useCriticallyDampedValue(overshootPx, scrubbing ? 0.035 : 0.06, 0.02);
  const isModified = value !== defaultValue;
  const atBoundaryTension = Math.abs(overshootPx) > 0.25;

  return (
    <div
      style={{
        transform:
          Math.abs(smoothNudge) > 0.03
            ? `translate3d(${smoothNudge.toFixed(2)}px, 0, 0)`
            : undefined,
      }}
      className={cn(
        'relative flex items-center justify-between gap-2 overflow-hidden rounded-[5px] px-2.5 py-1.5 transition-[background-color,box-shadow] duration-150 select-none will-change-transform',
        scrubbing
          ? atBoundaryTension
            ? 'bg-sky-500/[0.09] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.48)]'
            : 'bg-sky-500/[0.06] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.34)]'
          : 'bg-[var(--surface)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]'
      )}
    >
      {/* Critically damped fill track along bottom hairline */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left transition-colors duration-150',
          scrubbing ? 'bg-sky-500/75' : 'bg-zinc-400/25 dark:bg-zinc-500/30'
        )}
        style={{ width: `${smoothPct}%` }}
      />

      {/* Pointer-scrubbable label */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Scrub ${spec.label}`}
        aria-valuemin={spec.min}
        aria-valuemax={spec.max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={() => onChange(defaultValue)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 5 : 1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(clamp(value + step));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(clamp(value - step));
          }
        }}
        className="flex flex-1 cursor-ew-resize items-center gap-1.5 py-0.5 text-[11.5px] font-medium text-[var(--fg-muted)] outline-none focus-visible:text-[var(--fg)]"
      >
        <Icon
          className={cn(
            'h-3 w-3 shrink-0 transition-colors duration-150',
            scrubbing ? 'text-sky-500' : 'text-[var(--fg-subtle)]'
          )}
        />
        <span className={cn(scrubbing && 'text-[var(--fg)]')}>{spec.label}</span>
        {isModified && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sky-500/80" />}
      </div>

      {/* Direct editable numeric input */}
      <div className="flex items-center gap-0.5">
        <input
          type="number"
          min={spec.min}
          max={spec.max}
          value={value}
          aria-label={`${spec.label} value`}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed)) onChange(clamp(parsed));
          }}
          className="font-mono-num w-[38px] bg-transparent text-right text-[12px] font-medium text-[var(--fg)] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span className="font-mono-num w-[14px] text-[10.5px] text-[var(--fg-subtle)]">
          {spec.unit}
        </span>
      </div>
    </div>
  );
};

export const CanvasNodeInspector: React.FC<{ className?: string }> = ({ className }) => {
  const [values, setValues] = useState<InspectorState>(DEFAULTS);
  const [elasticPreview, setElasticPreview] = useState<Partial<InspectorState>>({});
  const [showGuides, setShowGuides] = useState(true);

  const hasElastic = Object.keys(elasticPreview).length > 0;
  const halfLife = hasElastic ? 0.045 : 0.075;

  const targetRadius = Math.max(0, elasticPreview.radius ?? values.radius);
  const targetPadding = Math.max(4, elasticPreview.padding ?? values.padding);
  const targetOpacity = Math.max(12, Math.min(100, elasticPreview.opacity ?? values.opacity)) / 100;
  const targetScale = (elasticPreview.scale ?? values.scale) / 100;

  // Frame-rate-independent critically damped spring across all live geometry properties
  const smoothRadius = useCriticallyDampedValue(targetRadius, halfLife, 0.02);
  const smoothPadding = useCriticallyDampedValue(targetPadding, halfLife, 0.02);
  const smoothOpacity = useCriticallyDampedValue(targetOpacity, halfLife, 0.002);
  const smoothScale = useCriticallyDampedValue(targetScale, halfLife, 0.002);

  const modifiedCount = (Object.keys(DEFAULTS) as (keyof InspectorState)[]).filter(
    (k) => values[k] !== DEFAULTS[k]
  ).length;

  const isDirty = modifiedCount > 0;
  // Concentric border-radius rule: Inner Radius = Outer Radius - Padding (min 4px)
  const innerRadius = Math.max(4, values.radius - values.padding);
  const smoothInnerRadius = Math.max(4, smoothRadius - smoothPadding);

  const updateField = (key: keyof InspectorState, next: number) => {
    setValues((prev) => ({ ...prev, [key]: next }));
  };

  const updateElastic = (key: keyof InspectorState, elastic: number | null) => {
    setElasticPreview((prev) => {
      if (elastic === null) {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: elastic };
    });
  };

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Canvas Node Inspector
          </span>
          {isDirty && (
            <span className="font-mono-num rounded-[5px] bg-sky-500/[0.09] px-1.5 py-0.5 text-[10.5px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400">
              {modifiedCount} edited
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--fg-subtle)] select-none">
            <span>Guides</span>
            <SpringSwitch
              checked={showGuides}
              onCheckedChange={setShowGuides}
              aria-label="Toggle measurement guides"
            />
          </label>

          <Tooltip content="Reset all properties to defaults">
            <Button
              size="xs"
              variant={isDirty ? 'secondary' : 'ghost'}
              disabled={!isDirty}
              onClick={() => {
                setValues(DEFAULTS);
                setElasticPreview({});
              }}
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          </Tooltip>
        </div>
      </div>

      {/* Split Live Canvas + Flat Inset Property Inspector (14px frame -> 8px inset -> 5px scrub field) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1fr]">
        {/* Live Mini Canvas Stage */}
        <div
          className="relative flex min-h-[212px] items-center justify-center overflow-hidden rounded-[8px] bg-[var(--surface-subtle)] p-6 shadow-[var(--shadow-hairline)]"
          style={{
            backgroundImage:
              'radial-gradient(circle, var(--hairline-strong) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }}
        >
          {/* Subtle top-left canvas coordinate badge */}
          <div className="font-mono-code pointer-events-none absolute top-2.5 left-2.5 rounded-[5px] bg-[var(--surface-elevated)]/90 px-1.5 py-0.5 text-[10px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] backdrop-blur-xs">
            node · billing-agent
          </div>

          {/* Live Preview Agent Card (elevated artifact floating on canvas) */}
          <div
            style={{
              transform: `scale(${smoothScale.toFixed(4)})`,
              opacity: smoothOpacity,
              borderRadius: `${smoothRadius.toFixed(2)}px`,
              padding: `${smoothPadding.toFixed(2)}px`,
              boxShadow: showGuides
                ? '0 0 0 1px rgba(14,165,233,0.42), var(--shadow-floating)'
                : 'var(--shadow-floating)',
            }}
            className="relative w-full max-w-[236px] bg-[var(--surface-elevated)] transition-[box-shadow] duration-150 will-change-transform"
          >
            {/* Optional Figma-style dimension callouts */}
            {showGuides && (
              <>
                <span className="font-mono-num pointer-events-none absolute -top-5 left-0 rounded-[4px] bg-sky-500/12 px-1.5 py-[1px] text-[9.5px] font-medium text-sky-600 dark:bg-sky-400/16 dark:text-sky-300">
                  r {values.radius}px · p {values.padding}px
                </span>
                <span className="font-mono-num pointer-events-none absolute right-0 -bottom-5 rounded-[4px] bg-[var(--surface-elevated)] px-1.5 py-[1px] text-[9.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]">
                  {(values.scale / 100).toFixed(2)}× · {values.opacity}%
                </span>
              </>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ToolBadgeCluster tools={['database', 'stripe']} size="xs" withTooltips={false} />
                <span className="text-[12px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                  Ledger Sync
                </span>
              </div>
              <StatusPill status="running" />
            </div>

            <div
              style={{ borderRadius: `${smoothInnerRadius.toFixed(2)}px` }}
              className="mt-2.5 bg-[var(--surface-subtle)] px-2.5 py-2 shadow-[var(--shadow-hairline)]"
            >
              <div className="text-[11px] leading-[1.4] text-[var(--fg-muted)]">
                Reconciling 142 Stripe invoices against Postgres ledger
              </div>
              <div className="font-mono-num mt-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]">
                <span>claude-sonnet-4</span>
                <span>$0.14</span>
              </div>
            </div>
          </div>
        </div>

        {/* Flat Surface-Inset Property Inspector Panel (zero nested card shadow) */}
        <div className="flex flex-col justify-between rounded-[8px] bg-[var(--surface-subtle)] p-3 shadow-[var(--shadow-hairline)]">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase">
                Geometry &amp; Surface
              </span>
              <span className="text-[10.5px] text-[var(--fg-subtle)]">Drag labels ↔</span>
            </div>

            <div className="flex flex-col gap-2">
              {CONTROLS.map((spec) => (
                <ScrubField
                  key={spec.key}
                  spec={spec}
                  value={values[spec.key]}
                  defaultValue={DEFAULTS[spec.key]}
                  onChange={(next) => updateField(spec.key, next)}
                  onElasticChange={(elastic) => updateElastic(spec.key, elastic)}
                />
              ))}
            </div>
          </div>

          {/* Quiet Concentric Hint Footer */}
          <div className="mt-3 flex items-center justify-between border-t border-[var(--hairline)] pt-2.5 text-[10.5px] text-[var(--fg-subtle)]">
            <span>Hold Shift for fine scrub</span>
            <span className="font-mono-num">inner r={innerRadius}px</span>
          </div>
        </div>
      </div>
    </div>
  );
};
