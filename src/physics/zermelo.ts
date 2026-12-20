export function speed(u: number, w: number, x: number, y: number, v: number) {
  const q = v * v - (u * y - w * x) ** 2;
  return q < 0 ? 0 : Math.max(0, x * u + y * w + Math.sqrt(q));
}
export const hazard = (d: number, u: number, limit: number) =>
  d * Math.abs(u) >= limit;
// Local metric grid, 1 m cells. Current tangent to shore, destination on row 199.
export function solve(u: number, v: number, width = 24) {
  const n = 200,
    dist = new Float64Array(n * n).fill(Infinity),
    heap: number[][] = [];
  function push(i: number, t: number) {
    dist[i] = t;
    let j = heap.length;
    while (j && heap[(j - 1) >> 1][0] > t) {
      heap[j] = heap[(j - 1) >> 1];
      j = (j - 1) >> 1;
    }
    heap[j] = [t, i];
  }
  const origin = 100 + (199 - width) * n;
  push(origin, 0);
  const dirs = [];
  for (let x = -2; x <= 2; x++)
    for (let y = -2; y <= 2; y++) {
      if (x % 2 === 0 && y % 2 === 0) continue;
      const l = Math.hypot(x, y);
      if (!l) continue;
      const s = speed(u, 0, x / l, y / l, v);
      if (s) dirs.push([x, y, l / s]);
    }
  while (heap.length) {
    const [t, i] = heap[0],
      last = heap.pop()!;
    if (heap.length) {
      let j = 0;
      while (2 * j + 1 < heap.length) {
        let k = 2 * j + 1;
        if (heap[k + 1]?.[0] < heap[k][0]) k++;
        if (heap[k][0] >= last[0]) break;
        heap[j] = heap[k];
        j = k;
      }
      heap[j] = last;
    }
    if (t !== dist[i]) continue;
    for (const [x, y, c] of dirs) {
      if ((i % n) + x < 0 || (i % n) + x >= n) continue;
      const j = i + x + y * n;
      if (t + c < dist[j]) push(j, t + c);
    }
  }
  const shore = dist.slice(-n),
    eta = Math.min(...shore),
    zone = shore.reduce<number[]>((a, t, i) => {
      if (isFinite(t) && t <= eta * 1.25) a.push(i - 100);
      return a;
    }, []);
  return {
    eta,
    offset: shore.indexOf(eta) - 100,
    radius: zone.length / 2,
    dist,
  };
}

// Both the HUD and scene consume the same local landing prediction.
let previous:
  { u: number; prediction: Omit<ReturnType<typeof solve>, "dist"> } | undefined;
export function predict(u: number) {
  if (previous && previous.u === u) return previous.prediction;
  const { eta, radius, offset } = solve(u, 0.7);
  previous = { u, prediction: { eta, radius, offset } };
  return previous.prediction;
}
