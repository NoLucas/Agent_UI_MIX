import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from '@radix-ui/react-slot';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { motion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { Check, Copy } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../lib/utils';

/* ============================================================================
 * Button — tactile 0.985 press (subtle, never bouncy), CVA variants
 * ========================================================================== */

export const buttonVariants = cva(
  'touch-target inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] text-[12px] font-medium transition-[background-color,color,box-shadow,transform] duration-120 ease-[cubic-bezier(0.22,1,0.36,1)] select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 active:scale-[0.975] disabled:pointer-events-none disabled:opacity-40 cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-zinc-900 text-white shadow-[0_1px_1px_rgba(0,0,0,0.12)] hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white',
        secondary:
          'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]',
        ghost:
          'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]',
        amber:
          'bg-amber-50/80 text-amber-800 shadow-[inset_0_0_0_1px_rgba(217,119,6,0.2)] hover:bg-amber-100/75 dark:bg-amber-500/10 dark:text-amber-300 dark:shadow-[inset_0_0_0_1px_rgba(251,191,36,0.22)] dark:hover:bg-amber-500/18',
        danger:
          'bg-rose-50/80 text-rose-700 shadow-[inset_0_0_0_1px_rgba(225,29,72,0.18)] hover:bg-rose-100/75 dark:bg-rose-500/10 dark:text-rose-300 dark:shadow-[inset_0_0_0_1px_rgba(251,113,133,0.22)] dark:hover:bg-rose-500/18',
        sky:
          'bg-sky-50/85 text-sky-700 shadow-[inset_0_0_0_1px_rgba(14,165,233,0.2)] hover:bg-sky-100/75 dark:bg-sky-500/12 dark:text-sky-300 dark:shadow-[inset_0_0_0_1px_rgba(56,189,248,0.24)] dark:hover:bg-sky-500/20',
      },
      size: {
        xs: 'h-6 px-2 text-[11px] rounded-[6px]',
        sm: 'h-7 px-2.5 text-[11.5px] rounded-[7px]',
        md: 'h-8 px-3 text-[12px] rounded-[8px]',
        icon: 'h-7 w-7 p-0 rounded-[7px]',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'sm',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        {...(!asChild ? { type: type ?? 'button' } : { type })}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

/* ============================================================================
 * Tooltip — Radix UI instant-group tooltip (quiet, fast fade)
 * ========================================================================== */

export const TooltipProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TooltipPrimitive.Provider delayDuration={240} skipDelayDuration={300}>
    {children}
  </TooltipPrimitive.Provider>
);

export const Tooltip: React.FC<{
  content: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
}> = ({ content, children, side = 'top' }) => (
  <TooltipPrimitive.Root>
    <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        side={side}
        sideOffset={6}
        style={{ boxShadow: 'var(--shadow-floating)' }}
        className="z-[90] rounded-[7px] bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950"
      >
        {content}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  </TooltipPrimitive.Root>
);

/* ============================================================================
 * Popover — Origin-Aware Radix Portal Popover
 * Scales cleanly out of the trigger using --radix-popover-content-transform-origin
 * ========================================================================== */

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = 'end', sideOffset = 6, children, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={12}
      className={cn('z-[80] outline-none', className)}
      style={{ transformOrigin: 'var(--radix-popover-content-transform-origin)' }}
      {...props}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.15, ease: EASE_OUT_FAST }}
        style={{
          transformOrigin: 'var(--radix-popover-content-transform-origin)',
          boxShadow: 'var(--shadow-floating)',
        }}
        className="w-[268px] rounded-[11px] bg-[var(--surface-elevated)] p-3.5 text-[var(--fg)]"
      >
        {children}
      </motion.div>
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
));
PopoverContent.displayName = 'PopoverContent';

/* ============================================================================
 * SpringSwitch — Radix Switch + critically damped thumb (zero overshoot)
 * ========================================================================== */

