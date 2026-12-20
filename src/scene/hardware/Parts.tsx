import { Line } from "@react-three/drei";
export type Point = [number, number, number];
export const steel = "#b7c0c4",
  dark = "#28333b",
  gold = "#db9d3b";
export function Box({
  p,
  s,
  c = steel,
  r = [0, 0, 0],
}: {
  p: Point;
  s: Point;
  c?: string;
  r?: Point;
}) {
  return (
    <mesh position={p} rotation={r}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} metalness={0.24} roughness={0.58} />
    </mesh>
  );
}
export function Rod({
  p,
  h,
  w = 0.04,
  c = steel,
}: {
  p: Point;
  h: number;
  w?: number;
  c?: string;
}) {
  return (
    <mesh position={p}>
      <cylinderGeometry args={[w, w, h, 16]} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
export function Wire({ points, c = steel }: { points: Point[]; c?: string }) {
  return <Line points={points} color={c} lineWidth={1.3} />;
}
