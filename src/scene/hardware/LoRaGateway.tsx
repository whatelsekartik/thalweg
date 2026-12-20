import { Box, Rod, Wire, dark } from "./Parts";
export default function Tower() {
  return (
    <group position={[26, 2.48, 21.8]}>
      <Box p={[0, -0.65, 0]} s={[9, 1.5, 4.4]} c="#858479" />
      <Box p={[-2, 0.72, 0]} s={[2.9, 1.42, 2]} />
      <Box p={[-2, 1.49, 0]} s={[3.2, 0.2, 2.25]} c={dark} />
      {[-1, 1].map((a) => (
        <group key={a}>
          <Box p={[1, 3, a * 0.55]} s={[0.15, 6, 0.15]} r={[a * 0.13, 0, 0]} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Wire
              key={i}
              points={[
                [1, i, a * (0.95 - i * 0.13)],
                [1, i + 1, -a * (0.82 - i * 0.13)],
              ]}
            />
          ))}
          <Box p={[1, 5.9, a * 0.4]} s={[0.3, 1.7, 0.26]} />
        </group>
      ))}
      <Rod p={[1, 6.8, 0]} h={3} />
    </group>
  );
}