export const SpringSwitch: React.FC<{
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  'aria-label'?: string;
}> = ({ checked, onCheckedChange, 'aria-label': ariaLabel }) => (
  <SwitchPrimitive.Root
    checked={checked}
    onCheckedChange={onCheckedChange}
    aria-label={ariaLabel}
    className={cn(
      'relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
      checked
        ? 'bg-sky-500 justify-end shadow-[inset_0_0_0_0.5px_rgba(2,132,199,0.28)]'
        : 'bg-zinc-200/90 justify-start shadow-[inset_0_0_0_0.5px_rgba(15,23,42,0.1)] hover:bg-zinc-300/80 dark:bg-zinc-700'
    )}
  >
    <SwitchPrimitive.Thumb asChild>
      <motion.span
        layout
        transition={SPRING_CRISP}
        className="block h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.18)]"
      />
    </SwitchPrimitive.Thumb>
  </SwitchPrimitive.Root>
);

/* ============================================================================
 * Kbd — quiet Linear keycap
 * ========================================================================== */

export const Kbd: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <kbd
    className={cn(
      'font-mono-code inline-flex h-[18px] min-w-[20px] shrink-0 items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] font-medium leading-none tracking-tight text-[var(--fg-subtle)] shadow-[0_0_0_0.5px_var(--hairline)]',
      className
    )}
  >
    {children}
  </kbd>
);

/* ============================================================================
 * AnimatedCost & AnimatedCount — crisp $ formatting across all OS locales
 * ========================================================================== */

export const AnimatedCost: React.FC<{
  value: number;
  decimals?: number;
  className?: string;
}> = ({ value, decimals = 2, className }) => (
  <NumberFlow
    value={value}
    locales="en-US"
    format={{
      style: 'currency',
      currency: 'USD',
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }}
    transformTiming={{ duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
    spinTiming={{ duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
    className={cn('font-mono-num', className)}
  />
);

export const AnimatedCount: React.FC<{
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}> = ({ value, decimals, prefix, suffix, className }) => (
  <NumberFlow
    value={value}
    locales="en-US"
    prefix={prefix}
    suffix={suffix}
    format={
      decimals !== undefined
        ? {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          }
        : undefined
    }
    transformTiming={{ duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
    spinTiming={{ duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
    className={cn('font-mono-num', className)}
  />
);

/* ============================================================================
 * affectUI Craft Primitives
 * - RaySpinner:       8-ray optical spinner (calm fade sequence, zero spin)
 * - ShimmerText:      text-clipped highlight sweep for active thinking labels
 * - FixedSkeleton:    viewport-synchronized background-attachment:fixed shimmer
 * - FoldPanel:        zero-measure grid-template-rows: 0fr -> 1fr shadow-safe fold
 * - BlurSwapLabel:    translateY(±65%) + blur(3px) width-gliding phase switcher
 * - CopyMorphButton:  scale(0.6) + blur(2px) Copy <-> Check crossfade button
 * - DrawCheckCircle:  pathLength=1 self-drawing checkmark with micro pop
 * ========================================================================== */

export const RaySpinner: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 14, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    className={cn('ui-ray-spinner shrink-0', className)}
  >
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <line
        key={i}
        x1="8"
        y1="2.2"
        x2="8"
        y2="5.1"
        transform={`rotate(${i * 45} 8 8)`}
        style={{ animationDelay: `${(i - 8) * 100}ms` }}
      />
    ))}
  </svg>
);

export const ShimmerText: React.FC<{
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}> = ({ children, active = true, className }) => (
  <span className={cn(active ? 'ui-shimmer-text' : 'text-[var(--fg-muted)]', className)}>
    {children}
  </span>
);

export const FixedSkeleton: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className, style }) => (
  <span
    aria-hidden="true"
    style={style}
    className={cn('ui-shimmer-fixed block rounded-[6px]', className)}
  />
);

export const FoldPanel: React.FC<{
  open: boolean;
  calm?: boolean;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}> = ({ open, calm = false, children, className, innerClassName }) => (
  <div className={cn('ui-fold', calm && 'ui-fold-calm', className)} data-open={open ? 'true' : 'false'}>
    <div className={cn('ui-fold-inner', innerClassName)} aria-hidden={!open}>
      {children}
    </div>
  </div>
);

export const BlurSwapLabel: React.FC<{
  text: string;
  shimmer?: boolean;
  className?: string;
}> = ({ text, shimmer = false, className }) => {
  const [prev, setPrev] = useState<string | null>(null);
  const [current, setCurrent] = useState(text);
  const [swapping, setSwapping] = useState(false);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const measureRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (text === current) return;
    setPrev(current);
    setCurrent(text);
    setSwapping(true);
    const t = window.setTimeout(() => {
      setPrev(null);
      setSwapping(false);
    }, 300);
    return () => window.clearTimeout(t);
  }, [text, current]);

  useLayoutEffect(() => {
    if (!swapping) {
      setWidth(undefined);
      return;
    }
    if (measureRef.current) {
      const measured = Math.max(
        measureRef.current.scrollWidth,
        measureRef.current.offsetWidth,
        Math.ceil(measureRef.current.getBoundingClientRect().width)
      );
      setWidth(measured);
    }
  }, [current, swapping]);

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center align-middle leading-[1.35]',
        className
      )}
    >
      <span
        className={cn(
          'relative inline-flex max-w-full items-center py-[1px] -my-[1px] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          swapping && 'overflow-hidden'
        )}
        style={{ width: swapping && width ? `${width + 2}px` : undefined }}
      >
        <span
          ref={measureRef}
          key={current}
          className={cn(
            'inline-block whitespace-nowrap',
            swapping && 'ui-blur-roll-in',
            shimmer && 'ui-shimmer-text'
          )}
        >
          {current}
        </span>
        {prev && (
          <span
            aria-hidden="true"
            className="ui-blur-roll-out pointer-events-none absolute inset-0 inline-flex items-center whitespace-nowrap opacity-75"
          >
            {prev}
          </span>
        )}
      </span>
    </span>
  );
};

