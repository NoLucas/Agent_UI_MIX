import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Database,
  FileCode2,
  FileJson2,
  FileText,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, prefersReducedMotion, SPRING_CRISP, TRANSITION_EXIT } from '../../foundations/lib/utils';
import { useInViewport } from '../../foundations/lib/useViewportAutoPlay';
import {
  AnimatedCount,
  Button,
  FoldPanel,
  RaySpinner,
  ShimmerText,
  Tooltip,
} from '../../foundations/components/ui/primitives';
import { AnimatedCheck } from '../../foundations/components/ToolIcons';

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

const FileKindGlyph: React.FC<{ kind: IngestedFile['kind'] }> = ({ kind }) => {
  const cls = 'h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]';
  if (kind === 'sql') return <Database className={cls} />;
  if (kind === 'json') return <FileJson2 className={cls} />;
  if (kind === 'pdf') return <FileText className={cls} />;
  return <FileCode2 className={cls} />;
};

export const FileDropUploadFlow: React.FC<{ className?: string }> = ({ className }) => {
  const [files, setFiles] = useState<IngestedFile[]>(INITIAL_FILES);
  const [isDragging, setIsDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const { inView } = useInViewport(rootRef);
  const inViewRef = useRef(true);
  inViewRef.current = inView;
  const dragDepthRef = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<Map<string, number>>(new Map());

  // Cleanup active simulated upload timers on unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearInterval(id));
      timers.clear();
    };
  }, []);

  const enqueueFile = (
    name: string,
    sizeKb: number,
    estimatedTokens: number,
    kind: IngestedFile['kind']
  ) => {
    const id = `${name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const reduced = prefersReducedMotion();
    const nextFile: IngestedFile = {
      id,
      name,
      sizeKb,
      estimatedTokens,
      progress: reduced ? 100 : 4,
      status: reduced ? 'indexed' : 'uploading',
      kind,
    };

    setFiles((prev) => [nextFile, ...prev]);
    if (reduced) return;

    const stepTickMs = 90;
    const stepIncrement = Math.max(
      5,
      Math.min(14, Math.round(135 / Math.sqrt(Math.max(40, sizeKb))))
    );

    const timerId = window.setInterval(() => {
      if (!inViewRef.current || (typeof document !== 'undefined' && document.hidden)) return;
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
    const existingCount = files.filter(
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

  const indexedCount = files.filter((f) => f.status === 'indexed').length;
  const uploadingCount = files.length - indexedCount;
  const totalIndexedTokens = files.reduce(
    (sum, f) =>
      sum +
      (f.status === 'indexed'
        ? f.estimatedTokens
        : Math.round((f.estimatedTokens * f.progress) / 100)),
    0
  );

  return (
    <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Upload className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Context File Ingestion
          </span>
          <span className="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]">
            <AnimatedCount value={indexedCount} /> indexed
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="text-right">
            <span className="font-mono-num text-[12px] font-medium text-[var(--fg)]">
              <AnimatedCount value={totalIndexedTokens} suffix=" tok" />
            </span>
          </div>
          {files.length > 0 && (
            <Button
              size="xs"
              variant="ghost"
              onClick={handleClearAll}
              className="text-[var(--fg-subtle)]"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Real Tactile Dropzone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Drop files to index into context or press Enter to browse"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepthRef.current += 1;
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
          if (dragDepthRef.current === 0) setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepthRef.current = 0;
          setIsDragging(false);
          handleFileList(e.dataTransfer.files);
        }}
        className={cn(
          'group relative flex cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed px-4 py-5 text-center transition-[background-color,border-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
          isDragging
            ? 'border-sky-500/60 bg-sky-500/[0.05] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.16)]'
            : 'border-[var(--hairline-strong)] bg-[var(--surface-subtle)] hover:border-zinc-400/50 hover:bg-[var(--surface-hover)] dark:hover:border-zinc-500/50'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFileList(e.target.files);
            e.target.value = '';
          }}
        />

        <motion.div
          animate={{ y: isDragging ? -2 : 0, scale: isDragging ? 1.04 : 1 }}
          transition={SPRING_CRISP}
          className={cn(
            'mb-2 flex h-7 w-7 items-center justify-center rounded-[8px] shadow-[var(--shadow-hairline)] transition-colors duration-150',
            isDragging
              ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
              : 'bg-[var(--surface)] text-[var(--fg-muted)] group-hover:text-[var(--fg)]'
          )}
        >
          <Upload className="h-3.5 w-3.5" />
        </motion.div>

        <p className="text-[12.5px] font-medium text-[var(--fg)]">
          {isDragging ? 'Release to ingest into agent context' : 'Drop files here or click to browse'}
        </p>
        <p className="mt-0.5 text-[11px] text-[var(--fg-subtle)]">
          PDF, SQL, JSON, or Markdown · chunked and tokenized locally
        </p>
      </div>

      {/* One-Click Sample Ingestion Pills */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[11px] text-[var(--fg-subtle)]">Add sample:</span>
        {SAMPLE_FILES.map((sample) => (
          <Button
            key={sample.name}
            size="xs"
            variant="secondary"
            onClick={() => handleAddSample(sample)}
            className="font-mono-code text-[11px]"
          >
            <Plus className="h-2.5 w-2.5 text-[var(--fg-subtle)]" />
            {sample.name}
          </Button>
        ))}
      </div>

      {/* Flat Inset File Queue (zero nested cards, monochrome file glyphs, FoldPanel progress) */}
      <LayoutGroup id="file-drop-upload-list">
        <div className="mt-3.5 overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          {files.length > 0 ? (
            <div className="divide-y divide-[var(--hairline)]">
              <AnimatePresence initial={false}>
                {files.map((file) => {
                  const isUploading = file.status === 'uploading';
                  return (
                    <motion.div
                      key={file.id}
                      layout="position"
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: TRANSITION_EXIT }}
                      transition={{ duration: 0.2, ease: EASE_OUT_FAST }}
                      className="flex flex-col px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <FileKindGlyph kind={file.kind} />
                          <div className="min-w-0">
                            <div className="truncate text-[12.5px] font-medium text-[var(--fg)]">
                              {file.name}
                            </div>
                            <div className="font-mono-num flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
                              <span>{formatSize(file.sizeKb)}</span>
                              <span>·</span>
                              <span>
                                ~<AnimatedCount value={file.estimatedTokens} /> tokens
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {isUploading ? (
                            <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-sky-500/[0.08] px-2 py-[2px] text-[11px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400">
                              <RaySpinner size={11} />
                              <span className="font-mono-num">{Math.round(file.progress)}%</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.09] px-2 py-[2px] text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">
                              <AnimatedCheck className="h-2.5 w-2.5" />
                              Indexed
                            </span>
                          )}

                          <Tooltip content={isUploading ? 'Cancel upload' : 'Remove file'}>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile(file.id)}
                              aria-label={
                                isUploading ? `Cancel ${file.name}` : `Remove ${file.name}`
                              }
                              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                            >
                              {isUploading ? (
                                <X className="h-3 w-3" />
                              ) : (
                                <Trash2 className="h-3 w-3" />
                              )}
                            </button>
                          </Tooltip>
                        </div>
                      </div>

                      {/* Shadow-Safe FoldPanel Progress Hairline */}
                      <FoldPanel open={isUploading}>
                        <div className="mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                          <motion.div
                            className="h-full rounded-full bg-sky-500/85"
                            initial={{ width: '4%' }}
                            animate={{ width: `${file.progress}%` }}
                            transition={{ duration: 0.12, ease: EASE_OUT_FAST }}
                          />
                        </div>
                      </FoldPanel>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className="px-3 py-4 text-center text-[11.5px] text-[var(--fg-subtle)]">
              No files attached yet. Drop a file or click a sample above.
            </div>
          )}
        </div>
      </LayoutGroup>

      {/* Quiet Footer Summary */}
      <FoldPanel open={uploadingCount > 0}>
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--fg-subtle)]">
          <ShimmerText active={uploadingCount > 0}>
            Indexing {uploadingCount} {uploadingCount === 1 ? 'file' : 'files'} into vector cache…
          </ShimmerText>
          <span className="font-mono-num">~24ms / chunk</span>
        </div>
      </FoldPanel>
    </div>
  );
};
