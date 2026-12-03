import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildFrameSvg,
  type FrameCatalog,
  type FrameDefinition,
  type FrameCategory,
} from '@mockup-deck/core';
import { Search, Upload } from 'lucide-react';
import { cn } from '@/lib/cn';
import { locale, t } from '@/lib/i18n';
import { importFramePack } from '@/lib/storage/frame-packs';
import { toast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

type CategoryFilter = FrameCategory | 'all';

interface FramePickerProps {
  open: boolean;
  mode: 'add' | 'replace';
  catalog: FrameCatalog;
  currentFrameId?: string;
  onSelect: (frame: FrameDefinition) => void;
  onClose: () => void;
  onImported: () => void;
}

const CATEGORIES: ReadonlyArray<{ id: CategoryFilter; key: Parameters<typeof t>[0] }> = [
  { id: 'all', key: 'frames.all' },
  { id: 'browser', key: 'frames.browser' },
  { id: 'laptop', key: 'frames.laptop' },
  { id: 'desktop', key: 'frames.desktop' },
  { id: 'phone', key: 'frames.phone' },
  { id: 'tablet', key: 'frames.tablet' },
];

export function FramePicker({
  open,
  mode,
  catalog,
  currentFrameId,
  onSelect,
  onClose,
  onImported,
}: FramePickerProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setCategory('all');
    }
  }, [open]);

  const previews = useMemo(() => {
    const map = new Map<string, string>();
    for (const frame of catalog.list()) {
      const colorId = frame.colors[0]?.id ?? '';
      map.set(
        frame.id,
        `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildFrameSvg(frame, colorId))}`,
      );
    }
    return map;
  }, [catalog]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return catalog
      .list()
      .filter((frame) => category === 'all' || frame.category === category)
      .filter((frame) => {
        if (!needle) return true;
        const haystack = [frame.label.en, frame.label.zh, frame.id, ...(frame.keywords ?? [])]
          .join(' ')
          .toLowerCase();
        return haystack.includes(needle);
      });
  }, [catalog, query, category]);

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      await importFramePack(JSON.parse(text));
      onImported();
      toast(t('toast.packImported'), 'success');
    } catch {
      toast(t('toast.packFailed'), 'error');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? t('frames.addTitle') : t('frames.replaceTitle')}
      subtitle={`${filtered.length} / ${catalog.list().length}`}
      className="max-w-5xl"
      bodyClassName="p-0"
      footer={
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-fg-dim">
            <Button variant="outline" size="sm" onClick={() => importRef.current?.click()}>
              <Upload size={13} />
              {t('frames.importPack')}
            </Button>
            <span className="hidden text-[10px] text-fg-dim sm:inline">
              {locale === 'zh'
                ? '支持社区制作的自定义 SVG 边框'
                : 'Custom SVG frames from the community'}
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            {t('common.close')}
          </Button>
        </div>
      }
    >
      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleImport(file);
          event.target.value = '';
        }}
      />

      <div className="sticky top-0 z-10 flex flex-col gap-3 border-b border-line bg-ink-900/95 px-5 py-4 backdrop-blur">
        <div className="flex h-9 items-center gap-2 rounded-lg border border-line bg-ink-850 px-3">
          <Search size={14} className="text-fg-dim" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('frames.search')}
            className="h-full flex-1 bg-transparent text-xs text-fg outline-none placeholder:text-fg-dim"
            autoFocus
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setCategory(entry.id)}
              className={cn(
                'rounded-full border px-3 py-1 text-[11px] font-medium transition-colors',
                category === entry.id
                  ? 'border-accent/60 bg-accent/15 text-accent-bright'
                  : 'border-line bg-transparent text-fg-dim hover:border-line-strong hover:text-fg-muted',
              )}
            >
              {t(entry.key)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((frame) => {
          const active = frame.id === currentFrameId;
          return (
            <button
              key={frame.id}
              type="button"
              onClick={() => onSelect(frame)}
              className={cn(
                'group flex flex-col overflow-hidden rounded-xl border text-left transition-all',
                active
                  ? 'border-accent/70 bg-accent/10 shadow-[0_0_0_1px_rgba(91,124,250,0.25)]'
                  : 'border-line bg-ink-850/60 hover:-translate-y-0.5 hover:border-line-strong hover:bg-ink-800',
              )}
            >
              <span className="flex h-36 items-center justify-center bg-[#e9ecf3] p-3">
                <img
                  src={previews.get(frame.id)}
                  alt={frame.label[locale]}
                  className="max-h-full max-w-full object-contain drop-shadow-sm"
                  loading="lazy"
                />
              </span>
              <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-xs font-medium text-fg">
                    {frame.label[locale]}
                  </span>
                  <span className="font-mono text-[10px] text-fg-dim">
                    {frame.width} × {frame.height}
                  </span>
                </span>
                {active && (
                  <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] text-accent-bright">
                    {t('drafts.current')}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <p className="px-5 pb-8 text-center text-xs text-fg-dim">{t('frames.empty')}</p>
      )}
    </Modal>
  );
}
