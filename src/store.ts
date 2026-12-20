import { create } from "zustand";
export const layers = [
  "Flow vectors",
  "Boundary belief band",
  "Ghost drifters",
  "Landing ellipse",
  "NO-CHASE zone",
  "Wake forensics",
  "LoRa packets",
  "Coverage lobes",
];
export const cameras = [
  "Overview",
  "Wide channel",
  "Narrow creek",
  "Landing zone",
  "Gate X-ray",
  "Raft X-ray",
];
export const base = {
  step: 0,
  cycle: false,
  play: false,
  paused: false,
  cam: 0,
  zoom: 1,
  revision: 0,
  panel: "",
  flood: 0.24,
  hour: 3.1,
  auto: false,
  fog: 0,
  rain: 0,
  silt: 0,
  gain: 12,
  limit: 0.8,
  mode: 0,
  layers: [true, true, true, false, false, false, false, false],
  traffic: [] as number[],
  actor: 0,
  explode: true,
  level: 0,
  manual: false,
};
export const useSim = create(() => base),
  set = useSim.setState,
  get = useSim.getState;
export const clock = { grounded: 0, t: 0, start: 0, f: 0.24, age: 0 };
export function fly(cam: number) {
  set({
    cam,
    revision: get().revision + 1,
    zoom: 1,
    panel: cam >= 4 ? "hardware" : "",
  });
}
export function story(step: number) {
  clock.start = clock.t;
  clock.age = 0;
  set({
    ...base,
    revision: get().revision,
    cycle: step === 0,
    step,
    play: get().play,
    flood: [0.24, 1, 0.33, 0.18, 0.45, 0.25][step],
    fog: step === 1 ? 100 : 0,
    rain: step === 1 ? 50 : 0,
    hour: step === 4 ? 0.5 : 3.1,
    mode: step === 1 ? 2 : 0,
    traffic: [[], [], [0], [4, 5], [1], [6, 7, 8]][step],
    actor: [0, 0, 0, 4, 1, 7][step],
    layers: [
      true,
      step < 2,
      true,
      step === 4,
      step === 4,
      false,
      step === 1,
      step === 1,
    ],
  });
  fly([0, 0, 2, 2, 3, 2][step]);
}
