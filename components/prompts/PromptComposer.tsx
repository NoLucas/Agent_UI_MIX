import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Paperclip, ArrowUp, X, Cpu, AtSign, Slash, FileText } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import { FoldPanel, RaySpinner } from '../../foundations/components/ui/primitives';

const MODELS = ['Opus 5.5', 'Sonnet 5.5', 'GPT-6 Sui', 'Gemini 3.8 Pro'];
const MENTIONS = [
  { token: '@researcher', desc: 'Competitor & web research' },
  { token: '@coder', desc: 'Write & test code changes' },
  { token: '@reviewer', desc: 'Audit diffs & security' },
];

export const PromptComposer: React.FC<{ className?: string }> = ({ className }) => {
  const [value, setValue] = useState('');
  const [modelIdx, setModelIdx] = useState(0);
  const [attachments, setAttachments] = useState<string[]>(['pricing-spec.md', 'stripe-plans.json']);
  const [showMentions, setShowMentions] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastSent, setLastSent] = useState<string | null>(null);
  const sendTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (sendTimerRef.current !== null) {
        window.clearTimeout(sendTimerRef.current);
      }
    };
  }, []);

  const handleChange = (next: string) => {
    setValue(next);
    setShowMentions(next.endsWith('@') || next.endsWith('/'));
  };

  const insertToken = (token: string) => {
    setValue((prev) => {
      const cleaned = prev.replace(/[@/]$/, '');
      return `${cleaned}${token} `;
    });
    setShowMentions(false);
  };

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setShowMentions(false);
    if (sendTimerRef.current !== null) window.clearTimeout(sendTimerRef.current);
    sendTimerRef.current = window.setTimeout(() => {
      setLastSent(trimmed);
      setValue('');
      setSending(false);
      sendTimerRef.current = null;
    }, 850);
  };

  return (
    <LayoutGroup id="prompt-composer">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Prompt Composer
            </span>
          </div>
          <span className="text-[11px] text-[var(--fg-subtle)]">Type @ or click chips</span>
        </div>

        {/* Last Dispatched Echo — shadow-safe FoldPanel (zero height:'auto') */}
        <FoldPanel open={Boolean(lastSent)}>
          <div className="pb-2.5">
            <div className="surface-inset flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[12px]">
              <span className="truncate text-[var(--fg-muted)]">
                Sent to <strong className="font-medium text-[var(--fg)]">{MODELS[modelIdx]}</strong>
                : {lastSent}
              </span>
              <button
                type="button"
                onClick={() => setLastSent(null)}
                className="cursor-pointer rounded-[5px] p-0.5 text-[var(--fg-subtle)] transition-colors duration-150 hover:text-[var(--fg)]"
                aria-label="Clear"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        </FoldPanel>

        {/* Flat Inset Composer Shell */}
        <div className="surface-inset relative rounded-[10px] p-3 transition-[background-color,box-shadow] duration-150 focus-within:bg-[var(--surface)] focus-within:shadow-[0_0_0_1px_var(--aui-focus)]">
          {/* Mention Popover anchored cleanly above input */}
          <AnimatePresence>
            {showMentions && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.14, ease: EASE_OUT_FAST },
                }}
                exit={{ opacity: 0, y: 3, scale: 0.98, transition: { duration: 0.1 } }}
                className="absolute bottom-[calc(100%+8px)] left-0 z-20 w-[260px] rounded-[10px] bg-[var(--surface)] p-1.5"
                style={{ boxShadow: 'var(--shadow-floating)' }}
              >
                {MENTIONS.map((m) => (
                  <button
                    key={m.token}
                    type="button"
                    onClick={() => insertToken(m.token)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-[12px] transition-colors duration-150 hover:bg-[var(--surface-hover)]"
                  >
                    <span className="font-mono-code font-medium text-sky-600 dark:text-sky-400">
                      {m.token}
                    </span>
                    <span className="truncate text-[11px] text-[var(--fg-subtle)]">{m.desc}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Attached Context Chips (flat 5px chips, zero nested shadows) */}
          {attachments.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              <AnimatePresence initial={false}>
                {attachments.map((file) => (
                  <motion.span
                    key={file}
                    layout="position"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.12 } }}
                    transition={SPRING_CRISP}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)]"
                  >
                    <FileText className="h-3 w-3 text-[var(--fg-subtle)]" />
                    <span className="font-mono-code">{file}</span>
                    <button
                      type="button"
                      onClick={() => setAttachments((a) => a.filter((x) => x !== file))}
                      className="cursor-pointer rounded-[4px] p-0.5 text-[var(--fg-subtle)] transition-colors duration-150 hover:text-[var(--fg)]"
                      aria-label={`Remove ${file}`}
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Textarea */}
          <textarea
            rows={2}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask an agent, @mention a specialist, or /run a workflow..."
            className="w-full resize-none bg-transparent text-[13px] leading-relaxed text-[var(--fg)] placeholder:text-[var(--fg-subtle)] outline-none"
          />

          {/* Composer Toolbar */}
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowMentions((s) => !s)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                aria-label="Mention agent"
              >
                <AtSign className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = `context-${attachments.length + 1}.ts`;
                  setAttachments((a) => [...a, name]);
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                aria-label="Attach file"
              >
                <Paperclip className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertToken('/audit')}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                aria-label="Insert slash command"
              >
                <Slash className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModelIdx((i) => (i + 1) % MODELS.length)}
                className="cursor-pointer rounded-[7px] border border-[var(--hairline)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--fg-muted)] transition-colors duration-150 hover:text-[var(--fg)]"
              >
                {MODELS[modelIdx]}
              </button>

              <button
                type="button"
                onClick={handleSend}
                disabled={!value.trim() || sending}
                aria-label="Send prompt"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] bg-zinc-900 text-white transition-[opacity,transform,background-color] duration-150 hover:bg-zinc-800 active:scale-[0.96] disabled:opacity-35 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
              >
                {sending ? <RaySpinner size={13} /> : <ArrowUp className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
