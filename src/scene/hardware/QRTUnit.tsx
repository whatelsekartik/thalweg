import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Group } from "three";
import { clock, useSim } from "@/store";
import { Box, dark } from "./Parts";
import { Line } from "@react-three/drei";
export default function Unit({ to }: { to: number }) {
  const g = useRef<Group>(null!),
    run = useSim((s) => s.step === 4 || s.level >= 4);
  useFrame(
    () =>
      (g.current.position.x = run
        ? 20 +
          (to - 20) *
            Math.min(
              1,
              Math.max(
                0,
                (clock.age * 4 - 15) / (Math.abs(100 - to * 5) / 8 || 1),
              ),
            )
        : 20),
  );
  return (
    <>
      <Box p={[0, 1.09, 20]} s={[86, 2.43, 1.75]} c="#73736a" />
      <Line
        points={[
          [-43, 2.33, 20],
          [43, 2.33, 20],
        ]}
        dashed
        dashSize={0.65}
        gapSize={0.42}
        color="#ede1c5"
      />
      {run && (
        <Line
          points={[
            [20, 2.4, 20],
            [to, 2.4, 20],
            [to, 2.41, 18],
          ]}
          color="#5ec4a8"
          lineWidth={3}
        />
      )}
      <group ref={g} position-y={2.61} position-z={20}>
        <Box p={[0, 0, 0]} s={[2.15, 0.5, 1]} c={dark} />
        <Box p={[0.24, 0.42, 0]} s={[1.46, 0.5, 0.94]} />
        <Box p={[0, 0.73, 0]} s={[0.46, 0.18, 0.53]} c="#5ec4a8" />
      </group>
    </>
  );
}
