import type { SketchState } from "./state/sketch";

export const HYDRA_WIDTH = 640;
export const HYDRA_HEIGHT = 480;

type BlendAmount = SketchState["blend"];
export const BLEND_MODES = [
  {
    id: "blend",
    fn: (amount: BlendAmount) => `.blend(o1,${amount})`,
  },
  {
    id: "add",
    fn: (amount: BlendAmount) => `.add(o1,${amount})`,
  },
  {
    id: "subtract",
    fn: (amount: BlendAmount) => `.sub(o1,${amount})`,
  },
  {
    id: "multiply",
    fn: (amount: BlendAmount) => `.mult(o1,${amount})`,
  },
] as const;

export type BlendMode = (typeof BLEND_MODES)[number];
