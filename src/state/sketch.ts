import { create } from "zustand";
import { type BlendMode } from "../constants";
import { VIDEO_ASSETS } from "../assets";
import type { Effect } from "../effects";
import { createJSONStorage, persist } from "zustand/middleware";
import { crushStorage } from "./url-store";
import {
  typedFromEntries,
  typedObjectEntries,
  typedObjectKeys,
} from "../utils";

export type SketchSource =
  | {
      type: "camera";
      cameraIndex: number | string;
    }
  | {
      type: "video";
      videoUrl: string;
    }
  | {
      type: "screen";
    }
  | { type: "noise"; noiseScale: string; noiseSpeed: string };

const DEFAULT_SOURCE_VALUES: {
  [K in SketchSource["type"]]: Omit<Extract<SketchSource, { type: K }>, "type">;
} = {
  camera: { cameraIndex: "" },
  video: { videoUrl: "" },
  screen: {},
  noise: { noiseScale: "1", noiseSpeed: "0.5" },
} as const;
const SOURCE_VALUE_KEYS: {
  [K in SketchSource["type"]]: (keyof Omit<
    Extract<SketchSource, { type: K }>,
    "type"
  >)[];
} = {
  camera: ["cameraIndex"],
  video: ["videoUrl"],
  screen: [],
  noise: ["noiseScale", "noiseSpeed"],
} as const;

export type SketchEffect = {
  id: Effect["id"];
  color: boolean;
};

export interface SketchFeedback {
  scale: number;
  offset: number;
  threshold: number;
  intensity: number;
  audioReactive: boolean;
  audioReactiveAmount: number;
  mask: boolean;
  followCursor: boolean;
}

export type InputKey = 0 | 1;

export interface SketchState {
  sources: {
    [K in InputKey]: SketchSource;
  };
  setInputSource: (index: InputKey, source: Partial<SketchSource>) => void;

  effects: {
    [K in InputKey]: SketchEffect;
  };
  setInputEffect: (index: InputKey, effect: Partial<SketchEffect>) => void;

  feedback: SketchFeedback;
  setFeedback: (partial: Partial<SketchFeedback>) => void;

  blend: string;
  setBlend: (blend: string) => void;
  blendMode: BlendMode["id"];
  setBlendMode: (blendMode: BlendMode["id"]) => void;
}

export const useSketch = create<SketchState>()(
  persist(
    (set) => ({
      sources: {
        0: {
          type: "video",
          videoUrl: VIDEO_ASSETS.find((v) => v.id === "homer")!.videoUrl,
        },
        1: {
          type: "video",
          videoUrl: VIDEO_ASSETS[0].videoUrl,
        },
      },
      setInputSource: (index, source) =>
        set((state) => {
          const currentSource = state.sources[index];
          const sourceDefaults =
            source.type && source.type !== currentSource.type
              ? DEFAULT_SOURCE_VALUES[source.type]
              : {};
          return {
            sources: {
              ...state.sources,
              [index]: {
                ...sourceDefaults,
                ...currentSource,
                ...source,
              } as SketchSource, // we merge properties from other source types as a way of saving previous state
            },
          };
        }),

      effects: {
        0: {
          id: "1",
          color: true,
        },
        1: {
          id: "0",
          color: true,
        },
      },
      setInputEffect: (index, effect) =>
        set((state) => ({
          effects: {
            ...state.effects,
            [index]: {
              ...state.effects[index],
              ...effect,
            },
          },
        })),

      feedback: {
        threshold: 0.1,
        scale: 1,
        offset: 1,
        intensity: 0.01,
        audioReactive: false,
        audioReactiveAmount: 1,
        mask: false,
        followCursor: false,
      },
      setFeedback: (partial) =>
        set((state) => ({ feedback: { ...state.feedback, ...partial } })),

      blend: "0",
      setBlend: (blend) => set({ blend }),
      blendMode: "blend",
      setBlendMode: (blendMode) => set({ blendMode }),
    }),
    {
      name: "sketch",
      version: 1,
      storage: createJSONStorage(() => crushStorage),
      partialize: (state) => ({
        ...state,
        sources: typedFromEntries(
          typedObjectEntries(state.sources).map(([index, source]) => {
            const partialSource = { ...source };

            // cameraIndex is user/device-specific
            if (partialSource.type === "camera") {
              Reflect.deleteProperty(partialSource, "cameraIndex");
            }

            // remove values for other source types
            typedObjectKeys(partialSource).forEach((key) => {
              if (key === "type") return;
              if (SOURCE_VALUE_KEYS[partialSource.type].includes(key)) return;
              Reflect.deleteProperty(partialSource, key);
            });

            return [index, partialSource];
          }),
        ),
      }),
    },
  ),
);
