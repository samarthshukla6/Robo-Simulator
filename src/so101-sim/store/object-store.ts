import { create } from "zustand";
import type { SceneObject, SceneObjectType } from "@so101/types/object";
import { createSceneObject, nextColor } from "@so101/lib/scene-objects/registry";

interface ObjectStore {
  objects: SceneObject[];
  selectedId: string | null;
  colorCursorByType: Record<SceneObjectType, number>;

  spawnObject: (type: SceneObjectType) => string;
  updateTransform: (id: string, patch: Partial<Pick<SceneObject, "position" | "rotation" | "velocity">>) => void;
  removeObject: (id: string) => void;
  setSelected: (id: string | null) => void;
  clearObjects: () => void;
}

export const useObjectStore = create<ObjectStore>((set, get) => ({
  objects: [],
  selectedId: null,
  colorCursorByType: {
    cuboid: 0,
    cylinder: 0,
    pen: 0,
    penholder: 0,
    ball: 0,
  },

  spawnObject: (type) => {
    const cursor = get().colorCursorByType[type];
    const color = nextColor(type, cursor);
    const object = createSceneObject(type, color);
    set((state) => ({
      objects: [...state.objects.map((entry) => ({ ...entry, selected: false })), object],
      selectedId: object.id,
      colorCursorByType: {
        ...state.colorCursorByType,
        [type]: cursor + 1,
      },
    }));
    return object.id;
  },

  updateTransform: (id, patch) =>
    set((state) => ({
      objects: state.objects.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              position: patch.position ?? entry.position,
              rotation: patch.rotation ?? entry.rotation,
              velocity: patch.velocity ?? entry.velocity,
            }
          : entry
      ),
    })),

  removeObject: (id) =>
    set((state) => ({
      objects: state.objects.filter((entry) => entry.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  setSelected: (id) =>
    set((state) => ({
      selectedId: id,
      objects: state.objects.map((entry) => ({ ...entry, selected: entry.id === id })),
    })),

  clearObjects: () => set({ objects: [], selectedId: null }),
}));
