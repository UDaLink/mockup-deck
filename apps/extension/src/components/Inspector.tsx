import {
  CANVAS_PRESETS,
  findPresetForSize,
  type FrameCatalog,
  type ImageBackground,
  type ScreenFit,
} from '@mockup-deck/core';
import { ArrowDown, ArrowUp, Copy, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { locale, t } from '@/lib/i18n';
import { clampDeviceWidth, useEditorStore } from '@/store/editor';
import { AssetThumb } from '@/components/ui/AssetThumb';
import { Button } from '@/components/ui/Button';
import { ColorField } from '@/components/ui/ColorField';
import { Field, Section } from '@/components/ui/Field';
import { NumberInput } from '@/components/ui/NumberInput';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { Switch } from '@/components/ui/Switch';
import { toast } from '@/components/ui/Toast';

const SELECT_CLASS =
  'h-8 w-full min-w-0 rounded-lg border border-line bg-ink-850 px-2 text-xs text-fg outline-none transition hover:border-line-strong focus:border-accent/60';

type BackgroundKind = 'solid' | 'gradient' | 'image' | 'transparent';

interface InspectorProps {
  catalog: FrameCatalog;
  onChangeFrame: () => void;
  onAddDevice: () => void;
}

export function Inspector({ catalog, onChangeFrame, onAddDevice }: InspectorProps) {
  const scene = useEditorStore((state) => state.scene);
  const selectedId = useEditorStore((state) => state.selectedId);
  const assets = useEditorStore((state) => state.assets);
  const select = useEditorStore((state) => state.select);
  const updateDevice = useEditorStore((state) => state.updateDevice);
  const assignAsset = useEditorStore((state) => state.assignAsset);
  const setCanvasSize = useEditorStore((state) => state.setCanvasSize);
  const setBackground = useEditorStore((state) => state.setBackground);
  const pushHistory = useEditorStore((state) => state.pushHistory);
  const deleteDevice = useEditorStore((state) => state.deleteDevice);
  const duplicateSelected = useEditorStore((state) => state.duplicateSelected);
  const reorderSelected = useEditorStore((state) => state.reorderSelected);

  if (!scene) return null;

  const device = selectedId ? scene.devices.find((entry) => entry.id === selectedId) : undefined;
  const frame = device ? catalog.get(device.frameId) : undefined;
  const preset = findPresetForSize(scene.canvas.width, scene.canvas.height);
  const background = scene.canvas.background;
  const backgroundKind: BackgroundKind =
    background.type === 'linear-gradient' ? 'gradient' : background.type;

  const changeBackgroundKind = (kind: BackgroundKind) => {
    if (kind === backgroundKind) return;
    if (kind === 'solid') {
      setBackground({ type: 'solid', color: '#f4f6fb' });
      return;
    }
    if (kind === 'gradient') {
      setBackground({ type: 'linear-gradient', from: '#f7f8fc', to: '#dfe5f2', angle: 135 });
      return;
    }
    if (kind === 'image') {
      const first = assets[0];
      if (!first) {
        toast(t('canvas.uploadFirst'), 'error');
        return;
      }
      setBackground({
        type: 'image',
        assetId: first.id,
        fit: 'cover',
        blur: 0,
        opacity: 1,
      });
      return;
    }
    setBackground({ type: 'transparent' });
  };

  const updateImageBackground = (patch: Partial<ImageBackground>, push = true) => {
    if (background.type !== 'image') return;
    setBackground({ ...background, ...patch }, push);
  };

  return (
    <aside className="flex w-[318px] shrink-0 flex-col border-l border-line bg-ink-900">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="border-b border-line p-4">
          <Section title={t('canvas.title')}>
            <Field label={t('canvas.preset')}>
              <select
                value={preset?.id ?? 'custom'}
                onChange={(event) => {
                  const next = CANVAS_PRESETS.find((entry) => entry.id === event.target.value);
                  if (next) setCanvasSize(next.width, next.height);
                }}
                className={SELECT_CLASS}
              >
                {CANVAS_PRESETS.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label[locale]} — {entry.width} × {entry.height}
                  </option>
                ))}
                <option value="custom">{t('canvas.customSize')}</option>
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <Field label={t('canvas.width')}>
                <NumberInput
                  value={Math.round(scene.canvas.width)}
                  min={320}
                  max={4096}
                  onChange={(value) => setCanvasSize(value, scene.canvas.height)}
                />
              </Field>
              <Field label={t('canvas.height')}>
                <NumberInput
                  value={Math.round(scene.canvas.height)}
                  min={320}
                  max={4096}
                  onChange={(value) => setCanvasSize(scene.canvas.width, value)}
                />
              </Field>
            </div>

            <Field label={t('canvas.background')}>
              <Segmented<BackgroundKind>
                value={backgroundKind}
                onChange={changeBackgroundKind}
                options={[
                  { value: 'solid', label: t('canvas.solid') },
                  { value: 'gradient', label: t('canvas.gradient') },
                  { value: 'image', label: t('canvas.image') },
                  { value: 'transparent', label: t('canvas.transparent') },
                ]}
              />
            </Field>

            {background.type === 'solid' && (
              <ColorField
                value={background.color}
                onStart={pushHistory}
                onChange={(color) => setBackground({ type: 'solid', color }, false)}
              />
            )}

            {background.type === 'linear-gradient' && (
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <Field label={t('canvas.from')}>
                    <ColorField
                      value={background.from}
                      onStart={pushHistory}
                      onChange={(from) => setBackground({ ...background, from }, false)}
                    />
                  </Field>
                  <Field label={t('canvas.to')}>
                    <ColorField
                      value={background.to}
                      onStart={pushHistory}
                      onChange={(to) => setBackground({ ...background, to }, false)}
                    />
                  </Field>
                </div>
                <Field label={t('canvas.angle')} suffix={`${Math.round(background.angle)}°`}>
                  <Slider
                    value={background.angle}
                    min={0}
                    max={360}
                    step={1}
                    onStart={pushHistory}
                    onChange={(angle) => setBackground({ ...background, angle }, false)}
                    ariaLabel={t('canvas.angle')}
                  />
                </Field>
              </div>
            )}

            {background.type === 'image' && (
              <div className="flex flex-col gap-2">
                <Field label={t('canvas.chooseImage')}>
                  <select
                    value={background.assetId}
                    onChange={(event) => updateImageBackground({ assetId: event.target.value })}
                    className={SELECT_CLASS}
                  >
                    {assets.map((asset) => (
                      <option key={asset.id} value={asset.id}>
                        {asset.source === 'capture' ? t('asset.captured') : asset.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t('canvas.imageFit')}>
                  <Segmented<'cover' | 'contain'>
                    value={background.fit}
                    onChange={(fit) => updateImageBackground({ fit })}
                    options={[
                      { value: 'cover', label: t('device.cover') },
                      { value: 'contain', label: t('device.contain') },
                    ]}
                  />
                </Field>
                <Field label={t('canvas.blur')} suffix={`${Math.round(background.blur)} px`}>
                  <Slider
                    value={background.blur}
                    min={0}
                    max={40}
                    step={1}
                    onStart={pushHistory}
                    onChange={(blur) => updateImageBackground({ blur }, false)}
                    ariaLabel={t('canvas.blur')}
                  />
                </Field>
                <Field
                  label={t('canvas.opacity')}
                  suffix={`${Math.round(background.opacity * 100)}%`}
                >
                  <Slider
                    value={background.opacity}
                    min={0}
                    max={1}
                    step={0.01}
                    onStart={pushHistory}
                    onChange={(opacity) => updateImageBackground({ opacity }, false)}
                    ariaLabel={t('canvas.opacity')}
                  />
                </Field>
              </div>
            )}
          </Section>
        </div>

        <div className="p-4">
          <Section
            title={t('device.title')}
            action={
              <Button
                variant="ghost"
                size="icon"
                onClick={onAddDevice}
                title={t('toolbar.addDevice')}
              >
                <Plus size={14} />
              </Button>
            }
          >
            {!device && (
              <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-line-strong/70 p-3.5">
                <p className="text-[11px] leading-relaxed text-fg-dim">{t('device.noSelection')}</p>
                <Button variant="subtle" size="sm" onClick={onAddDevice}>
                  <Plus size={13} />
                  {t('toolbar.addDevice')}
                </Button>
              </div>
            )}

            {device && !frame && (
              <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-line-strong/70 p-3.5">
                <p className="text-[11px] leading-relaxed text-fg-dim">
                  {t('frames.empty')} <span className="font-mono">{device.frameId}</span>
                </p>
                <Button variant="outline" size="sm" onClick={onChangeFrame}>
                  {t('device.changeFrame')}
                </Button>
              </div>
            )}

            {device && frame && (
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-ink-850/70 p-2.5">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-xs font-medium text-fg">
                      {frame.label[locale]}
                    </span>
                    <span className="font-mono text-[10px] text-fg-dim">
                      {frame.width} × {frame.height}
                    </span>
                  </div>
                  <Button variant="outline" size="sm" onClick={onChangeFrame}>
                    {t('device.changeFrame')}
                  </Button>
                </div>

                <Field label={t('device.color')}>
                  <div className="flex flex-wrap gap-1.5">
                    {frame.colors.map((color) => (
                      <button
                        key={color.id}
                        type="button"
                        title={color.label[locale]}
                        onClick={() => updateDevice(device.id, { colorId: color.id }, true)}
                        className={cn(
                          'size-7 rounded-full border transition-transform hover:scale-105',
                          device.colorId === color.id
                            ? 'border-accent-bright ring-2 ring-accent/40'
                            : 'border-white/15',
                        )}
                        style={{ background: color.swatch }}
                      />
                    ))}
                  </div>
                </Field>

                <Field label={t('device.screen')}>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={device.assetId ?? ''}
                      onChange={(event) => assignAsset(event.target.value || null)}
                      className={SELECT_CLASS}
                    >
                      <option value="">{t('device.noScreenshot')}</option>
                      {assets.map((asset) => (
                        <option key={asset.id} value={asset.id}>
                          {asset.source === 'capture' ? t('asset.captured') : asset.name}
                        </option>
                      ))}
                    </select>
                    {device.assetId && (
                      <AssetThumb
                        assetId={device.assetId}
                        className="size-8 shrink-0 rounded-md border border-line"
                      />
                    )}
                  </div>
                </Field>

                <Field label={t('device.fit')}>
                  <Segmented<ScreenFit>
                    value={device.screenFit}
                    onChange={(screenFit) => updateDevice(device.id, { screenFit }, true)}
                    options={[
                      { value: 'cover', label: t('device.cover') },
                      { value: 'contain', label: t('device.contain') },
                      { value: 'stretch', label: t('device.stretch') },
                    ]}
                  />
                </Field>

                <Field label={t('device.width')} suffix="px">
                  <NumberInput
                    value={Math.round(device.width)}
                    min={40}
                    max={4000}
                    onChange={(width) =>
                      updateDevice(device.id, { width: clampDeviceWidth(width) }, true)
                    }
                  />
                </Field>

                <Field label={t('device.rotation')} suffix={`${Math.round(device.rotation)}°`}>
                  <Slider
                    value={device.rotation}
                    min={-180}
                    max={180}
                    step={1}
                    onStart={pushHistory}
                    onChange={(rotation) => updateDevice(device.id, { rotation }, false)}
                    ariaLabel={t('device.rotation')}
                  />
                </Field>

                <Field label={t('device.opacity')} suffix={`${Math.round(device.opacity * 100)}%`}>
                  <Slider
                    value={device.opacity}
                    min={0}
                    max={1}
                    step={0.01}
                    onStart={pushHistory}
                    onChange={(opacity) => updateDevice(device.id, { opacity }, false)}
                    ariaLabel={t('device.opacity')}
                  />
                </Field>

                <div className="flex flex-col gap-2 rounded-xl border border-line bg-ink-850/50 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-fg-muted">
                      {t('device.shadow')}
                    </span>
                    <Switch
                      checked={device.shadow.enabled}
                      onChange={(enabled) =>
                        updateDevice(device.id, { shadow: { ...device.shadow, enabled } }, true)
                      }
                      label={t('device.shadow')}
                    />
                  </div>
                  {device.shadow.enabled && (
                    <>
                      <Field
                        label={t('device.shadowBlur')}
                        suffix={`${Math.round(device.shadow.blur)} px`}
                      >
                        <Slider
                          value={device.shadow.blur}
                          min={0}
                          max={200}
                          step={1}
                          onStart={pushHistory}
                          onChange={(blur) =>
                            updateDevice(device.id, { shadow: { ...device.shadow, blur } }, false)
                          }
                          ariaLabel={t('device.shadowBlur')}
                        />
                      </Field>
                      <Field
                        label={t('device.shadowOffset')}
                        suffix={`${Math.round(device.shadow.offsetY)} px`}
                      >
                        <Slider
                          value={device.shadow.offsetY}
                          min={-100}
                          max={200}
                          step={1}
                          onStart={pushHistory}
                          onChange={(offsetY) =>
                            updateDevice(
                              device.id,
                              { shadow: { ...device.shadow, offsetY } },
                              false,
                            )
                          }
                          ariaLabel={t('device.shadowOffset')}
                        />
                      </Field>
                      <Field
                        label={t('device.shadowOpacity')}
                        suffix={`${Math.round(device.shadow.opacity * 100)}%`}
                      >
                        <Slider
                          value={device.shadow.opacity}
                          min={0}
                          max={1}
                          step={0.01}
                          onStart={pushHistory}
                          onChange={(opacity) =>
                            updateDevice(
                              device.id,
                              { shadow: { ...device.shadow, opacity } },
                              false,
                            )
                          }
                          ariaLabel={t('device.shadowOpacity')}
                        />
                      </Field>
                    </>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-1">
                  <Button
                    variant="subtle"
                    size="icon"
                    title={t('device.sendBackward')}
                    onClick={() => reorderSelected(-1)}
                  >
                    <ArrowDown size={14} />
                  </Button>
                  <Button
                    variant="subtle"
                    size="icon"
                    title={t('device.bringForward')}
                    onClick={() => reorderSelected(1)}
                  >
                    <ArrowUp size={14} />
                  </Button>
                  <Button
                    variant="subtle"
                    size="icon"
                    title={t('common.duplicate')}
                    onClick={duplicateSelected}
                  >
                    <Copy size={14} />
                  </Button>
                  <Button
                    variant="danger"
                    size="icon"
                    title={t('common.delete')}
                    onClick={() => {
                      deleteDevice(device.id);
                      select(null);
                    }}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            )}
          </Section>
        </div>

        {assets.length === 0 && (
          <div className="mx-4 mb-4 flex items-start gap-2 rounded-xl border border-line bg-ink-850/50 p-3">
            <ImageIcon size={14} className="mt-0.5 shrink-0 text-fg-dim" />
            <p className="text-[11px] leading-relaxed text-fg-dim">{t('asset.empty')}</p>
          </div>
        )}
      </div>
    </aside>
  );
}
