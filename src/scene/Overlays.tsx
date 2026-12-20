import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as T from "three";
import { clock, get, useSim } from "@/store";
import {
  channel,
  creek,
  depth,
  main,
  terrain,
  tide,
  velocity,
} from "@/physics/flowField";
import { hazard, predict } from "@/physics/zermelo";
import { radar } from "@/physics/radarPhysics";
import { Box, Rod, Point } from "./hardware/Parts";
import Gate from "./hardware/CreekGate";
import Raft from "./hardware/ChannelRaft";
import Tower from "./hardware/LoRaGateway";
import Unit from "./hardware/QRTUnit";
import Scouts from "./hardware/ScoutDrifter";
import { Pin } from "./CalloutPins";
const blue = "#8fcfff",
  red = "#e05858";
function Arrows() {
  const ref = useRef<T.InstancedMesh>(null!),
    o = useMemo(() => new T.Object3D(), []),
    shape = useMemo(() => {
      const p = new T.Shape();
      p.moveTo(-1, -0.069);
      for (const [x, y] of [
        [0.22, -0.069],
        [0.13, -0.259],
        [0.85, 0],
        [0.13, 0.259],
        [0.22, 0.069],
        [-1, 0.069],
      ])
        p.lineTo(x, y);
      return p;
    }, []);
  useFrame(() => {
    let n = 0;
    for (let i = 0; i < 80; i++) {
      const row = i % 5,
        x =
          ((Math.floor(i / 5) * 5.25 +
            row * 1.8 +
            clock.t * (row === 4 ? tide(get().hour) : 0.53) +
            8400) %
            84) -
          42,
        z = row === 4 ? creek(x) : main(x) + (row - 1.5) * 4.8;
      if (terrain(x, z, clock.f) > -0.35 || (row !== 4 && z > main(x) + 10))
        continue;
      const [u, v] = velocity(x, z, clock.f, get().hour);
      o.position.set(x, 0.14, z);
      o.rotation.set(-1.57, 0, -Math.atan2(v, u), "YXZ");
      o.scale.setScalar(0.41 + Math.abs(u) * 0.6);
      o.updateMatrix();
      ref.current.setMatrixAt(n++, o.matrix);
    }
    ref.current.count = n;
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, 80]}
      frustumCulled={false}
    >
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial
        color={blue}
        side={T.DoubleSide}
        transparent
        opacity={0.94}
      />
    </instancedMesh>
  );
}
function Band() {
  const f = useSim((s) => Math.round(s.flood * 10));
  const lines = useRef<T.Group>(null!),
    { points, positions } = useMemo(() => {
      const path = channel(f / 10);
      const points = (d: number) =>
        Array.from({ length: 173 }, (_, i): Point => {
          const x = i / 2 - 43;
          return [x, 0.11, path[i] + d];
        });
      const a = points(-1.28),
        b = points(1.28),
        positions = new Float32Array(
          a
            .slice(1)
            .flatMap((_, i) =>
              [a[i], b[i], a[i + 1], b[i], b[i + 1], a[i + 1]].flat(),
            ),
        );
      return { points, positions };
    }, [f]);
  useFrame(() => {
    lines.current.position.z = 0.35 * Math.sin(clock.t * 0.25);
  });
  return (
    <group ref={lines}>
      <mesh>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <meshBasicMaterial
          side={T.DoubleSide}
          color="#b4dbef"
          transparent
          opacity={0.21}
          depthWrite={false}
        />
      </mesh>
      {[-1.28, 1.28].map((d) => (
        <Line
          key={d}
          points={points(d)}
          color="#cbd5e1"
          transparent
          opacity={0.83}
          dashed
          dashSize={0.6}
          gapSize={0.34}
          lineWidth={1.1}
        />
      ))}
    </group>
  );
}
function Rain() {
  const ref = useRef<T.InstancedMesh>(null!),
    o = new T.Object3D();
  useFrame(() => {
    const n = Math.round(get().rain * 16);
    ref.current.count = n;
    for (let i = 0; i < n; i++) {
      o.position.set(
        Math.sin(i * 36) * 42,
        (i * 41 - clock.t * 19 + 1e6) % 15,
        Math.cos(i * 45) * 23,
      );
      o.rotation.z = 0.15;
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, 1280]}
      frustumCulled={false}
    >
      <boxGeometry args={[0.024, 0.67, 0.024]} />
      <meshBasicMaterial color="#dae3eb" transparent opacity={0.42} />
    </instancedMesh>
  );
}
function Hazard({ f, limit, h }: { f: number; limit: number; h: number }) {
  const a = useMemo(() => {
    const arr: number[] = [];
    for (let x = -42; x <= 42; x += 0.5)
      for (let z = -23; z <= 23; z += 0.5) {
        if (hazard(depth(x, z, f), velocity(x, z, f, h)[0], limit))
          arr.push(
            x,
            0.16,
            z,
            x + 0.48,
            0.16,
            z,
            x,
            0.16,
            z + 0.48,
            x + 0.48,
            0.16,
            z,
            x + 0.48,
            0.16,
            z + 0.48,
            x,
            0.16,
            z + 0.48,
          );
      }
    return new Float32Array(arr);
  }, [f, limit, h]);
  return (
    <mesh>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[a, 3]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        side={T.DoubleSide}
        vertexShader={`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`void main(){gl_FragColor=vec4(.88,.345,.345,.18+.47*step(.81,fract((gl_FragCoord.x-gl_FragCoord.y)/12.)));}`}
      />
    </mesh>
  );
}
function Packet({ x }: { x: number }) {
  const ref = useRef<T.Mesh>(null!),
    points = useMemo(
      () =>
        Array.from({ length: 101 }, (_, i): Point => [
          x + ((27 - x) * i) / 100,
          1 + (8 * i) / 100 + 8 * Math.sin((Math.PI * i) / 100),
          creek(x) + ((22 - creek(x)) * i) / 100,
        ]),
      [x],
    );
  useFrame(() =>
    ref.current.position.set(...points[Math.floor(clock.t * 20) % 100]),
  );
  return (
    <>
      <Line points={points} dashed dashSize={0.4} gapSize={0.21} color={blue} />
      <mesh ref={ref}>
        <sphereGeometry args={[0.19]} />
        <meshBasicMaterial color={blue} />
      </mesh>
    </>
  );
}
export default function Overlays() {
  const s = useSim(),
    l = s.layers,
    r = radar(s.gain, s.fog, s.rain).range / 5,
    arrival = useMemo(() => predict(tide(s.hour)), [s.hour]),
    to = isFinite(arrival.eta) ? arrival.offset / 5 : 20;
  return (
    <>
      <Rain />
      <Tower />
      <Unit to={to} />
      {l[0] && <Arrows />}
      {l[1] && <Band />}
      {l[4] && <Hazard f={s.flood} limit={s.limit} h={s.hour} />}
      {l[3] && isFinite(arrival.eta) && (
        <group position={[to, 2.51, 18.6]}>
          <mesh rotation-x={-Math.PI / 2} scale={[arrival.radius / 5, 1.45, 1]}>
            <circleGeometry args={[1, 48]} />
            <meshBasicMaterial color="#5ec4a8" transparent opacity={0.45} />
          </mesh>
          <Pin
            p={[0, 0, 0]}
            dx={49}
            dy={54}
            color="#5ec4a8"
            text={`Landing · ${arrival.eta.toFixed(0)}–${(1.25 * arrival.eta).toFixed(0)} s`}
          />
        </group>
      )}
      {s.mode !== 1 && (
        <>
          <Scouts />
          <group position={[5, 0.05, -13]} rotation-y={-0.22}>
            <Raft />
          </group>
          {[-30, -13, 0, 15, 32].map((x, i) => {
            if (s.mode === 2 && x < 0 && i !== 1) return null;
            const lost = s.flood > 0.8 && i === 1;
            return (
              <group key={x}>
                {l[6] && !lost && <Packet x={x} />}
                <group
                  position={[x, 0.08, creek(x)]}
                  rotation-y={-Math.atan((creek(x + 0.1) - creek(x)) * 10)}
                >
                  {lost ? (
                    <>
                      <Box p={[0, 0.13, 0]} s={[3, 0.25, 2.2]} c="#482c30" />
                      <Pin
                        p={[0, 0.2, 0]}
                        text="Weak link · lost"
                        dx={40}
                        dy={44}
                        color={red}
                      />
                    </>
                  ) : (
                    <>
                      <group scale={0.73}>
                        <Gate />
                      </group>
                      {l[7] &&
                        [-1, 1].map((a) => (
                          <mesh
                            key={a}
                            rotation-z={(a * Math.PI) / 2}
                            position={[a * r * 0.5, 1, 0]}
                            scale={[1, r / 2, 2.1]}
                          >
                            <coneGeometry args={[1, 2, 32]} />
                            <meshBasicMaterial
                              color="#e2e8f0"
                              transparent
                              opacity={0.2}
                              depthWrite={false}
                              side={T.DoubleSide}
                            />
                          </mesh>
                        ))}
                    </>
                  )}
                </group>
              </group>
            );
          })}
        </>
      )}
      {(s.mode === 0
        ? [-17]
        : s.mode === 2
          ? [-33, -17, -5]
          : [-33, -17, 5, 23, 38]
      ).map((x) => {
        const lost = s.flood > 0.65,
          len = 10 - (9 * s.fog) / 100;
        return (
          <group
            key={x}
            position={[x, 0, main(x) + 9.75]}
            rotation-z={lost ? 0.79 : 0}
          >
            <Rod p={[0, 2.1, 0]} h={4.2} w={0.18} c={lost ? red : "#aaa69b"} />
            <Box
              p={[0, 4.2, 0]}
              s={[0.92, 0.69, 1.1]}
              c={lost ? red : "#efd08a"}
            />
            {s.mode > 0 && (
              <mesh position={[0, 2, -len / 2]} rotation-x={Math.PI / 2}>
                <coneGeometry args={[len * 0.32, len, 16]} />
                <meshBasicMaterial
                  color={lost ? red : "#e5a93b"}
                  transparent
                  opacity={0.32}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
}
