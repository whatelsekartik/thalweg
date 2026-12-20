import { Canvas } from "@react-three/fiber";
import { useSim } from "@/store";
import Rig from "./CameraRig";
import Terrain from "./TerrainDiorama";
import Pins from "./CalloutPins";
import Overlays from "./Overlays";
import Actors from "./Actors";
import Gate from "./hardware/CreekGate";
import Raft from "./hardware/ChannelRaft";
import { useEffect, useState } from "react";
export default function World() {
  const cam = useSim((s) => s.cam),
    fog = useSim((s) => s.fog),
    [web, set] = useState<boolean | null>(null);
  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    set(!!gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }, []);
  if (web === null) return null;
  if (!web)
    return (
      <div className="fallback">
        WebGL 2 unavailable. Enable hardware acceleration to view the basin.
        Engineering tools remain available.
      </div>
    );
  return (
    <Canvas
      orthographic
      dpr={[1, 1.65]}
      camera={{ position: [-38, 72, 100], near: 0.1, far: 500 }}
      gl={{ antialias: true, alpha: true }}
    >
      <Rig />
      <hemisphereLight args={["#f8fbff", "#9da7ac", 1.58]} />
      <directionalLight position={[-50, 55, -22]} intensity={2.25} />
      {cam < 4 ? (
        <>
          <fog
            attach="fog"
            args={["#929fa9", 140 - fog * 0.8, 240 - fog * 0.7]}
          />
          <Terrain />
          <Overlays />
          <Actors />
        </>
      ) : cam === 4 ? (
        <Gate inspect />
      ) : (
        <Raft inspect />
      )}
      <Pins />
    </Canvas>
  );
}
