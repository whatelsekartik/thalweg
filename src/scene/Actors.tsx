import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { Group, InstancedMesh, Object3D } from "three";
import { clock, get, set, useSim } from "@/store";
import { creek, tide } from "@/physics/flowField";
import { evidence } from "@/physics/bayesianFusion";
import { Box, Rod, dark, gold } from "./hardware/Parts";
import Tag from "./hardware/TrihedralTag";
import { Pin } from "./CalloutPins";
function Mat() {
  const ref = useRef<InstancedMesh>(null!),
    o = useMemo(() => new Object3D(), []);
  useFrame(() => {
    for (let i = 0; i < 48; i++) {
      o.position.set(
        0.57 * Math.sin(i) * Math.cos(i * 3),
        0.29 + 0.063 * Math.cos(i + clock.t),
        0.49 * Math.sin(i * 3),
      );
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <mesh rotation-x={1.57}>
        <torusGeometry args={[0.47, 0.135]} />
        <meshStandardMaterial color={dark} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, 48]}>
        <icosahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color="#647735" />
      </instancedMesh>
    </>
  );
}
function Actor({ id, index }: { id: number; index: number }) {
  const group = useRef<Group>(null!),
    ghost = useRef<Group>(null!),
    bar = useRef<Group>(null!),
    step = useSim((s) => s.step),
    layers = useSim((s) => s.layers);
  const start = useMemo(() => clock.t, [id, step]);
  useFrame(() => {
    const s = get(),
      u = tide(s.hour),
      e = evidence(id, u, s.silt, s.hour),
      t =
        id === 0
          ? 20 + (((clock.t - start) * 2) % 29)
          : id === 1
            ? ((clock.t - start) * 3) % 34
            : (clock.t - start) % 22,
      origin =
        id === 5
          ? 6
          : id === 4
            ? -5
            : id === 7
              ? -4
              : id === 6
                ? 3
                : id === 1
                  ? 0
                  : id === 0
                    ? -8
                    : index === 0
                      ? -6
                      : ((index % 5) - 2) * 4;
    const a = origin + (t * u) / 5,
      x = id === 5 || id === 7 ? origin : a + (e.down * t) / 12;
    const angle = Math.atan((creek(a + 0.1) - creek(a)) * 10),
      dz = Math.min(3.4, (e.cross * t) / 5),
      base = id === 1 ? -1.87 : -1.14;
    group.current.position.set(
      x - Math.sin(angle) * dz,
      0.22,
      creek(x) + base + Math.cos(angle) * dz,
    );
    group.current.rotation.y = -angle;
    ghost.current.position.set(a, 0.37, creek(a) + base);
    bar.current.position.copy(ghost.current.position);
    bar.current.rotation.y = -angle;
    bar.current.scale.z = Math.max(0.001, dz);
  });
  return (
    <>
      <group
        ref={group}
        onClick={(ev) => {
          ev.stopPropagation();
          set({ actor: id, panel: "evidence", level: 0 });
        }}
      >
        <mesh>
          <sphereGeometry args={[0.89]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {id === 0 ? (
          <Mat />
        ) : id === 4 ? (
          <Box p={[0, 0, 0]} s={[2, 0.3, 0.42]} c="#765037" />
        ) : id >= 5 && id <= 8 ? (
          <>
            <Box
              p={[0, 0.02, 0]}
              s={[2.6, 0.41, 1]}
              c={id === 7 ? "#e05858" : id === 6 ? "#5ec4a8" : "#9c774a"}
            />
            <Box p={[-0.25, 0.43, 0]} s={[1, 0.49, 0.89]} />
            {id > 5 && id < 8 && (
              <group position-y={0.7}>
                <Tag />
              </group>
            )}
          </>
        ) : id === 3 ? (
          [-1, 0, 1].map((a) => (
            <group key={a} position-x={a * 1.3}>
              <Box p={[0, 0.1, a * 0.35]} s={[0.65, 0.44, 0.89]} c="#76543a" />
              <Rod p={[0, 0.4, 0.35 + a * 0.35]} w={0.24} h={0.3} />
            </group>
          ))
        ) : (
          <>
            <Rod
              p={[0, 0.13, 0]}
              w={0.21}
              h={0.36}
              c={id === 10 ? "#7cc4fa" : gold}
            />
            <Box
              p={[0, 0, -0.38]}
              c={dark}
              s={[0.43, 0.28, id === 9 ? 1.94 : 0.7]}
            />
          </>
        )}
        <mesh rotation-x={-1.57}>
          <ringGeometry args={[1, 1.045, 40]} />
          <meshBasicMaterial
            color={id === 6 ? "#5ec4a8" : id === 7 ? "#e05858" : "#e5a93b"}
          />
        </mesh>
        {layers[5] &&
          [-1, 1].map((a) => (
            <Line
              key={a}
              points={[
                [0, 0, 0],
                [-2, 0, a * 0.42],
                [-4, 0, a * 0.56],
              ]}
              color="#e5a93b"
            />
          ))}
        {step > 1 && index < 2 && (
          <Pin
            p={[0, 0.55, 0]}
            text={
              [
                "Weeds · 0.30 m/s",
                "Swimmer",
                "Slow mimic",
                "Cattle",
                "Log · 0.00 m/s",
                "Anchored fisher",
                "Verified tag",
                "Code conflict",
                "Engine boat",
                "Dolphin",
                "Scout",
              ][id]
            }
            dx={
              id === 1 ? 50 : id === 6 ? 58 : id === 7 ? -52 : index ? 48 : -58
            }
            dy={id === 0 ? 54 : -62}
            color={id === 7 ? "#e05858" : id === 6 ? "#5ec4a8" : "#e5a93b"}
            click={() => set({ actor: id, panel: "evidence" })}
          />
        )}
      </group>
      <group ref={ghost} visible={layers[2]}>
        <mesh>
          <sphereGeometry args={[0.42]} />
          <meshBasicMaterial color="#7cc4fa" transparent opacity={0.58} />
        </mesh>
        {id === 0 && index === 0 && step === 2 && layers[2] && (
          <Pin
            p={[0, 0.1, 0]}
            text="Ghost drifter"
            dx={65}
            dy={-51}
            color="#7cc4fa"
          />
        )}
      </group>
      <group ref={bar} visible={layers[2]}>
        <Line
          points={[
            [0, 0, 0],
            [0, 0, 1],
          ]}
          dashed
          dashSize={0.09}
          gapSize={0.055}
          color="#e5a93b"
          lineWidth={2.5}
        />
      </group>
    </>
  );
}
function Burst() {
  const ref = useRef<InstancedMesh>(null!),
    o = useMemo(() => new Object3D(), []);
  useFrame(() => {
    const t = clock.age;
    let n = 0;
    for (let i = 0; i < 303; i++) {
      const age = t - i / 40;
      if (age < 0 || age > 2.5) continue;
      const x = -16 + age * 12;
      o.position.set(x, 0.45, creek(x) + 1.68 * Math.sin(i * 56));
      o.updateMatrix();
      ref.current.setMatrixAt(n++, o.matrix);
    }
    ref.current.count = n;
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, 303]}
      frustumCulled={false}
    >
      <sphereGeometry args={[0.078, 6, 4]} />
      <meshBasicMaterial color="#5ec4a8" />
    </instancedMesh>
  );
}
export default function Actors() {
  const traffic = useSim((s) => s.traffic),
    step = useSim((s) => s.step);
  return (
    <>
      {step === 5 && <Burst />}
      {traffic.map((id, i) => (
        <Actor key={i} id={id} index={i} />
      ))}
      {traffic.includes(7) && (
        <>
          <group
            position={[10, 0.27, creek(10)]}
            onClick={() => set({ actor: 7, panel: "evidence" })}
          >
            <Box p={[0, 0, 0]} c="#e05858" s={[2.4, 0.45, 0.94]} />
            <Tag />
          </group>
          <Line
            points={Array.from({ length: 41 }, (_, i) => [
              -4 + i * 0.35,
              7 * Math.sin((i * Math.PI) / 40) + 0.5,
              creek(-4 + i * 0.35) - 1.14 + i * 0.0285,
            ])}
            color="#e05858"
            dashed
            dashSize={0.45}
            gapSize={0.15}
          />
        </>
      )}
    </>
  );
}
