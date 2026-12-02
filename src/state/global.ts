import { create } from "zustand";
import type { InputKey } from "./sketch";

interface GlobalState {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;

  assetPicker: null | InputKey;
  openAssetPicker: (key: InputKey) => void;
  closeAssetPicker: () => void;
}

export const useGlobalState = create<GlobalState>()((set) => ({
  soundEnabled: true,
  setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),

  assetPicker: null,
  openAssetPicker: (key) => set({ assetPicker: key }),
  closeAssetPicker: () => set({ assetPicker: null }),
}));
