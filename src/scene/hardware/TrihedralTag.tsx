import { Box } from "./Parts";
export default function Tag() {
  return (
    <group>
      {[
        [0, 0.15, 0.15],
        [0.15, 0, 0.15],
        [0.15, 0.15, 0],
      ].map(([x, y, z], i) => (
        <Box
          key={i}
          p={[x, y, z]}
          s={[x * 2 + 0.02, y * 2 + 0.02, z * 2 + 0.02]}
          c="#5ec4a8"
        />
      ))}
    </group>
  );
}
