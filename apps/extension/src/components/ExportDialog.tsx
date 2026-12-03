import { useEffect, useMemo, useState } from 'react';
import {
  SceneRenderer,
  exportScene,
  extensionFor,
  suggestFileName,
  MAX_EXPORT_PIXELS,
  type ExportFormat,
  type FrameCatalog,
  type Scene,
} from '@mockup-deck/core';
import { Download, Loader2 } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { t } from '@/lib/i18n';
import { loadAssetImage } from '@/lib/storage/assets';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { NumberInput } from '@/components/ui/NumberInput';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { toast } from '@/components/ui/Toast';

interface ExportDialogProps {
  open: boolean;
  scene: Scene;
  catalog: FrameCatalog;
  onClose: () => void;
}

function baseName(fileName: string): string {
  return fileName.replace(/\.(png|jpg|jpeg|webp)$/i, '');
}

export function ExportDialog({ open, scene, catalog, onClose }: ExportDialogProps) {
  const [scale, setScale] = useState(2);
  const [format, setFormat] = useState<ExportFormat>('png');
  const [quality, setQuality] = useState(0.92);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  const renderer = useMemo(
    () => new SceneRenderer({ catalog, loadImage: loadAssetImage }),
    [catalog],
  );

  useEffect(() => {
    if (!open) return;
    setScale(2);
    setFormat('png');
    setQuality(0.92);
    setName(baseName(suggestFileName(scene, 'png')));
    setBusy(false);
  }, [open, scene]);

  const width = Math.round(scene.canvas.width * scale);
  const height = Math.round(scene.canvas.height * scale);
  const pixels = width * height;
  const tooLarge = pixels > MAX_EXPORT_PIXELS || width > 8192 || height > 8192;

  const handleExport = async () => {
    if (tooLarge || busy) return;
    setBusy(true);
    try {
      const result = await exportScene(renderer, scene, { format, scale, quality });
      downloadBlob(result.blob, `${name.trim() || 'mockup'}.${extensionFor(format)}`);
      toast(t('toast.exported'), 'success');
      onClose();
    } catch {
      toast(t('toast.exportFailed'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={busy ? () => undefined : onClose}
      title={t('export.title')}
      subtitle={t('export.hint')}
      className="max-w-md"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="md" onClick={onClose} disabled={busy}>
            {t('common.cancel')}
          </Button>
          <Button variant="primary" size="md" onClick={handleExport} disabled={busy || tooLarge}>
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            {busy ? t('export.exporting') : t('export.download')}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label={t('export.scale')}>
          <div className="flex items-center gap-2">
            <Segmented<string>
              value={String(scale)}
              onChange={(value) => setScale(Number(value))}
              options={[1, 2, 3, 4].map((value) => ({
                value: String(value),
                label: `${value}×`,
              }))}
            />
            <NumberInput
              value={scale}
              min={0.5}
              max={8}
              step={0.5}
              onChange={setScale}
              className="w-20"
              ariaLabel={t('export.scale')}
            />
          </div>
        </Field>

        <div className="flex items-center justify-between rounded-lg border border-line bg-ink-850/60 px-3 py-2">
          <span className="text-[11px] text-fg-dim">{t('export.size')}</span>
          <span
            className={tooLarge ? 'font-mono text-xs text-danger' : 'font-mono text-xs text-fg'}
          >
            {width} × {height} px
          </span>
        </div>
        {tooLarge && <p className="text-[11px] text-danger">{t('export.tooLarge')}</p>}

        <Field label={t('export.format')}>
          <Segmented<ExportFormat>
            value={format}
            onChange={setFormat}
            options={[
              { value: 'png', label: 'PNG' },
              { value: 'jpeg', label: 'JPG' },
              { value: 'webp', label: 'WebP' },
            ]}
          />
        </Field>

        {format !== 'png' && (
          <Field label={t('export.quality')} suffix={`${Math.round(quality * 100)}%`}>
            <Slider
              value={quality}
              min={0.4}
              max={1}
              step={0.01}
              onChange={setQuality}
              ariaLabel={t('export.quality')}
            />
          </Field>
        )}

        <Field label={t('export.fileName')}>
          <div className="flex h-9 items-center rounded-lg border border-line bg-ink-850 focus-within:border-accent/60">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              spellCheck={false}
              className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-xs text-fg outline-none"
            />
            <span className="pr-2.5 font-mono text-[10px] text-fg-dim">
              .{extensionFor(format)}
            </span>
          </div>
        </Field>
      </div>
    </Modal>
  );
}
