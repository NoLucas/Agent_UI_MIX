import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { KeyRound, RotateCcw } from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  TRANSITION_ENTER,
  TRANSITION_EXIT,
} from '../../foundations/lib/utils';
import {
  Button,
  DrawCheckCircle,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

const CODE_LENGTH = 6;
const VALID_CODE = '424242';

type VerifyStatus = 'idle' | 'verifying' | 'error' | 'verified';

export const OtpVerificationInput: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [digits, setDigits] = useState<string[]>(() => Array(CODE_LENGTH).fill(''));
  const [status, setStatus] = useState<VerifyStatus>('idle');
  const [shakeCount, setShakeCount] = useState(0);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const verifyTimerRef = useRef<number | null>(null);
  const autofillTimersRef = useRef<number[]>([]);
  const focusRafRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    if (verifyTimerRef.current !== null) {
      window.clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = null;
    }
    autofillTimersRef.current.forEach((id) => window.clearTimeout(id));
    autofillTimersRef.current = [];
    if (focusRafRef.current) {
      window.cancelAnimationFrame(focusRafRef.current);
      focusRafRef.current = 0;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const verifyCode = useCallback(
    (code: string) => {
      clearTimers();
      setStatus('verifying');

      verifyTimerRef.current = window.setTimeout(() => {
        if (code === VALID_CODE) {
          setStatus('verified');
        } else {
          setStatus('error');
          setShakeCount((prev) => prev + 1);
          focusRafRef.current = window.requestAnimationFrame(() => {
            inputRefs.current[CODE_LENGTH - 1]?.focus();
            inputRefs.current[CODE_LENGTH - 1]?.select();
          });
        }
        verifyTimerRef.current = null;
      }, 280);
    },
    [clearTimers]
  );

  const commitDigits = useCallback(
    (next: string[], focusIdx?: number) => {
      setDigits(next);
      if (status === 'error') {
        setStatus('idle');
      }

      if (typeof focusIdx === 'number') {
        const clamped = Math.max(0, Math.min(CODE_LENGTH - 1, focusIdx));
        inputRefs.current[clamped]?.focus();
      }

      if (next.every((d) => d.length === 1)) {
        verifyCode(next.join(''));
      }
    },
    [status, verifyCode]
  );

  const handleChange = (index: number, raw: string) => {
    if (status === 'verifying' || status === 'verified') return;
    const numeric = raw.replace(/\D/g, '');
    if (!numeric) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      if (status === 'error') setStatus('idle');
      return;
    }

    const next = [...digits];
    if (numeric.length > 1) {
      const chars = numeric.slice(0, CODE_LENGTH - index).split('');
      chars.forEach((ch, offset) => {
        next[index + offset] = ch;
      });
      const nextFocus = Math.min(CODE_LENGTH - 1, index + chars.length);
      commitDigits(next, nextFocus);
      return;
    }

    next[index] = numeric;
    const nextFocus = index < CODE_LENGTH - 1 ? index + 1 : index;
    commitDigits(next, nextFocus);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (status === 'verifying' || status === 'verified') return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...digits];
      if (next[index] !== '') {
        next[index] = '';
        setDigits(next);
        if (status === 'error') setStatus('idle');
      } else if (index > 0) {
        next[index - 1] = '';
        setDigits(next);
        if (status === 'error') setStatus('idle');
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
      return;
    }

    if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
      return;
    }

    if (/^[0-9]$/.test(e.key) && digits[index] === e.key) {
      e.preventDefault();
      const nextFocus = index < CODE_LENGTH - 1 ? index + 1 : index;
      commitDigits([...digits], nextFocus);
    }
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    if (status === 'verifying' || status === 'verified') return;
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;

    const startIndex = pasted.length >= CODE_LENGTH ? 0 : index;
    const next = [...digits];
    const chars = pasted.slice(0, CODE_LENGTH - startIndex).split('');
    chars.forEach((ch, offset) => {
      next[startIndex + offset] = ch;
    });
    const lastIdx = Math.min(CODE_LENGTH - 1, startIndex + chars.length - 1);
    commitDigits(next, lastIdx);
  };

  const handleClear = () => {
    clearTimers();
    setDigits(Array(CODE_LENGTH).fill(''));
    setStatus('idle');
    focusRafRef.current = window.requestAnimationFrame(() => {
      inputRefs.current[0]?.focus();
    });
  };

  const handleDemoFill = () => {
    if (status === 'verifying' || status === 'verified') return;
    clearTimers();
    setStatus('idle');
    const empty = Array(CODE_LENGTH).fill('');
    setDigits(empty);

    VALID_CODE.split('').forEach((char, idx) => {
      const id = window.setTimeout(() => {
        setDigits((prev) => {
          const next = [...prev];
          next[idx] = char;
          return next;
        });
        inputRefs.current[idx]?.focus();
        if (idx === CODE_LENGTH - 1) {
          verifyCode(VALID_CODE);
        }
      }, idx * 45);
      autofillTimersRef.current.push(id);
    });
  };

  const hasAnyDigit = digits.some((d) => d !== '');

  return (
    <LayoutGroup id={`otp-verification-input-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRound className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Device Pairing Code
            </span>
          </div>

          <span className="font-mono-code rounded-full bg-[var(--surface-muted)] px-2 py-[2px] text-[10.5px] text-[var(--fg-subtle)]">
            runner-studio-01
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {status !== 'verified' ? (
            <motion.div
              key="entry"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
              exit={{ opacity: 0, y: -4, transition: TRANSITION_EXIT }}
              className="space-y-3"
            >
              <p className="text-[12px] leading-[1.45] text-[var(--fg-muted)]">
                Enter the 6-digit pairing code shown on your local agent daemon to authorize this device.
              </p>

              {/* 6-slot OTP row with gentle horizontal invalid shake */}
              <motion.div
                key={`otp-row-${shakeCount}`}
                animate={
                  shakeCount > 0 && status === 'error'
                    ? { x: [0, -7, 6, -4, 3, -1, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.36, ease: EASE_OUT_FAST }}
                className="flex items-center justify-center gap-1.5 py-1"
              >
                {digits.map((digit, idx) => (
                  <React.Fragment key={idx}>
                    {idx === 3 && (
                      <span
                        aria-hidden="true"
                        className="mx-0.5 h-[1.5px] w-2 rounded-full bg-[var(--hairline-strong)]"
                      />
                    )}
                    <input
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                      maxLength={1}
                      value={digit}
                      disabled={status === 'verifying'}
                      onChange={(e) => handleChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      onPaste={(e) => handlePaste(idx, e)}
                      onFocus={(e) => e.currentTarget.select()}
                      aria-label={`Pairing code digit ${idx + 1} of ${CODE_LENGTH}`}
                      className={cn(
                        'font-mono-num h-11 w-9.5 rounded-[8px] text-center text-[16px] font-medium transition-[background-color,box-shadow,color] duration-150 outline-none sm:w-10',
                        status === 'error'
                          ? 'bg-rose-500/[0.06] text-rose-700 shadow-[0_0_0_1px_rgba(225,29,72,0.38)] focus:shadow-[0_0_0_1.5px_rgba(225,29,72,0.55),0_0_0_3px_rgba(225,29,72,0.12)] dark:bg-rose-500/12 dark:text-rose-300'
                          : digit
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline-strong)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'
                            : 'bg-[var(--surface-subtle)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'
                      )}
                    />
                  </React.Fragment>
                ))}
              </motion.div>

              {/* Status & quiet demo code hint */}
              <div className="flex min-h-[22px] items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11px]">
                <AnimatePresence mode="wait" initial={false}>
                  {status === 'verifying' ? (
                    <motion.span
                      key="verifying"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.14 } }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400"
                    >
                      <RaySpinner size={12} />
                      <ShimmerText active>Verifying handshake…</ShimmerText>
                    </motion.span>
                  ) : status === 'error' ? (
                    <motion.span
                      key="error"
                      initial={{ opacity: 0, y: 2 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.14, ease: EASE_OUT_FAST },
                      }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="font-medium text-rose-600 dark:text-rose-400"
                    >
                      Invalid code — expected{' '}
                      <span className="font-mono-num">{VALID_CODE}</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.14 } }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="text-[var(--fg-subtle)]"
                    >
                      Demo code:{' '}
                      <button
                        type="button"
                        onClick={handleDemoFill}
                        className="font-mono-num cursor-pointer rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
                      >
                        {VALID_CODE}
                      </button>
                    </motion.span>
                  )}
                </AnimatePresence>

                {hasAnyDigit && status !== 'verifying' && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="cursor-pointer text-[11px] font-medium text-[var(--fg-subtle)] transition-colors hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 rounded-[4px]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="verified"
              initial={{ opacity: 0, scale: 0.985, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: TRANSITION_ENTER }}
              exit={{ opacity: 0, y: -4, transition: TRANSITION_EXIT }}
              className="relative flex flex-col items-center overflow-hidden rounded-[9px] bg-emerald-500/[0.06] px-4 py-5 text-center ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]"
            >
              <span className="ui-bar-shine pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-emerald-500/40" />
              <DrawCheckCircle
                checked
                size={34}
                className="mb-2.5 !bg-emerald-600 dark:!bg-emerald-500"
              />
              <div className="text-[13px] font-medium text-emerald-800 dark:text-emerald-200">
                Device paired securely
              </div>
              <div className="font-mono-code mt-0.5 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                code 424-242 · mTLS session active
              </div>
              <Button
                size="xs"
                variant="secondary"
                onClick={handleClear}
                className="mt-3.5"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                Pair another
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
};
