import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { clock, fly, set, useSim } from "@/store";
import { actors, evidence, speeds } from "@/physics/bayesianFusion";
import { tide } from "@/physics/flowField";
import { Controls } from "./Controls";
import Engineering from "./Engineering";
function Evidence() {
  const s = useSim(),
    id = s.actor,
    u = tide(s.hour),
    e = evidence(id, u, s.silt, s.hour),
    ref = useRef<HTMLCanvasElement>(null!);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    const draw = () => {
      ctx.clearRect(0, 0, 320, 56);
      ctx.beginPath();
      for (let i = 0; i < 320; i++) {
        const a = (i / 64 + clock.t) * Math.PI * 2 * e.rhythm;
        ctx.lineTo(
          i,
          28 +
            Math.sin(a) * (14 + 6 * Math.cos(a * 3)) * (1 - 0.007 * s.silt) +
            2 * Math.sin(i * 17),
        );
      }
      ctx.strokeStyle = "#7cc4fa";
      ctx.stroke();
    };
    draw();
    const t = setInterval(draw, 90);
    return () => clearInterval(t);
  }, [e.rhythm, s.silt]);
  return (
    <>
      <select
        value={id}
        onChange={(event) => {
          const actor = +event.target.value;
          set({
            actor,
            traffic: s.traffic.includes(actor)
              ? s.traffic
              : [...s.traffic, actor],
            level: 0,
          });
        }}
      >
        {actors.map((a, i) => (
          <option key={i} value={i}>
            {a} · {speeds[i]} m/s
          </option>
        ))}
      </select>
      <h3>Counterfactual miss</h3>
      {[e.cross, e.down].map((x, i) => (
        <div key={i}>
          <div className="row">
            {i ? "Downstream" : "Cross-stream"}
            <output>{x.toFixed(2)} m/s</output>
          </div>
          <div className="bar">
            <div
              style={{
                width: `${Math.min(100, Math.abs(x) * 100)}%`,
                background: i === 0 && x > e.floor ? "#e5a93b" : "#7cc4fa",
              }}
            />
          </div>
        </div>
      ))}
      <p>3σ floor · {e.floor.toFixed(3)} m/s</p>
      <h3>Acoustic signature · {e.rhythm} Hz</h3>
      <canvas ref={ref} width={320} height={56} />
      <p>
        {e.rhythm > 2
          ? "Engine harmonics"
          : e.rhythm === 0.22
            ? "Surfacing cycle"
            : e.rhythm
              ? "Stroke rhythm"
              : "No periodic signature"}{" "}
        · synthetic
      </p>
      <h3>
        IFF ·{" "}
        {e.clone
          ? "Clone-lend conflict"
          : e.verified
            ? "Trihedral verified"
            : "Untagged · benign window"}
      </h3>
      <p>
        5 cm reflector · +2 to +12 dBsm assumed. A paired rolling sideband code,
        not reflectivity alone, signals identity.
      </p>
      <div className="row">
        Creek × tide × hour prior<output>{(e.prior * 100).toFixed(2)}%</output>
      </div>
      <div className="row">
        L0 · 24 m within 30 min
        <output>{e.feasible ? "Feasible" : "Unlikely"}</output>
      </div>
      <div className="row">
        Posterior alert<output>{(100 * e.p).toFixed(2)}%</output>
      </div>
      <p>
        Illustrative odds = prior odds × {e.lr.toFixed(3)}
        <br />
        Miss ×{e.cross > e.floor ? 35 : 0.15} · L0 ×{e.feasible ? 2 : 0.3} · tag
        ×{e.clone ? 10000 : e.verified ? 0.01 : 1} · rhythm ×
        {e.rhythm >= 0.5 && e.rhythm <= 2 ? 6 : e.rhythm === 0.22 ? 0.02 : 1}
      </p>
      <h3>L5 · simulated operator decision</h3>
      {[
        "Log & learn",
        "Bilingual hail",
        "Operator review + evidence pack",
        "Dry-land QRT dispatch",
        "Land interdiction",
      ].map((x, i) => (
        <button
          key={i}
          className={"switch " + (s.level === i + 1 ? "active" : "")}
          onClick={() => {
            if (i === 3) clock.start = clock.t;
            set({ level: i + 1 });
          }}
        >
          {i + 1}. {x}
        </button>
      ))}
      <p>
        Automation stops at a hail. No raw video retention. Non-alert tracks
        purge in ~72 h. This demonstration sends no commands and stores no
        tracks.
      </p>
    </>
  );
}
function Hardware() {
  const s = useSim();
  return (
    <>
      <button className="active" onClick={() => set({ explode: !s.explode })}>
        {s.explode ? "Reassemble" : "Explode assembly"} · X
      </button>
      {s.cam === 4 ? (
        <>
          <h3>Dual 77 GHz faces</h3>
          <p>
            Back-to-back fans. Head RCS −25 to −20 dBsm: 37–50 m at 12 dBi or
            93–124 m with 20 dBi lenses. Bank returns + IMU reference out 20
            cm/s wave sway (≈103 Hz).
          </p>
          <h3>Swappable electronics</h3>
          <p>
            Sealed brick · 20-minute exchange every 28 days. No standing copper
            run.
          </p>
          <h3>15 W solar · 35 Wh battery</h3>
          <p>
            0.30 W average at 8% acoustic wake duty ≈7.2 Wh/day. Shade and dirt
            margin over 6 W / 27 Wh.
          </p>
          <h3>Below water</h3>
          <p>
            Hydrophone pair and pressure stage sensor estimate local tide.
            Compliant two-point mooring with shackle fuse and GNSS recovery
            beacon. Budget 35% annual losses.
          </p>
          <h3>LoRa · 865–867 MHz</h3>
          <p>
            32-byte packet every 5 s to the inland gateway. No raw video link.
          </p>
        </>
      ) : (
        <>
          <h3>Floating observation post</h3>
          <p>
            Twin catamaran hulls carry an open-array X-band radar, thermal PTZ
            and tag reader. A submerged hydrophone listens below the deck.
          </p>
          <h3>Design envelope</h3>
          <p>
            Track radar-bright vessels, not heads across kilometres. At 2 m/s
            flow a 0.7 m/s swimmer drifts 8.57 km during a 3 km crossing.
          </p>
        </>
      )}
      <button onClick={() => fly(s.cam === 4 ? 5 : 4)}>
        Inspect {s.cam === 4 ? "channel raft" : "creek gate"}
      </button>
    </>
  );
}
export default function Drawer() {
  const s = useSim(),
    name = (
      {
        controls: "Controls",
        engineering: "Engineering",
        hardware: s.cam === 4 ? "L2 · Creek gate" : "L3 · Channel raft",
        camera: "View",
        layers: "Layers",
        evidence: "Actor evidence",
      } as Record<string, string>
    )[s.panel];
  if (!name) return null;
  return (
    <aside data-type={s.panel}>
      <div className="drawerTitle">
        {name}
        <button
          aria-label="Close"
          onClick={() => (s.cam >= 4 ? fly(0) : set({ panel: "" }))}
        >
          <X />
        </button>
      </div>
      <div className="scroll">
        {s.panel === "engineering" ? (
          <Engineering />
        ) : s.panel === "hardware" ? (
          <Hardware />
        ) : s.panel === "evidence" ? (
          <Evidence />
        ) : (
          <Controls />
        )}
      </div>
    </aside>
  );
}
