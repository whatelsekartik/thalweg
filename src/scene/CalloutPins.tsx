import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useLayoutEffect, useRef } from "react";
import { Group, Vector3 } from "three";
import { Point } from "./hardware/Parts";
import { fly, useSim } from "@/store";
import { channel, creek, main } from "@/physics/flowField";
export function Pin({
  p,
  text,
  dx,
  dy,
  color = "#cbd5e1",
  click,
}: {
  p: Point;
  text: string;
  dx: number;
  dy: number;
  color?: string;
  click?: () => void;
}) {
  const ref = useRef<Group>(null!),
    v = useRef(new Vector3()),
    el = useRef<HTMLDivElement>(null),
    gl = useThree((s) => s.gl),
    cb = useRef(click);
  cb.current = click;
  useLayoutEffect(() => {
    const node = document.createElement("div");
    el.current = node;
    node.className = "pin";
    node.style.color = color;
    node.innerHTML = `<svg width="1" height="1" overflow="visible"><path d="M0 0 L0 ${dy * 0.45} L${dx} ${dy}" fill="none" stroke="currentColor" stroke-width="1"/><circle r="7" fill="currentColor" opacity=".25"/><circle r="3.5" fill="currentColor" stroke="#101419"/></svg>`;
    const button = document.createElement("button");
    button.textContent = text + (cb.current ? "  ↗" : "");
    button.style.cssText = `left:${dx}px;top:${dy}px;transform:translate(${dx < 0 ? "-100%" : "0"},-50%);pointer-events:${cb.current ? "auto" : "none"}`;
    button.disabled = !cb.current;
    button.onclick = () => cb.current?.();
    node.append(button);
    gl.domElement.parentElement!.append(node);
    return () => node.remove();
  }, [color, dx, dy, gl, text]);
  useFrame(({ camera, size }) => {
    if (!el.current) return;
    const q = ref.current.getWorldPosition(v.current).project(camera);
    el.current.style.transform = `translate3d(${((q.x + 1) * size.width) / 2}px,${((1 - q.y) * size.height) / 2}px,0)`;
    el.current.style.display =
      Math.abs(q.x) > 1 || Math.abs(q.y) > 1 ? "none" : "";
  });
  return <group ref={ref} position={p} />;
}
export default function Pins() {
  const s = useSim(),
    level = Math.round(s.flood * 10),
    band = useMemo(() => channel(level / 10), [level]),
    blue = "#7cc4fa";
  if (s.cam >= 4)
    return s.cam === 4 ? (
      <>
        <Pin p={[-1, 1.6, 0]} dx={-55} dy={-50} text="77 GHz faces" />
        <Pin p={[0, 3, 0]} dx={60} dy={-46} text="15 W solar" />
        <Pin p={[0, -1.26, 0]} dx={-60} dy={54} text="Hydrophones" />
        <Pin p={[0.8, 0.2, 0]} dx={55} dy={64} text="Mooring fuse" />
      </>
    ) : (
      <>
        <Pin p={[0, 3.44, 0]} dx={-60} dy={-55} text="X-band array" />
        <Pin p={[2.6, -0.92, 0]} dx={-45} dy={55} text="Acoustic line" />
      </>
    );
  if (s.cam === 1)
    return (
      <Pin
        p={[5, 2, -13]}
        dx={48}
        dy={-70}
        text="Channel raft · L3"
        click={() => fly(5)}
      />
    );
  if (s.cam === 2 || s.cam === 3)
    return s.step > 1 ? null : (
      <Pin
        p={[0, 1, creek(0)]}
        dx={42}
        dy={-74}
        text="Creek gate · L2"
        click={() => fly(4)}
      />
    );
  return (
    <>
      {s.mode !== 1 && (
        <>
          <Pin
            p={[5, 2, -13]}
            dx={46}
            dy={-68}
            text="Channel raft · L3"
            click={() => fly(5)}
          />
          <Pin
            p={[15, 1.25, creek(15)]}
            dx={51}
            dy={-57}
            text="Creek gate · L2"
            click={() => fly(4)}
            color={blue}
          />
        </>
      )}
      {s.layers[1] && (
        <Pin
          p={[-25, 0.28, band[36]]}
          dx={
            typeof window !== "undefined" && window.innerWidth < 760 ? 8 : -43
          }
          dy={-62}
          text="Boundary belief band"
          color={blue}
        />
      )}
      <Pin
        p={[-17, 4.4, main(-17) + 9.75]}
        dx={-41}
        dy={61}
        text={s.flood > 0.65 ? "Legacy post · lost" : "Legacy fixed post"}
        color={s.flood > 0.65 ? "#e05858" : "#e5a93b"}
      />
    </>
  );
}
