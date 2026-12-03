import { useCallback, useEffect, useState } from 'react';
import {
  createDeviceLayer,
  createScene,
  fitWidthToCanvas,
  type FrameCatalog,
  type FrameDefinition,
  type Scene,
} from '@mockup-deck/core';
import { frameCatalog } from '@mockup-deck/device-frames';
import { Loader2 } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import { defaultFrameForAsset, sceneForAsset } from '@/lib/frames';
import { t } from '@/lib/i18n';
import { buildProjectFile, importProjectFile, projectFileName } from '@/lib/project';
import { deleteAsset, listAssets, saveImageAsset } from '@/lib/storage/assets';
import {
  getDraft,
  getLastDraftId,
  listDrafts,
  saveDraft,
  setLastDraftId,
  type Draft,
} from '@/lib/storage/drafts';
import { buildFrameCatalog, listImportedFrames } from '@/lib/storage/frame-packs';
import { newDraftId, useEditorStore } from '@/store/editor';
import { AssetPanel } from '@/components/AssetPanel';
import { CanvasStage } from '@/components/CanvasStage';
import { ExportDialog } from '@/components/ExportDialog';
import { FramePicker } from '@/components/FramePicker';
import { Inspector } from '@/components/Inspector';
import { Toaster, toast } from '@/components/ui/Toast';
import { Toolbar } from '@/components/Toolbar';

function starterScene(catalog: FrameCatalog): Scene {
  const scene = createScene();
  const frame = catalog.get('browser-chrome') ?? catalog.list()[0];
  if (frame) {
    scene.devices = [createDeviceLayer(frame, scene.canvas, { fitPadding: 0.08 })];
  }
  return scene;
}

type PickerState = { open: boolean; mode: 'add' | 'replace' };

