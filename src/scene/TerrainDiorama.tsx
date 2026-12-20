import * as T from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { terrain } from "@/physics/flowField";
import { clock } from "@/store";
import Water from "./WaterShader";
export function random(i: number) {
  const a = Math.sin(i * 77.412) * 43758.54;
  return a - Math.floor(a);
}
function Forest() {
  const trees = useRef<T.InstancedMesh>(null!),
    roots = useRef<T.InstancedMesh>(null!),
    shadow = useRef<T.InstancedMesh>(null!);
  const list = useMemo(() => {
    const points = [];
    for (let i = 1; i < 15800; i++) {
      const x = random(i) * 85 - 42.5,
        z = random(i + 24000) * 47 - 23.5;
      if (
        z > 18.85 ||
        Math.hypot(x + 17, z + 2) < 1.8 ||
        terrain(x, z, 1) < 0.43 ||
        Math.sin(x * 0.54) + Math.cos(z * 0.9 + x * 0.3) < -0.6 ||
        terrain(x, z, 0) < 1.15
      )
        continue;
      points.push([x, z, 0.18 + random(i + 21000) * 0.46]);
    }
    return points;
  }, []);
  const last = useRef(-1);
  useFrame(() => {
    if (Math.abs(clock.f - last.current) < 0.045) return;
    last.current = clock.f;
    const m = new T.Object3D();
    list.forEach(([x, z, r], i) => {
      const y = terrain(x, z, clock.f);
      m.position.set(x, y + 0.77 * r, z);
      m.scale.set(r, r * 1.55, r);
      m.rotation.set(i, 1, i);
      m.updateMatrix();
      trees.current.setMatrixAt(i, m.matrix);
      trees.current.setColorAt(
        i,
        new T.Color().setHSL(
          0.211 + random(i) * 0.076,
          0.24 + random(i) * 0.175,
          0.088 + random(-i) * 0.14,
        ),
      );
      m.rotation.set(0, 0, 0.26);
      m.position.y = y;
      m.scale.set(0.11, r, 0.11);
      m.updateMatrix();
      roots.current.setMatrixAt(i, m.matrix);
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.position.set(x + r * 0.33, y + 0.06, z + r * 0.23);
      m.scale.set(r * 1.36, r, 1);
      m.updateMatrix();
      shadow.current.setMatrixAt(i, m.matrix);
    });
    for (const a of [trees, roots, shadow])
      a.current.instanceMatrix.needsUpdate = true;
    if (trees.current.instanceColor)
      trees.current.instanceColor.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh
        ref={trees}
        args={[undefined, undefined, list.length]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>
      <instancedMesh
        ref={roots}
        args={[undefined, undefined, list.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.6, 1, 1, 4]} />
        <meshStandardMaterial color="#514433" />
      </instancedMesh>
      <instancedMesh
        ref={shadow}
        args={[undefined, undefined, list.length]}
        frustumCulled={false}
      >
        <circleGeometry args={[1, 7]} />
        <meshBasicMaterial color="#141916" transparent opacity={0.39} />
      </instancedMesh>
    </>
  );
}
function Sides() {
  const ref = useRef<T.BufferGeometry>(null!),
    last = useRef(-2);
  const arr = useMemo(() => new Float32Array((300 + 168) * 2 * 18), []);
  useFrame(() => {
    if (Math.abs(last.current - clock.f) < 0.024) return;
    last.current = clock.f;
    let i = 0;
    for (const a of [-1, 1])
      for (const along of [false, true]) {
        const n = along ? 300 : 168;
        for (let j = 0; j < n; j++) {
          const point = (k: number) => {
            const x = along ? (k * 86) / n - 43 : a * 43,
              z = along ? a * 24 : (k * 48) / n - 24;
            return [x, Math.max(0, terrain(x, z, clock.f)), z];
          };
          const b = point(j),
            c = point(j + 1);
          arr.set(
            [
              ...b,
              ...c,
              b[0],
              -0.06,
              b[2],
              b[0],
              -0.06,
              b[2],
              ...c,
              c[0],
              -0.06,
              c[2],
            ],
            i,
          );
          i += 18;
        }
      }
    ref.current.attributes.position.needsUpdate = true;
  });
  return (
    <mesh frustumCulled={false}>
      <bufferGeometry ref={ref}>
        <bufferAttribute attach="attributes-position" args={[arr, 3]} />
      </bufferGeometry>
      <shaderMaterial
        side={T.DoubleSide}
        vertexShader={`varying float h;void main(){h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying float h;void main(){gl_FragColor=vec4(vec3(.29,.255,.21)+.04*sin(h*18.)+.042*h,1.);}`}
      />
    </mesh>
  );
}
function Ground() {
  const ref = useRef<T.PlaneGeometry>(null!),
    last = useRef(-2);
  useFrame(() => {
    if (Math.abs(clock.f - last.current) < 0.024) return;
    last.current = clock.f;
    const p = ref.current.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = -p.getY(i);
      p.setZ(i, Math.max(-0.33, terrain(x, z, clock.f)));
    }
    p.needsUpdate = true;
    ref.current.computeVertexNormals();
  });
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry ref={ref} args={[86, 48, 300, 168]} />
      <shaderMaterial
        vertexShader={`varying vec3 p,n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying vec3 p,n; float rand(vec2 q){return fract(52.982*fract(dot(floor(q),vec2(.06711056,.00583715))));}void main(){float h=p.z;float v=rand(p.xy*29.)*.047+rand(p.xy*6.)*.051+.018*sin(p.x*2.+p.y*4.);vec3 sand=mix(vec3(.42,.39,.31),vec3(.79,.72,.57),smoothstep(0.,.52,h));vec3 col=mix(sand,vec3(.355,.371,.262),smoothstep(.84,1.58,h+v));float line=abs(fract(h*3.6)-.5);col+=(v-.045)+.11*(1.-smoothstep(.0,.115,line))+.27*exp(-h*10.);col*=.51+.52*dot(normalize(n),normalize(vec3(-.8,.38,1.)));gl_FragColor=vec4(col,1.);}`}
      />
    </mesh>
  );
}
export default function Terrain() {
  return (
    <>
      <Water />
      <Ground />
      <Sides />
      <Forest />
      {[
        "#544d40",
        "#756453",
        "#51483c",
        "#635445",
        "#3a352f",
        "#282a29",
        "#171c22",
        "#394049",
        "#13171c",
      ].map((color, i) => (
        <mesh key={i} position={[0, -0.18 - i * 0.28, 0]}>
          <boxGeometry args={[86, 0.281, 48]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      <mesh position={[0, -3, 0]}>
        <boxGeometry args={[86, 1, 48]} />
        <meshStandardMaterial color="#20262b" />
      </mesh>
    </>
  );
}
