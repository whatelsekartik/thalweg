export const actors = [
  "Tube + hyacinth",
  "Swimmer",
  "Slow mimic",
  "Cattle",
  "Passive log",
  "Anchored fisher",
  "Tagged fisher",
  "Cloned tag",
  "Engine boat",
  "River dolphin",
  "Scout drifter",
];
export const speeds = [0.3, 0.7, 0.08, 0.6, 0, 0, 3, 3, 3, 1, 0];
export function evidence(id: number, u: number, silt: number, hour: number) {
  const cross = [0.3, 0.7, 0.08, 0.6, 0, 0, 0.02, 0.02, 0.4, 0.45, 0][id],
    down = id === 5 ? -u : id >= 6 && id <= 8 ? 2.97 : 0,
    floor = 0.1 + silt * 0.0005,
    clone = id === 7,
    verified = id === 6,
    rhythm = [0.6, 1.3, 0.5, 0.9, 0, 0, 6, 6, 6, 0.22, 0][id];
  const prior = (hour < 6 ? 0.012 : 0.006) * (Math.abs(u) < 0.2 ? 1.4 : 1);
  const feasible = speeds[id] > 0 && cross * 1800 >= 24;
  const lr =
    (cross > floor ? 35 : 0.15) *
    (feasible ? 2 : 0.3) *
    (clone ? 10000 : verified ? 0.01 : 1) *
    (rhythm >= 0.5 && rhythm <= 2 ? 6 : rhythm === 0.22 ? 0.02 : 1);
  return {
    cross,
    down,
    floor,
    clone,
    verified,
    rhythm,
    prior,
    feasible,
    lr,
    p: (prior * lr) / (1 - prior + prior * lr),
  };
}
export function rates(
  n: number,
  a: number,
  tag: number,
  pattern: number,
  flag: number,
) {
  const single = (n * flag) / 300,
    layer = (n * (1 - tag / 100) * (1 - pattern / 100) * flag) / 100;
  return [single, layer].map((fa, i) => ({
    fa,
    precision:
      (100 * a * (i ? 0.81 : 0.96)) /
      Math.max(0.0001, fa + a * (i ? 0.81 : 0.96)),
  }));
}
