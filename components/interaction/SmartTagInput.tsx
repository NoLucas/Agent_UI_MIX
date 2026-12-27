import React, { useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Plus, RotateCcw, Tag, X } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import { AnimatedCount, BlurSwapLabel, Button, Kbd } from '../../foundations/components/ui/primitives';

interface CapabilityTag {
  id: string;
  label: string;
  dot: string;
}

const SUGGESTION_POOL: CapabilityTag[] = [
  { id: 'web.search', label: 'web.search', dot: 'bg-sky-500' },
  { id: 'code.exec', label: 'code.exec', dot: 'bg-violet-500' },
  { id: 'fs.read', label: 'fs.read', dot: 'bg-emerald-500' },
  { id: 'git.commit', label: 'git.commit', dot: 'bg-zinc-500' },
  { id: 'sql.readonly', label: 'sql.readonly', dot: 'bg-cyan-500' },
  { id: 'browser.dom', label: 'browser.dom', dot: 'bg-indigo-500' },
  { id: 'slack.notify', label: 'slack.notify', dot: 'bg-fuchsia-500' },
  { id: 'memory.write', label: 'memory.write', dot: 'bg-amber-500' },
  { id: 'http.fetch', label: 'http.fetch', dot: 'bg-sky-500' },
  { id: 'pdf.parse', label: 'pdf.parse', dot: 'bg-teal-500' },
];

const INITIAL_IDS = ['web.search', 'code.exec', 'fs.read'];
const MAX_TAGS = 8;

function sanitizeTagLabel(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24);
}

