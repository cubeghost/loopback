import { type ChangeEvent } from "react";
import { useShallow } from "zustand/shallow";

import { VIDEO_ASSETS } from "../../assets";
import { useSoundEffects } from "../../hooks/useSoundEffects";
import { useSketch, type InputKey } from "../../state/sketch";

import "./AssetPicker.css";

interface AssetPickerProps {
  input: InputKey;
}

export function AssetPicker({ input }: AssetPickerProps) {
  const { source, setSource } = useSketch(
    useShallow((state) => ({
      source: state.sources[input],
      setSource: state.setInputSource,
    })),
  );
  const value = "videoUrl" in source ? source.videoUrl : null;
  const [play] = useSoundEffects("click_subtle");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setSource(input, { videoUrl: event.target.value });
    play();
  }

  return (
    <div className="asset-picker">
      {VIDEO_ASSETS.map((asset) => (
        <label key={asset.id}>
          <figure>
            <img src={asset.thumbUrl} height={200} key={asset.id} />
            {"attribution" in asset ? <figcaption>{asset.attribution}</figcaption> : null}
          </figure>
          <input
            type="radio"
            name="asset"
            value={asset.videoUrl}
            checked={asset.videoUrl === value}
            onChange={handleChange}
          />
        </label>
      ))}
    </div>
  );
}
