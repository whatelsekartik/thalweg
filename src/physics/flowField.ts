export const tide = (hours: number, max = 1.2) =>
  max * Math.sin((2 * Math.PI * hours) / 12.42);
export const main = (x: number) =>
  -9 + 4 * Math.sin(0.103 * x + 0.4) + 1.6 * Math.cos(0.22 * x);
export const creek = (x: number) =>
  12 + 4 * Math.sin(0.17 * x + 0.6) + 1.6 * Math.cos(0.32 * x);
export const width = (x: number, f: number) =>
  10.8 + 1.65 * Math.cos(x * 0.15) + f * 3.3;
export const bars = [
  [-34, -2, 10, 3.3],
  [-21, 3, 11, 3.7],
  [-5, -3, 9, 2.7],
  [9, 3, 13, 3.8],
  [26, -2, 9, 3],
  [37, 4, 7, 2.1],
];
export function terrain(x: number, z: number, f: number) {
  const b = main(x),
    c = creek(x),
    d = z - b,
    noise =
      0.48 * Math.sin(x * 0.89 + z * 0.65) +
      0.31 * Math.sin(z * 1.9 - x * 0.74) +
      0.14 * Math.cos(x * 3 + z * 3);
  let h = (Math.abs(d) - width(x, f) + noise) * 0.48;
  for (const [a, o, l, r] of bars) {
    const dx = (x - a - f * 4) / l;
    if (Math.abs(dx) > 1.2) continue;
    const dz = (z - o - main(a) * 0.68 - b * 0.32 - 1.4 * dx) / r;
    h = Math.max(
      h,
      1.1 * (1 - dx * dx - dz * dz) + noise * 0.32 - f * (r < 3.2 ? 1.44 : 0.8),
    );
  }
  const branch = Math.abs(z - (c - 6 * Math.sin((x + 31) * 0.12))) - 1.3;
  return Math.min(
    h,
    (Math.abs(z - c) - 2.35 - f * 0.64 + noise * 0.44) * 0.84,
    x > -31 && x < -4 ? branch : 10,
    1.84 + 0.29 * Math.sin(x * 0.31 + z * 0.45) + noise * 0.36,
  );
}
export function velocity(x: number, z: number, f: number, hour: number) {
  const small = Math.abs(z - creek(x)) < 4;
  const path = small ? creek : main;
  const slope = (path(x + 0.01) - path(x - 0.01)) * 50;
  const u =
    (small ? tide(hour) : 1.2 + f) *
    Math.max(0.12, 1 - ((z - path(x)) / (small ? 3.2 : width(x, f))) ** 2);
  return [u, u * slope];
}
export const depth = (x: number, z: number, f: number) =>
  Math.max(0, -terrain(x, z, f));
export function survey(f: number) {
  let shifts = [];
  for (let x = -42; x < 42; x++) {
    let edge = (s: number) => {
      let z = main(x) + 17;
      while (terrain(x, z, s) > 0 && z > main(x)) z -= 0.1;
      return z;
    };
    shifts.push(Math.abs(edge(f) - edge(0)) * 5);
  }
  return [
    shifts.sort((a, b) => a - b)[42],
    bars.filter(([, , , r]) => f * (r < 3.2 ? 1.44 : 0.8) > 1.1).length,
  ];
}
// Least-cost path through 0.5-unit sections. Prefer depth; penalise sharp lateral shifts.
export function channel(f: number) {
  const trace: number[][] = [];
  let cost = Array(33).fill(0);
  for (let i = 0; i <= 172; i++) {
    const x = i / 2 - 43;
    trace.push([]);
    const next = [];
    for (let j = 0; j < 33; j++) {
      const z = main(x) + (j - 16) / 2;
      let best = Infinity,
        source = j;
      for (let k = Math.max(0, j - 2); k <= Math.min(j + 2, 32); k++) {
        const c = cost[k] + 1.5 * (k - j) ** 2;
        if (c < best) {
          best = c;
          source = k;
        }
      }
      trace[i][j] = source;
      next.push(
        best +
          Math.max(-1.4, terrain(x, z, f)) * 3 +
          0.011 * (j - 16) ** 2 +
          Math.max(0, -22 - z) * 9,
      );
    }
    cost = next;
  }
  let j = cost.indexOf(Math.min(...cost));
  const route: number[] = [];
  for (let i = 172; i >= 0; i--) {
    route[i] = main(i / 2 - 43) + (j - 16) / 2;
    j = trace[i][j];
  }
  return route.map((_, i) => {
    const window = route.slice(Math.max(0, i - 5), i + 6);
    return window.reduce((a, b) => a + b) / window.length;
  });
}