export const SmartTagInput: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [tags, setTags] = useState<CapabilityTag[]>(() =>
    SUGGESTION_POOL.filter((item) => INITIAL_IDS.includes(item.id))
  );
  const [query, setQuery] = useState('');
  const [armedTagId, setArmedTagId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selectedIds = useMemo(() => new Set(tags.map((t) => t.id)), [tags]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUGGESTION_POOL.filter(
      (item) => !selectedIds.has(item.id) && (q === '' || item.label.includes(q))
    ).slice(0, 6);
  }, [query, selectedIds]);

  const atLimit = tags.length >= MAX_TAGS;

  const addTag = (candidate: CapabilityTag | string) => {
    if (tags.length >= MAX_TAGS) return;

    const item: CapabilityTag | null =
      typeof candidate === 'string'
        ? (() => {
            const clean = sanitizeTagLabel(candidate);
            if (!clean) return null;
            const existing = SUGGESTION_POOL.find((s) => s.id === clean);
            return existing ?? { id: clean, label: clean, dot: 'bg-zinc-400' };
          })()
        : candidate;

    if (!item || selectedIds.has(item.id)) return;

    setTags((prev) => [...prev, item]);
    setQuery('');
    setArmedTagId(null);
    inputRef.current?.focus();
  };

  const removeTag = (id: string) => {
    setTags((prev) => prev.filter((t) => t.id !== id));
    setArmedTagId(null);
  };

  const handleReset = () => {
    setTags(SUGGESTION_POOL.filter((item) => INITIAL_IDS.includes(item.id)));
    setQuery('');
    setArmedTagId(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (armedTagId !== null) setArmedTagId(null);

    if (val.endsWith(',')) {
      const piece = val.slice(0, -1);
      addTag(piece);
      return;
    }

    setQuery(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && query === '') {
      if (tags.length === 0) return;
      const lastTag = tags[tags.length - 1];
      if (armedTagId === lastTag.id) {
        e.preventDefault();
        removeTag(lastTag.id);
      } else {
        e.preventDefault();
        setArmedTagId(lastTag.id);
      }
      return;
    }

    if (e.key === 'Escape') {
      if (armedTagId !== null) {
        setArmedTagId(null);
      } else if (query !== '') {
        setQuery('');
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (query.trim() === '') return;
      const exactOrFirst = suggestions[0];
      if (exactOrFirst && exactOrFirst.label.startsWith(query.trim().toLowerCase())) {
        addTag(exactOrFirst);
      } else {
        addTag(query);
      }
    }
  };

  const isDefault =
    tags.length === INITIAL_IDS.length &&
    tags.every((t, idx) => t.id === INITIAL_IDS[idx]);

  const armedTag = armedTagId ? tags.find((t) => t.id === armedTagId) : null;

  return (
    <LayoutGroup id={`smart-tag-input-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Capability Scopes
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              <AnimatedCount value={tags.length} /> / {MAX_TAGS}
            </span>
            {!isDefault && (
              <Button size="xs" variant="ghost" onClick={handleReset} aria-label="Reset tags">
                <RotateCcw className="h-2.5 w-2.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Tactile Flat Inset Chip Input Field */}
        <div
          onClick={() => inputRef.current?.focus()}
          className={cn(
            'surface-inset flex min-h-[76px] cursor-text flex-wrap content-start items-center gap-1.5 p-2.5 ring-[0.5px] ring-[var(--hairline)] transition-shadow duration-150',
            'focus-within:ring-[var(--hairline-strong)] focus-within:shadow-[0_0_0_3px_rgba(14,165,233,0.12)]'
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {tags.map((tag) => {
              const isArmed = armedTagId === tag.id;
              return (
                <motion.span
                  key={tag.id}
                  layout="position"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{
                    opacity: 0,
                    scale: 0.9,
                    transition: { duration: 0.13, ease: EASE_OUT_FAST },
                  }}
                  transition={SPRING_CRISP}
                  className={cn(
                    'font-mono-code inline-flex h-[25px] items-center gap-1.5 rounded-[6px] pr-1 pl-2 text-[11.5px] font-medium transition-colors duration-150 select-none',
                    isArmed
                      ? 'bg-rose-500/[0.1] text-rose-700 ring-[0.75px] ring-rose-500/40 dark:bg-rose-500/18 dark:text-rose-300'
                      : 'bg-[var(--surface)] text-[var(--fg)] ring-[0.5px] ring-[var(--hairline-strong)]'
                  )}
                >
                  <span
                    className={cn(
                      'h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-150',
                      isArmed ? 'bg-rose-500' : tag.dot
                    )}
                  />
                  <span>{tag.label}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag(tag.id);
                    }}
                    aria-label={`Remove ${tag.label}`}
                    className={cn(
                      'inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-[4px] transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                      isArmed
                        ? 'text-rose-600 hover:bg-rose-500/15 dark:text-rose-300'
                        : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                    )}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </motion.span>
              );
            })}
          </AnimatePresence>

          <input
            ref={inputRef}
            type="text"
            value={query}
            disabled={atLimit}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={() => setArmedTagId(null)}
            placeholder={
              atLimit
                ? 'Scope limit reached'
                : tags.length === 0
                  ? 'Add capability scope…'
                  : 'Type or pick…'
            }
            aria-label="Add capability tag"
            className="font-mono-code h-[25px] min-w-[96px] flex-1 bg-transparent px-1 text-[11.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] outline-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        {/* Autocomplete suggestion pills */}
        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]">
            <BlurSwapLabel text={query.trim() ? 'Matching scopes' : 'Suggested capabilities'} />
            {query.trim() !== '' && suggestions.length === 0 && !atLimit && (
              <span className="font-mono-code text-[var(--fg-muted)]">
                Press Enter to create &quot;{sanitizeTagLabel(query)}&quot;
              </span>
            )}
          </div>

          <div className="flex min-h-[26px] flex-wrap items-center gap-1.5">
            <AnimatePresence mode="popLayout" initial={false}>
              {suggestions.map((item) => (
                <motion.button
                  key={item.id}
                  layout="position"
                  type="button"
                  disabled={atLimit}
                  onClick={() => addTag(item)}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{
                    opacity: 0,
                    scale: 0.92,
                    transition: { duration: 0.12, ease: EASE_OUT_FAST },
                  }}
                  transition={SPRING_CRISP}
                  className="font-mono-code inline-flex h-[24px] cursor-pointer items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2 text-[11px] text-[var(--fg-muted)] transition-[background-color,color,transform] duration-150 outline-none hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-sky-500/35"
                >
                  <Plus className="h-2.5 w-2.5 text-[var(--fg-subtle)]" />
                  <span>{item.label}</span>
                </motion.button>
              ))}
            </AnimatePresence>

            {suggestions.length === 0 && query.trim() === '' && (
              <span className="text-[11px] text-[var(--fg-subtle)]">
                All preset capabilities assigned
              </span>
            )}
          </div>
        </div>

        {/* Dynamic ergonomics hint */}
        <div className="mt-3 flex min-h-[18px] items-center justify-between border-t border-[var(--hairline)] pt-2.5 text-[11px] text-[var(--fg-subtle)]">
          <AnimatePresence mode="wait" initial={false}>
            {armedTag ? (
              <motion.span
                key="armed-hint"
                initial={{ opacity: 0, y: 2 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.14, ease: EASE_OUT_FAST },
                }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className="font-medium text-rose-600 dark:text-rose-400"
              >
                Press <Kbd className="mx-0.5">⌫</Kbd> again to remove{' '}
                <span className="font-mono-code">{armedTag.label}</span>
              </motion.span>
            ) : (
              <motion.span
                key="default-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.14 } }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className="flex items-center gap-1.5"
              >
                <Kbd>Enter</Kbd>
                <span>add</span>
                <span className="opacity-45">·</span>
                <Kbd>⌫</Kbd>
                <span>highlight then delete</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
