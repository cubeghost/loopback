import { usePermission } from "@reactuses/core";
import { useEffect, useState } from "react";
import { useShallow } from "zustand/shallow";

import Logo from "./assets/logo_2_5.gif";
import { Credits } from "./components/Credits";
import { Feedback } from "./components/feedback/Feedback";
import { HydraCode } from "./components/hydra/HydraCode";
import { Hydra } from "./components/hydra/HydraFrame";
import { Input } from "./components/input/Input";
import { Mixer } from "./components/mixer/Mixer";
import { PermissionsModal } from "./components/permissions/PermissionsModal";
import { PermissionsPrompts } from "./components/permissions/PermissionsPrompts";
import { AssetModal } from "./components/picker/AssetModal";
import { HYDRA_HEIGHT, HYDRA_WIDTH } from "./constants";
import { useSketch } from "./state/sketch";

import "./App.css";

function App() {
  const { setFeedback, setInputSource } = useSketch(
    useShallow((state) => ({
      setFeedback: state.setFeedback,
      setInputSource: state.setInputSource,
    })),
  );
  const [permissionsModal, setPermissionsModal] = useState(true);
  const microphone = usePermission({ name: "microphone" });
  const camera = usePermission({ name: "camera" });

  useEffect(() => {
    if (camera === "granted") {
      setInputSource(0, {
        type: "camera",
      });
    }
  }, [camera, setInputSource]);

  useEffect(() => {
    if (microphone === "granted") {
      setFeedback({ audioReactive: true });
    }
  }, [microphone, setFeedback]);

  return (
    <>
      {(microphone === "prompt" || camera === "prompt") && permissionsModal && (
        <PermissionsModal open={permissionsModal} onClose={() => setPermissionsModal(false)} />
      )}
      <div
        className="app"
        style={
          {
            "--hydra-width": `${HYDRA_WIDTH}px`,
            "--hydra-height": `${HYDRA_HEIGHT}px`,
          } as React.CSSProperties
        }
      >
        <h1 className="logo">
          <img src={Logo} alt="loopback" />
        </h1>

        <div className="upper">
          <Input index={0} />
          <Input index={1} />

          <Hydra enableAudio={microphone === "granted"} />
        </div>

        <div className="modifiers">
          <Mixer />
          <Feedback enableAudio={microphone === "granted"} />
        </div>

        <HydraCode />

        <AssetModal />

        <Credits />
        {!permissionsModal && <PermissionsPrompts />}
      </div>
    </>
  );
}

export default App;
