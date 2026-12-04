import type { StateCreator } from "zustand";

export interface DockSlice {
  dockSize: number;
  dockMag: number;
  setDockSize: (v: number) => void;
  setDockMag: (v: number) => void;
}

export const createDockSlice: StateCreator<DockSlice> = (set) => ({
  dockSize: 50,
  // macOS magnifies to roughly 1.6x at the dock centre, not 2x.
  dockMag: 1.6,
  setDockSize: (v) => set(() => ({ dockSize: v })),
  setDockMag: (v) => set(() => ({ dockMag: v }))
});
