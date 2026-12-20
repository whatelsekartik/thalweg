import { useRef, useMemo } from "react";
import { InstancedMesh, Object3D, Color } from "three";
import { useFrame } from "@react-three/fiber";
import { main, terrain, velocity } from "@/physics/flowField";
import { clock, get, set } from "@/store";
export default function Scouts() {
  const ref = useRef<InstancedMesh>(null!),
    last = useRef(clock.t),
    obj = useMemo(() => new Object3D(), []),
    list = useMemo(
      () =>
        Array.from({ length: 18 }, (_, i) => {
          const x = i * 4.5 - 41;
          return { x, z: main(x) + ((i % 3) - 1) * 5, held: 0 };
        }),
      [],
    );
  useFrame(() => {
    const t = clock.t,
      dt = t - last.current;
    last.current = t;
    let grounded = 0;
    list.forEach((p, i) => {
      const height = terrain(p.x, p.z, clock.f);
      if (height >= 0) {
        p.held += dt;
        grounded++;
      } else {
        p.held = 0;
        const [vx, vz] = velocity(p.x, p.z, clock.f, get().hour);
        p.x += vx * dt;
        p.z += vz * dt;
      }
      if (p.held > 14 || p.x > 42.6 || Math.abs(p.z) > 23.8) {
        p.x = -42;
        p.z = main(p.x) + ((i % 3) - 1) * 5;
        p.held = 0;
      }
      obj.position.set(p.x, Math.max(0.13, height + 0.14), p.z);
      obj.updateMatrix();
      ref.current.setMatrixAt(i, obj.matrix);
      ref.current.setColorAt(i, new Color(p.held ? "#e5a93b" : "#7cc4fa"));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    clock.grounded = grounded;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, 18]}
      frustumCulled={false}
      onClick={(e) => {
        e.stopPropagation();
        set({ actor: 10, panel: "evidence" });
      }}
    >
      <sphereGeometry args={[0.155, 8, 6]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}
