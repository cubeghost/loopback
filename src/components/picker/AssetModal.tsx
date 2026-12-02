import { useShallow } from "zustand/shallow";

import { useGlobalState } from "../../state/global";
import { AssetPicker } from "./AssetPicker";

import "./AssetModal.css";

export function AssetModal() {
  const { assetPicker, close } = useGlobalState(
    useShallow((state) => ({
      assetPicker: state.assetPicker,
      close: state.closeAssetPicker,
    })),
  );

  return (
    <dialog open={assetPicker !== null} onClose={close} closedby="any" className="asset-modal">
      <h2>
        assets <button onClick={close}>close</button>
      </h2>
      {assetPicker !== null && <AssetPicker input={assetPicker} />}
    </dialog>
  );
}