export function EditorShell() {
  const [booted, setBooted] = useState(false);
  const [catalog, setCatalog] = useState<FrameCatalog>(frameCatalog);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [exportOpen, setExportOpen] = useState(false);
  const [picker, setPicker] = useState<PickerState>({ open: false, mode: 'add' });

  const scene = useEditorStore((state) => state.scene);
  const assets = useEditorStore((state) => state.assets);
  const selectedId = useEditorStore((state) => state.selectedId);
  const draftId = useEditorStore((state) => state.draftId);
  const draftName = useEditorStore((state) => state.draftName);
  const ready = useEditorStore((state) => state.ready);
  const lastSavedAt = useEditorStore((state) => state.lastSavedAt);
  const canUndo = useEditorStore((state) => state.past.length > 0);
  const canRedo = useEditorStore((state) => state.future.length > 0);

  const selectedDevice = selectedId
    ? scene?.devices.find((device) => device.id === selectedId)
    : undefined;

  const refreshCatalog = useCallback(async () => {
    const imported = await listImportedFrames();
    setCatalog(buildFrameCatalog(imported));
  }, []);

  const refreshDrafts = useCallback(async () => {
    setDrafts(await listDrafts());
  }, []);

  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      try {
        const imported = await listImportedFrames();
        const loadedCatalog = buildFrameCatalog(imported);
        if (cancelled) return;
        setCatalog(loadedCatalog);

        const loadedAssets = await listAssets();
        const storedDrafts = await listDrafts();
        if (cancelled) return;
        setDrafts(storedDrafts);

        const params = new URLSearchParams(window.location.search);
        const assetParam = params.get('asset');
        const draftParam = params.get('draft');
        const lastDraftId = await getLastDraftId();
        if (cancelled) return;

        let nextScene: Scene | null = null;
        let nextDraftId = '';
        let nextDraftName = '';

        if (assetParam) {
          const asset = loadedAssets.find((entry) => entry.id === assetParam);
          if (asset) {
            nextScene = sceneForAsset(loadedCatalog, asset).scene;
            nextDraftId = newDraftId();
          }
        }

        if (!nextScene) {
          const target =
            (draftParam ? storedDrafts.find((draft) => draft.id === draftParam) : undefined) ??
            (lastDraftId ? storedDrafts.find((draft) => draft.id === lastDraftId) : undefined) ??
            storedDrafts[0];
          if (target) {
            nextScene = target.scene;
            nextDraftId = target.id;
            nextDraftName = target.name;
          }
        }

        if (!nextScene) {
          nextScene = starterScene(loadedCatalog);
          nextDraftId = newDraftId();
        }

        if (cancelled) return;
        useEditorStore.getState().init({
          scene: nextScene,
          assets: loadedAssets,
          draftId: nextDraftId,
          draftName: nextDraftName,
        });
        setBooted(true);
        if (assetParam || draftParam) {
          window.history.replaceState({}, '', window.location.pathname);
        }
      } catch (error) {
        console.error('[MockupDeck] failed to open the editor', error);
        if (cancelled) return;
        useEditorStore.getState().init({
          scene: starterScene(frameCatalog),
          assets: [],
          draftId: newDraftId(),
          draftName: '',
        });
        setBooted(true);
        toast(t('toast.imageFailed'), 'error');
      }
    };

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready || !scene || !draftId) return;
    const timer = window.setTimeout(() => {
      void (async () => {
        const state = useEditorStore.getState();
        try {
          await saveDraft({
            id: state.draftId,
            name: state.draftName,
            scene: state.scene,
            updatedAt: Date.now(),
          });
          await setLastDraftId(state.draftId);
          state.markSaved(Date.now());
        } catch (error) {
          console.error('[MockupDeck] autosave failed', error);
        }
      })();
    }, 800);
    return () => window.clearTimeout(timer);
  }, [ready, scene, draftId, draftName]);

  const handleUpload = useCallback(
    async (files: FileList | File[]) => {
      const images = Array.from(files).filter((file) => file.type.startsWith('image/'));
      if (images.length === 0) return;
      const targetId = useEditorStore.getState().selectedId;
      for (const file of images) {
        try {
          const asset = await saveImageAsset(file, {
            name: file.name || 'screenshot.png',
            source: 'upload',
          });
          const state = useEditorStore.getState();
          state.addAsset(asset);
          if (targetId && state.scene.devices.some((device) => device.id === targetId)) {
            state.assignAsset(asset.id);
          } else {
            state.addDevice(defaultFrameForAsset(catalog, asset), asset.id);
          }
          toast(t('toast.assetAdded'), 'success');
        } catch {
          toast(t('toast.imageFailed'), 'error');
        }
      }
    },
    [catalog],
  );

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const files = event.clipboardData?.files;
      if (!files || files.length === 0) return;
      if (!Array.from(files).some((file) => file.type.startsWith('image/'))) return;
      event.preventDefault();
      void handleUpload(files);
    };
    const onDragOver = (event: DragEvent) => {
      if (event.dataTransfer?.types.includes('Files')) event.preventDefault();
    };
    const onDrop = (event: DragEvent) => {
      const files = event.dataTransfer?.files;
      if (!files || files.length === 0) return;
      event.preventDefault();
      void handleUpload(files);
    };
    window.addEventListener('paste', onPaste);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('paste', onPaste);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('drop', onDrop);
    };
  }, [handleUpload]);

  useEffect(() => {
    let arrowPushed = false;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.closest('input') ||
          target.closest('textarea') ||
          target.closest('select') ||
          target.isContentEditable)
      ) {
        return;
      }
      const state = useEditorStore.getState();
      const modifier = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (modifier && key === 'z') {
        event.preventDefault();
        if (event.shiftKey) state.redo();
        else state.undo();
        return;
      }
      if (modifier && key === 'y') {
        event.preventDefault();
        state.redo();
        return;
      }
      if (modifier && key === 'e') {
        event.preventDefault();
        setExportOpen(true);
        return;
      }
      if (event.key === 'Escape') {
        state.select(null);
        return;
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (!state.selectedId) return;
        event.preventDefault();
        state.deleteDevice(state.selectedId);
        state.select(null);
        return;
      }
      if (event.key.startsWith('Arrow') && state.selectedId) {
        const device = state.scene.devices.find((entry) => entry.id === state.selectedId);
        if (!device) return;
        event.preventDefault();
        if (!arrowPushed) {
          state.pushHistory();
          arrowPushed = true;
        }
        const step = event.shiftKey ? 10 : 1;
        let dx = 0;
        let dy = 0;
        if (event.key === 'ArrowLeft') dx = -step;
        if (event.key === 'ArrowRight') dx = step;
        if (event.key === 'ArrowUp') dy = -step;
        if (event.key === 'ArrowDown') dy = step;
        state.updateDevice(device.id, { x: device.x + dx, y: device.y + dy }, false);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key.startsWith('Arrow')) arrowPushed = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const openDraft = async (id: string) => {
    const draft = await getDraft(id);
    if (!draft) return;
    const state = useEditorStore.getState();
    state.init({
      scene: draft.scene,
      assets: state.assets,
      draftId: draft.id,
      draftName: draft.name,
    });
    await setLastDraftId(id);
  };

  const startNewDraft = async () => {
    const state = useEditorStore.getState();
    const id = newDraftId();
    state.init({
      scene: starterScene(catalog),
      assets: state.assets,
      draftId: id,
      draftName: '',
    });
    await setLastDraftId(id);
  };

  const handleExportProject = async () => {
    try {
      const project = await buildProjectFile(useEditorStore.getState().scene);
      downloadBlob(
        new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }),
        projectFileName(useEditorStore.getState().scene),
      );
    } catch {
      toast(t('toast.projectFailed'), 'error');
    }
  };

  const handleImportProject = async (file: File) => {
    try {
      const scene = await importProjectFile(JSON.parse(await file.text()));
      const loadedAssets = await listAssets();
      const id = newDraftId();
      useEditorStore.getState().init({
        scene,
        assets: loadedAssets,
        draftId: id,
        draftName: file.name.replace(/\.mockup\.json$/i, '').replace(/\.json$/i, ''),
      });
      await setLastDraftId(id);
      toast(t('toast.imported'), 'success');
    } catch {
      toast(t('toast.projectFailed'), 'error');
    }
  };

  const handleRemoveAsset = async (id: string) => {
    await deleteAsset(id);
    useEditorStore.getState().removeAsset(id);
    toast(t('toast.assetRemoved'), 'success');
  };

  const applyFrame = (frame: FrameDefinition) => {
    const state = useEditorStore.getState();
    if (picker.mode === 'add') {
      state.addDevice(frame);
    } else if (state.selectedId) {
      const width = fitWidthToCanvas(state.scene.canvas.width, state.scene.canvas.height, frame);
      state.updateDevice(
        state.selectedId,
        { frameId: frame.id, colorId: frame.colors[0]?.id ?? 'default', width },
        true,
      );
    }
    setPicker({ open: false, mode: 'add' });
  };

  if (!booted || !ready || !scene) {
    return (
      <div className="flex h-screen w-screen items-center justify-center gap-3 bg-ink-950 text-sm text-fg-dim">
        <Loader2 size={16} className="animate-spin" />
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-ink-950 text-fg">
      <Toolbar
        draftName={draftName}
        currentDraftId={draftId}
        drafts={drafts}
        lastSavedAt={lastSavedAt}
        canUndo={canUndo}
        canRedo={canRedo}
        onRename={(name) => useEditorStore.getState().setName(name)}
        onUndo={() => useEditorStore.getState().undo()}
        onRedo={() => useEditorStore.getState().redo()}
        onAddDevice={() => setPicker({ open: true, mode: 'add' })}
        onExport={() => setExportOpen(true)}
        onOpenDraft={(id) => void openDraft(id)}
        onNewDraft={() => void startNewDraft()}
        onRefreshDrafts={() => void refreshDrafts()}
        onExportProject={() => void handleExportProject()}
        onImportProject={(file) => void handleImportProject(file)}
      />

      <div className="flex min-h-0 flex-1">
        <AssetPanel
          assets={assets}
          selectedAssetId={selectedDevice?.assetId ?? null}
          onUse={(asset) => {
            const state = useEditorStore.getState();
            if (
              state.selectedId &&
              state.scene.devices.some((device) => device.id === state.selectedId)
            ) {
              state.assignAsset(asset.id);
            } else {
              state.addDevice(defaultFrameForAsset(catalog, asset), asset.id);
            }
          }}
          onUpload={(files) => void handleUpload(files)}
          onDelete={(id) => void handleRemoveAsset(id)}
        />

        <CanvasStage catalog={catalog} onAddDevice={() => setPicker({ open: true, mode: 'add' })} />

        <Inspector
          catalog={catalog}
          onChangeFrame={() => setPicker({ open: true, mode: 'replace' })}
          onAddDevice={() => setPicker({ open: true, mode: 'add' })}
        />
      </div>

      <FramePicker
        open={picker.open}
        mode={picker.mode}
        catalog={catalog}
        currentFrameId={selectedDevice?.frameId}
        onSelect={applyFrame}
        onClose={() => setPicker({ open: false, mode: 'add' })}
        onImported={() => {
          void refreshCatalog();
          void refreshDrafts();
        }}
      />

      <ExportDialog
        open={exportOpen}
        scene={scene}
        catalog={catalog}
        onClose={() => setExportOpen(false)}
      />

      <Toaster />
    </div>
  );
}
