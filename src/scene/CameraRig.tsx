import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { Vector3, OrthographicCamera } from "three";
import type { OrbitControls as Orbit } from "three-stdlib";
import { clock, get, set, story } from "@/store";
const presets = [
  [0, 0, 0, -0.37, 0.81, 1, 99],
  [0, 0, -8, -0.24, 0.52, 1, 45],
  [0, 0, 13, -0.34, 1.38, 1, 34],
  [2, 0, 13, 0.14, 1.45, 1, 45],
  [0, 1, 0, 0.72, 0.47, 1, 12],
  [0, 1, 0, 0.7, 0.53, 1, 14],
];
export default function Rig() {
  const controls = useRef<Orbit>(null!),
    revision = useRef(-1),
    active = useRef(true),
    acc = useRef(0),
    zoom = useRef(1),
    size = useThree((s) => s.size),
    last = useRef(0);
  useFrame(({ camera }, dt) => {
    const s = get(),
      c = controls.current;
    if (!c) return;
    acc.current += Math.min(0.25, dt);
    while (acc.current >= 1 / 60) {
      acc.current -= 1 / 60;
      clock.f += (s.flood - clock.f) * 0.035;
      if (!s.paused) {
        clock.t += 1 / 60;
        clock.age = clock.t - clock.start;
      }
    }
    if (clock.t - last.current > 0.18) {
      const elapsed = clock.t - last.current;
      last.current = clock.t;
      if (s.auto) set({ hour: (s.hour + elapsed * 0.35) % 12.42 });
      if ((s.cycle || s.play) && s.step === 0 && !s.manual)
        set({ flood: 0.51 - 0.49 * Math.cos(clock.age * 0.53) });
      if (s.play) {
        if (clock.age > 14) {
          if (s.step === 5) set({ play: false });
          else story(s.step + 1);
        }
      }
    }
    const cam = camera as OrthographicCamera;
    const key = s.revision + size.width * 1e6 + size.height * 1e3;
    const first = revision.current < 0;
    if (key !== revision.current) {
      active.current = true;
      revision.current = key;
      zoom.current = s.zoom;
    }
    if (zoom.current !== s.zoom) {
      cam.zoom *= s.zoom / zoom.current;
      zoom.current = s.zoom;
      active.current = false;
      cam.updateProjectionMatrix();
    }
    if (active.current) {
      const [x, y, z, a, b, d, w] = presets[s.cam],
        small = size.width < 700,
        k = first ? 1 : 1 - Math.exp(-dt * 5);
      const target = new Vector3(
        x,
        y + ((small && s.cam >= 4 ? -32 : small ? 5 : 1.05) * w) / 100,
        z,
      );
      if (s.cam >= 4 && !small) target.x += 1.65;
      const dest = new Vector3(a, b, d)
        .normalize()
        .multiplyScalar(110)
        .add(target);
      cam.position.lerp(dest, k);
      c.target.lerp(target, k);
      cam.zoom +=
        (Math.min(
          size.width / (small ? w * 1.08 : w),
          size.height / (w * 0.64),
        ) *
          s.zoom -
          cam.zoom) *
        k;
      cam.updateProjectionMatrix();
      c.update();
      if (cam.position.distanceTo(dest) < 0.005 && k !== 1)
        active.current = false;
    }
    const dial = document.getElementById("needle");
    if (dial) dial.style.transform = `rotate(${c.getAzimuthalAngle()}rad)`;
  }, -0.5);
  return (
    <OrbitControls
      makeDefault
      ref={controls}
      onStart={() => (active.current = false)}
      maxPolarAngle={1.49}
      minZoom={2}
      maxZoom={300}
    />
  );
}