export const CopyMorphButton: React.FC<{
  text: string;
  label?: string;
  copiedLabel?: string;
  size?: 'xs' | 'sm';
  className?: string;
  onCopied?: () => void;
}> = ({ text, label, copiedLabel, size = 'xs', className, onCopied }) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard?.writeText(text)?.catch(() => {
        // ignore clipboard permission denials in sandboxed/headless contexts
      });
    } catch {
      // ignore synchronous clipboard errors
    }
    setCopied(true);
    onCopied?.();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied' : label ?? 'Copy'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[6px] text-[var(--fg-muted)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.97] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
        size === 'xs' ? 'h-6 px-1.5 text-[11px]' : 'h-7 px-2 text-[11.5px]',
        className
      )}
    >
      <span className="relative grid h-3.5 w-3.5 place-items-center">
        <Copy
          className="ui-copy-icon absolute h-3 w-3"
          data-hidden={copied ? 'true' : 'false'}
        />
        <Check
          className="ui-copy-icon absolute h-3 w-3 text-emerald-600 dark:text-emerald-400"
          data-hidden={copied ? 'false' : 'true'}
        />
      </span>
      {(label || copiedLabel) && (
        <span className="font-medium">
          {copied ? (copiedLabel ?? 'Copied') : label}
        </span>
      )}
    </button>
  );
};

export const DrawCheckCircle: React.FC<{
  checked: boolean;
  size?: number;
  className?: string;
}> = ({ checked, size = 16, className }) => (
  <span
    data-checked={checked ? 'true' : 'false'}
    style={{ width: size, height: size }}
    className={cn(
      'ui-check-circle relative inline-grid shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
      checked
        ? 'bg-[var(--chart-blue)] shadow-none'
        : 'bg-transparent shadow-[inset_0_0_0_1px_var(--hairline-strong)]',
      className
    )}
  >
    <svg
      viewBox="0 0 24 24"
      width={Math.round(size * 0.72)}
      height={Math.round(size * 0.72)}
      fill="none"
      stroke="#ffffff"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path className="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength={1} />
    </svg>
  </span>
);
