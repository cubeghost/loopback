import { BLEND_MODES } from "./constants";
import { EFFECTS } from "./effects";
import type {
  InputKey,
  SketchEffect,
  SketchSource,
  SketchState,
} from "./state/sketch";
import {
  notFalse,
  typedFromEntries,
  typedObjectEntries,
  typedObjectKeys,
} from "./utils";

const MOUSE_POSITIONS = [
  "x = () => (-mouse.x/width)+.5",
  "y = () => (-mouse.y/height)+.5",
].join("\n");

const EFFECTS_MAP = new Map(EFFECTS.map((effect) => [effect.id, effect.code]));
const BLEND_MODES_MAP = new Map(BLEND_MODES.map((mode) => [mode.id, mode.fn]));

const fmt = (n: number) => (Number.isInteger(n) ? n.toFixed(0) : n.toFixed(2));

function generateHydraFeedbackCode(
  o: string,
  feedback: SketchState["feedback"],
) {
  const {
    threshold,
    intensity,
    scale,
    offset,
    audioReactive,
    audioReactiveAmount,
    mask,
    followCursor,
  } = feedback;

  const scaleValue = audioReactive
    ? `() => (${fmt(scale)} + a.fft[0] * ${fmt(audioReactiveAmount)})`
    : `${fmt(scale)}`;

  const maskTransform = mask
    ? `.mask(shape(24,0.4,0)${followCursor ? ".scroll(()=>-x(),()=>-y())" : ""})`
    : false;

  const lumaTransform =
    threshold >= 0
      ? `.luma(${fmt(threshold)},1e-6)`
      : `.invert(1).luma(Math.abs(${fmt(threshold)}),1e-6).invert(1)`;

  return [
    `src(${o})`,
    `  .layer(`,
    `    src(o2)`,
    lumaTransform,
    maskTransform,
    followCursor ? `.scroll(()=>x(),()=>y())` : false,
    `  )`,
    `  .modulateScale(src(${o}).scale(1 + ${fmt(intensity)}),${scaleValue},${fmt(offset)})`,
    `  .out(${o})`,
  ]
    .filter(notFalse)
    .join("\n");
}

function generateHydraEffectsCode(sketch: SketchState) {
  const inputs = mergeInputs(sketch);
  return typedObjectEntries(inputs).map(([index, input]) => {
    let source = (() => {
      switch (input.source.type) {
        case "camera":
        case "video":
        case "screen":
          return `src(s${index})`;
        case "noise":
          return `noise(${input.source.noiseScale}, ${input.source.noiseSpeed})`;
      }
    })();
    // source += `.scale(0.5)`;
    if (input.effect.id && !!EFFECTS_MAP.get(input.effect.id)) {
      source += EFFECTS_MAP.get(input.effect.id)?.(input.effect.color);
    }
    // source += `.out(o${index})`;
    source += `.scale(0.5).out(o${index})`;
    return source;
  });
}

function generateHydraBlendCode(sketch: SketchState) {
  const bg = sketch.feedback.threshold >= 0 ? "solid(0,0,0)" : "solid(1,1,1)";
  const blendFn = BLEND_MODES_MAP.get(sketch.blendMode);
  if (blendFn) {
    return `${bg}.layer(src(o0))${blendFn(sketch.blend)}.out(o2)`;
  }
  return `${bg}.src(o0).out(o2)`;
}

// merge source and effect dicts
type SketchInputs = {
  [K in InputKey]: { source: SketchSource; effect: SketchEffect };
};
function mergeInputs(sketch: SketchState): SketchInputs {
  return typedFromEntries(
    typedObjectKeys(sketch.sources).map((key) => [
      key,
      {
        source: sketch.sources[key],
        effect: sketch.effects[key],
      },
    ]),
  );
}

export function generateHydraRender(sketch: SketchState) {
  const o = "o3";
  const code = [
    sketch.feedback.followCursor ? MOUSE_POSITIONS : false,
    ...generateHydraEffectsCode(sketch),
    generateHydraBlendCode(sketch),
    "",
    generateHydraFeedbackCode(o, sketch.feedback),
    "",
    `render(${o})`,
  ];

  return code.filter(notFalse).join("\n");
}

export function generateHydraInitializer(
  index: InputKey,
  source: SketchSource,
) {
  switch (source.type) {
    case "camera":
      return `s${index}.initCam(${source.cameraIndex ?? ""})`;
    case "video":
      return `s${index}.initVideo("${source.videoUrl ?? ""}")`;
    case "screen":
      return `s${index}.initScreen()`;
    default:
      return false;
  }
}

export function generateHydraInitializers(sketch: SketchState) {
  return Object.values(sketch.sources)
    .map((source, index) => generateHydraInitializer(index as InputKey, source))
    .filter(notFalse)
    .join("\n");
}

export function generateHydraCode(sketch: SketchState) {
  return [generateHydraInitializers(sketch), generateHydraRender(sketch)]
    .filter(notFalse)
    .join("\n\n");
}
