import { create } from 'zustand';
import {
  createDeviceLayer,
  createId,
  duplicateDevice,
  moveDeviceOrder,
  patchDevice,
  removeDevice,
  resizeCanvas,
  withDevice,
  MIN_DEVICE_WIDTH,
  MAX_DEVICE_WIDTH,
  type DeviceLayer,
  type FrameDefinition,
  type Scene,
  type SceneBackground,
} from '@mockup-deck/core';
import type { AssetMeta } from '@/lib/storage/db';

const HISTORY_LIMIT = 60;

interface EditorState {
  scene: Scene;
  selectedId: string | null;
  assets: AssetMeta[];
  draftId: string;
  draftName: string;
  past: Scene[];
  future: Scene[];
  ready: boolean;
  lastSavedAt: number | null;

  init: (payload: {
    scene: Scene;
    assets: AssetMeta[];
    draftId: string;
    draftName: string;
  }) => void;
  setAssets: (assets: AssetMeta[]) => void;
  addAsset: (asset: AssetMeta) => void;
  removeAsset: (id: string) => void;
  setName: (name: string) => void;
  setDraft: (id: string, name: string) => void;
  markSaved: (at: number) => void;

  select: (id: string | null) => void;
  setScene: (scene: Scene, push?: boolean) => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  addDevice: (frame: FrameDefinition, assetId?: string | null) => void;
  updateDevice: (id: string, patch: Partial<Omit<DeviceLayer, 'id'>>, push?: boolean) => void;
  deleteDevice: (id: string) => void;
  duplicateSelected: () => void;
  reorderSelected: (delta: number) => void;
  assignAsset: (assetId: string | null) => void;
  setCanvasSize: (width: number, height: number, push?: boolean) => void;
  setBackground: (background: SceneBackground, push?: boolean) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  scene: null as unknown as Scene,
  selectedId: null,
  assets: [],
  draftId: '',
  draftName: '',
  past: [],
  future: [],
  ready: false,
  lastSavedAt: null,

  init: ({ scene, assets, draftId, draftName }) =>
    set({
      scene,
      assets,
      draftId,
      draftName,
      selectedId: scene.devices[0]?.id ?? null,
      past: [],
      future: [],
      ready: true,
      lastSavedAt: null,
    }),

  setAssets: (assets) => set({ assets }),
  addAsset: (asset) =>
    set((state) => ({ assets: [asset, ...state.assets.filter((item) => item.id !== asset.id)] })),
  removeAsset: (id) =>
    set((state) => ({
      assets: state.assets.filter((asset) => asset.id !== id),
      scene: {
        ...state.scene,
        devices: state.scene.devices.map((device) =>
          device.assetId === id ? { ...device, assetId: null } : device,
        ),
        canvas: {
          ...state.scene.canvas,
          background:
            state.scene.canvas.background.type === 'image' &&
            state.scene.canvas.background.assetId === id
              ? { type: 'solid', color: '#f4f6fa' }
              : state.scene.canvas.background,
        },
      },
    })),
  setName: (draftName) => set({ draftName }),
  setDraft: (draftId, draftName) => set({ draftId, draftName }),
  markSaved: (at) => set({ lastSavedAt: at }),

  select: (selectedId) => set({ selectedId }),

  setScene: (scene, push = true) =>
    set((state) => ({
      scene,
      past: push ? [...state.past, state.scene].slice(-HISTORY_LIMIT) : state.past,
      future: push ? [] : state.future,
    })),

  pushHistory: () =>
    set((state) => ({
      past: [...state.past, state.scene].slice(-HISTORY_LIMIT),
      future: [],
    })),

  undo: () => {
    const state = get();
    if (state.past.length === 0) return;
    const next = state.past[state.past.length - 1]!;
    const stillSelected = next.devices.some((device) => device.id === state.selectedId);
    set({
      scene: next,
      past: state.past.slice(0, -1),
      future: [state.scene, ...state.future].slice(0, HISTORY_LIMIT),
      selectedId: stillSelected ? state.selectedId : null,
    });
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return;
    const next = state.future[0]!;
    const stillSelected = next.devices.some((device) => device.id === state.selectedId);
    set({
      scene: next,
      past: [...state.past, state.scene].slice(-HISTORY_LIMIT),
      future: state.future.slice(1),
      selectedId: stillSelected ? state.selectedId : null,
    });
  },

  addDevice: (frame, assetId = null) => {
    const state = get();
    const layer = createDeviceLayer(frame, state.scene.canvas, { assetId });
    if (state.scene.devices.length > 0) {
      const offset = state.scene.devices.length * 24;
      layer.x += offset;
      layer.y += offset;
    }
    set({
      scene: withDevice(state.scene, layer),
      selectedId: layer.id,
      past: [...state.past, state.scene].slice(-HISTORY_LIMIT),
      future: [],
    });
  },

  updateDevice: (id, patch, push = false) => {
    const state = get();
    const next = patchDevice(state.scene, id, patch);
    if (next === state.scene) return;
    set({
      scene: next,
      past: push ? [...state.past, state.scene].slice(-HISTORY_LIMIT) : state.past,
      future: push ? [] : state.future,
    });
  },

  deleteDevice: (id) => {
    const state = get();
    set({
      scene: removeDevice(state.scene, id),
      selectedId: state.selectedId === id ? null : state.selectedId,
      past: [...state.past, state.scene].slice(-HISTORY_LIMIT),
      future: [],
    });
  },

  duplicateSelected: () => {
    const state = get();
    if (!state.selectedId) return;
    const next = duplicateDevice(state.scene, state.selectedId);
    if (next === state.scene) return;
    const created = next.devices[next.devices.length - 1];
    set({
      scene: next,
      selectedId: created?.id ?? state.selectedId,
      past: [...state.past, state.scene].slice(-HISTORY_LIMIT),
      future: [],
    });
  },

  reorderSelected: (delta) => {
    const state = get();
    if (!state.selectedId) return;
    set({
      scene: moveDeviceOrder(state.scene, state.selectedId, delta),
      past: [...state.past, state.scene].slice(-HISTORY_LIMIT),
      future: [],
    });
  },

  assignAsset: (assetId) => {
    const state = get();
    if (!state.selectedId) return;
    const next = patchDevice(state.scene, state.selectedId, { assetId });
    set({
      scene: next,
      past: [...state.past, state.scene].slice(-HISTORY_LIMIT),
      future: [],
    });
  },

  setCanvasSize: (width, height, push = true) => {
    const state = get();
    set({
      scene: resizeCanvas(state.scene, width, height, true),
      past: push ? [...state.past, state.scene].slice(-HISTORY_LIMIT) : state.past,
      future: push ? [] : state.future,
    });
  },

  setBackground: (background, push = true) => {
    const state = get();
    set({
      scene: { ...state.scene, canvas: { ...state.scene.canvas, background } },
      past: push ? [...state.past, state.scene].slice(-HISTORY_LIMIT) : state.past,
      future: push ? [] : state.future,
    });
  },
}));

export function clampDeviceWidth(width: number): number {
  return Math.round(Math.min(Math.max(width, MIN_DEVICE_WIDTH), MAX_DEVICE_WIDTH));
}

export function newDraftId(): string {
  return createId('draft');
}
