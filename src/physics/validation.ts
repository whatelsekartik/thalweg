import { radar } from "./radarPhysics";
import { tide } from "./flowField";
export function checks(v = 0.7, u = 2, g = 12) {
  let slack = 0,
    d = 0;
  for (let i = 0; i < 10000; i++) {
    if (Math.abs(tide((i * 12.42) / 10000)) < v) slack++;
    d += (u * 3000) / v / 10000;
  }
  return [
    ["Drift · m", d, (u * 3000) / v],
    [
      "Slack · %",
      slack / 100,
      (200 / Math.PI) * Math.asin(Math.min(1, v / 1.2)),
    ],
    [
      "Head · m",
      radar(g, 0, 0).range,
      (10 ** ((145 + 2 * g - 20) / 40) * Math.sqrt(299792458 / 77e9)) /
        (4 * Math.PI) ** 0.75,
    ],
  ] as const;
}
