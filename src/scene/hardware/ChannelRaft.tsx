import { Box, Rod, Wire, dark, gold } from "./Parts";
import { useRef } from "react";
import { Group } from "three";
import { useFrame } from "@react-three/fiber";
import { fly, clock, useSim } from "@/store";
export default function Raft({ inspect = false }: { inspect?: boolean }) {
  const radar = useRef<Group>(null!),
    e = Number(useSim((s) => s.explode) && inspect);
  useFrame(() => (radar.current.rotation.y = clock.t * 1.8));
  return (
    <group
      onClick={(ev) => {
        ev.stopPropagation();
        if (!inspect) fly(5);
      }}
    >
      {[-1, 1].map((a) => (
        <group key={a} position-z={a * (1 + e * 0.65)}>
          <Box p={[0, 0.08, 0]} s={[5, 0.6, 0.67]} c={dark} />
          <Box p={[0, 0.29, 0]} s={[5.01, 0.1, 0.7]} c={gold} />
          {[-2, -1, 0, 1, 2].map((x) => (
            <Rod key={x} p={[x, 0.77, 0]} h={0.65} />
          ))}
          <Wire
            points={[
              [-2, 1.07, 0],
              [2, 1.07, 0],
            ]}
          />
        </group>
      ))}
      <Box p={[0, 0.46, 0]} s={[4.86, 0.22, 2.57]} />
      <group position-y={e * 0.53}>
        <Box p={[-0.45, 1, 0]} s={[1.95, 1, 1.83]} />
        <Box p={[-0.45, 1.28, 0]} s={[1.97, 0.39, 1.85]} c={dark} />
        <Box p={[-0.45, 1.57, 0]} s={[2.25, 0.14, 2]} />
        <Rod p={[0, 2.06, 0]} h={1.1} w={0.1} />
        <Rod p={[-1.25, 2.23, 0]} h={1.3} />
        <Rod p={[-0.85, 1.84, 0]} h={0.34} w={0.21} c={dark} />
      </group>
      <group ref={radar} position-y={2.66 + e * 1.1}>
        <Box p={[0, 0, 0]} s={[2.2, 0.19, 0.22]} />
        <Rod p={[0, 0, 0]} h={0.3} w={0.23} />
      </group>
      <Box p={[1.47, 0.87, 0]} s={[1.3, 0.62, 1.6]} c={dark} />
      <Wire
        points={[
          [2, 1, 0],
          [2.6, 0.8, 0],
          [2.6, -1, 0],
        ]}
      />
      <Rod p={[2.6, -1, 0]} h={0.5} w={0.12} c={gold} />
    </group>
  );
}
