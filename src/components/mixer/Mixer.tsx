import { BLEND_MODES, type BlendMode } from "../../constants";
import { useSoundEffects } from "../../hooks/useSoundEffects";
import { useSketch } from "../../state/sketch";

import "./Mixer.css";

export function Mixer() {
  const { blend, blendMode, setBlend, setBlendMode } = useSketch();
  const [playClickSubtle] = useSoundEffects("click_subtle", {});
  const [playClickJuicy] = useSoundEffects("click_juicy", {
    volume: 0.25,
  });

  return (
    <div className="mixer surface">
      <div className="port port-horizontal port-input-1" />
      <div className="port port-horizontal port-input-2" />
      <fieldset>
        <legend>mixer</legend>
        <label className="control input-mixer">
          <span className="visually-hidden">mix from 0 (left input) to 1 (right input)</span>
          <input
            type="range"
            className="fader"
            value={blend}
            step={0.1}
            min={0}
            max={1}
            onChange={(event) => {
              setBlend(event.target.value);
              playClickJuicy();
            }}
          />
        </label>
        {/* <label>
          <select
            value={blendMode}
            onChange={(event) => {
              setBlendMode(event.target.value as BlendMode["id"]);
              playClickSubtle();
            }}
          >
            <button>
              <selectedcontent></selectedcontent>
            </button>
            {BLEND_MODES.map((mode) => (
              <option key={mode.id}>{mode.id}</option>
            ))}
          </select>
        </label> */}
        <label className="range-discrete">
          <datalist id="blend-modes">
            {BLEND_MODES.map((mode, index) => (
              <option key={mode.id} value={index}>
                {mode.id}
              </option>
            ))}
          </datalist>
          <input
            type="range"
            value={BLEND_MODES.findIndex((b) => b.id === blendMode)}
            // aria-valuetext={blendMode}
            min={0}
            max={BLEND_MODES.length - 1}
            list="blend-modes"
            onChange={(event) => {
              setBlendMode(BLEND_MODES[parseInt(event.target.value)].id);
              playClickSubtle();
            }}
          />
        </label>
      </fieldset>
      <div className="port port-horizontal port-output" />
    </div>
  );
}
