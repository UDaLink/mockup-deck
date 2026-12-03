import { useRef } from 'react';
import { Camera, ImagePlus, MousePointerClick, Trash2, Upload } from 'lucide-react';
import { cn } from '@/lib/cn';
import { t } from '@/lib/i18n';
import type { AssetMeta } from '@/lib/storage/db';
import { AssetThumb } from '@/components/ui/AssetThumb';
import { Button } from '@/components/ui/Button';

interface AssetPanelProps {
  assets: AssetMeta[];
  selectedAssetId: string | null;
  onUse: (asset: AssetMeta) => void;
  onUpload: (files: FileList) => void;
  onDelete: (assetId: string) => void;
}

export function AssetPanel({
  assets,
  selectedAssetId,
  onUse,
  onUpload,
  onDelete,
}: AssetPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const openPicker = () => inputRef.current?.click();

  return (
    <aside className="flex w-[248px] shrink-0 flex-col border-r border-line bg-ink-900">
      <header className="flex items-center justify-between px-4 pb-2 pt-3.5">
        <div className="flex items-center gap-2">
          <h1 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-dim">
            {t('asset.title')}
          </h1>
          {assets.length > 0 && (
            <span className="rounded-full bg-ink-800 px-1.5 py-0.5 text-[10px] text-fg-dim">
              {assets.length}
            </span>
          )}
        </div>
        <Button variant="ghost" size="icon" onClick={openPicker} title={t('common.upload')}>
          <ImagePlus size={15} />
        </Button>
      </header>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
        multiple
        hidden
        onChange={(event) => {
          if (event.target.files && event.target.files.length > 0) onUpload(event.target.files);
          event.target.value = '';
        }}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {assets.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-strong/70 px-4 py-8 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-ink-800 text-fg-dim">
              <Camera size={18} />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium text-fg-muted">{t('asset.empty')}</p>
              <p className="text-[11px] leading-relaxed text-fg-dim">{t('asset.dropHint')}</p>
            </div>
            <Button variant="subtle" size="sm" onClick={openPicker}>
              <Upload size={13} />
              {t('common.upload')}
            </Button>
            <p className="text-[10px] leading-relaxed text-fg-dim">{t('asset.captureHint')}</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {assets.map((asset) => (
              <li key={asset.id} className="group relative">
                <button
                  type="button"
                  onClick={() => onUse(asset)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-xl border p-1.5 pr-8 text-left transition-colors',
                    asset.id === selectedAssetId
                      ? 'border-accent/60 bg-accent/10'
                      : 'border-line bg-ink-850/60 hover:border-line-strong hover:bg-ink-800',
                  )}
                >
                  <AssetThumb
                    assetId={asset.id}
                    className="size-12 shrink-0 rounded-lg border border-white/[0.06]"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[11px] font-medium text-fg">
                      {asset.source === 'capture' ? t('asset.captured') : asset.name}
                    </span>
                    <span className="font-mono text-[10px] text-fg-dim">
                      {asset.width} × {asset.height}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  title={t('asset.remove')}
                  onClick={() => onDelete(asset.id)}
                  className="absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-fg-dim opacity-0 transition hover:bg-danger/15 hover:text-danger group-hover:opacity-100"
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {assets.length > 0 && (
        <footer className="border-t border-line px-4 py-3">
          <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-fg-dim">
            <MousePointerClick size={12} className="mt-0.5 shrink-0" />
            {t('asset.assignHint')}
          </p>
        </footer>
      )}
    </aside>
  );
}
