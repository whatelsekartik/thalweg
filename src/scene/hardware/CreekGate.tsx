import { Box, Rod, Wire, dark, gold } from "./Parts";
import { useSim, fly } from "@/store";
export default function Gate({ inspect = false }: { inspect?: boolean }) {
  const e = Number(useSim((s) => s.explode) && inspect);
  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        if (!inspect) fly(4);
      }}
    >
      <Rod p={[0, 0.1, 0]} w={0.94} h={0.34} c={gold} />
      <Rod p={[0, 0.29, 0]} w={0.8} h={0.09} c={dark} />
      <Rod p={[0, -0.1, 0]} w={0.75} h={0.17} c={dark} />
      <group position-y={e * 0.38}>
        <Box p={[0, 0.52, 0]} s={[1, 0.39, 0.76]} />
        <Box p={[0, 0.55, 0]} s={[1.02, 0.05, 0.78]} c={dark} />
        <Rod p={[0, 0.86, 0]} w={0.18} h={0.34} />
        <Rod p={[0, 0.91, 0]} w={0.21} h={0.1} c={gold} />
      </group>
      {[-1, 1].map((a) => (
        <group key={a}>
          <group position={[a * (0.24 + e * 0.95), 1.2 + e * 0.65, 0]}>
            <Box p={[0, 0, 0]} s={[0.4, 0.49, 0.68]} c={dark} />
            <Box p={[a * 0.2, 0, 0]} s={[0.06, 0.4, 0.57]} />
            {[-1, 1].map((b) => (
              <Rod key={b} p={[0, 0, b * 0.272]} w={0.025} h={0.51} />
            ))}
          </group>
          <Rod p={[a * 0.36, -0.53 - e * 0.9, 0]} w={0.105} h={0.54} c={dark} />
          <Rod p={[a * 0.36, -0.74 - e * 0.9, 0]} w={0.11} h={0.08} c={gold} />
          <Wire
            points={[
              [a * 0.36, 0, 0],
              [a * 0.36, -0.55 - e * 0.9, 0],
            ]}
          />
          <Rod p={[a * 0.9, 0.18, 0]} w={0.065} h={0.21} />
          <Wire
            c="#787977"
            points={[
              [a * 0.91, 0.15, 0],
              [a * 1.25, -0.92, 0],
              [a * 2, -1.68, 0],
            ]}
          />
        </group>
      ))}
      <group position-y={e * 1.3}>
        <Rod p={[0, 1.56, 0]} h={0.3} />
        <group position-y={1.82} rotation-x={0.28}>
          <Box p={[0, 0, 0]} s={[1.38, 0.09, 0.93]} />
          <Box p={[0, 0.05, 0]} s={[1.32, 0.02, 0.86]} c="#263949" />
          {Array.from({ length: 7 }, (_, i) => (
            <Box
              key={i}
              p={[i * 0.18 - 0.54, 0.064, 0]}
              s={[0.009, 0.01, 0.85]}
            />
          ))}
        </group>
      </group>
      <Rod p={[-0.65, 1.48, 0]} h={2.4} w={0.022} />
      <Rod p={[-0.65, 2.67, 0]} h={0.14} c={gold} />
      <Rod p={[0, -0.48, 0]} h={0.66} w={0.13} />
    </group>
  );
}
