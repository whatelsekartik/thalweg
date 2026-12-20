export function radar(
  gain: number,
  fog: number,
  rain: number,
  silt = 0,
  rcs = -20,
) {
  const lambda = 299792458 / 77e9,
    loss = fog / 100 + (15 * rain) / 50;
  const margin = (r: number) =>
    12 +
    2 * gain +
    rcs +
    20 * Math.log10(lambda) -
    30 * Math.log10(4 * Math.PI) -
    40 * Math.log10(r) -
    (2 * loss * r) / 1000 +
    123 +
    10;
  let lo = 0,
    hi = 300;
  for (let i = 0; i < 32; i++) {
    const r = (lo + hi) / 2;
    if (margin(r) > 0) lo = r;
    else hi = r;
  }
  return {
    range: lo,
    loss,
    acoustic: 1 - 0.007 * silt,
    swayHz: (2 * 0.2) / lambda,
  };
}
