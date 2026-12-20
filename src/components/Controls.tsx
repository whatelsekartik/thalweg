import { useState } from "react";
import { useSim, set, fly, cameras, layers, base, clock } from "@/store";
import { actors } from "@/physics/bayesianFusion";
import { radar } from "@/physics/radarPhysics";
import { tide } from "@/physics/flowField";
export function Slider({
  label,
  v,
  max,
  min = 0,
  step = 1,
  unit = "",
  change,
  value,
}: {
  label: string;
  v: number;
  max: number;
  min?: number;
  step?: number;
  unit?: string;
  change: (x: number) => void;
  value?: string;
}) {
  return (
    <label>
      {label}
      <output>{value ?? `${v}${unit}`}</output>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => change(+e.target.value)}
        style={{
          background: `linear-gradient(to right,#7cc4fa ${((v - min) / (max - min)) * 100}%,#404750 0)`,
        }}
      />
    </label>
  );
}
function Preset() {
  const { flood, hour, fog, rain, silt, gain, limit } = useSim(),
    [message, status] = useState("");
  async function update(save: boolean) {
    try {
      const res = await fetch(
        "/api/environment",
        save
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                flood,
                hour,
                fog,
                rain,
                silt,
                gain,
                limit,
              }),
            }
          : {},
      );
      if (!res.ok) throw new Error();
      const v = await res.json();
      if (!save && v) set({ ...v, manual: true, auto: false });
      status(
        save
          ? "Environment saved."
          : v
            ? "Environment restored."
            : "No saved environment yet.",
      );
    } catch {
      status("Preset service unavailable.");
    }
  }
  return (
    <>
      <div className="grid2">
        <button onClick={() => update(true)}>Save environment</button>
        <button onClick={() => update(false)}>Load environment</button>
      </div>
      {message && <p role="status">{message}</p>}
    </>
  );
}
export function Controls() {
  const s = useSim(),
    r = radar(s.gain, s.fog, s.rain, s.silt),
    u = tide(s.hour);
  return (
    <>
      {s.panel === "controls" && (
        <>
          <h3>View mode</h3>
          <select
            value={s.mode}
            onChange={(e) => set({ mode: +e.target.value })}
          >
            {[
              "THALWEG · Flow-frame",
              "Legacy fixed posts · Eulerian",
              "Split compare · Legacy left / flow right",
            ].map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
          </select>
        </>
      )}
      {s.panel !== "layers" && (
        <>
          <h3>Camera presets</h3>
          <div className="grid2">
            {cameras.map((v, i) => (
              <button
                key={i}
                className={s.cam === i ? "active" : ""}
                onClick={() => fly(i)}
              >
                {v}
              </button>
            ))}
          </div>
        </>
      )}
      {s.panel === "controls" && (
        <>
          <h3>Environment</h3>
          <Preset />
          <Slider
            label="Season / flood"
            v={Math.round(s.flood * 100)}
            max={100}
            unit="%"
            change={(v) => set({ flood: v / 100, manual: true })}
          />
          <Slider
            label="M2 tide"
            v={s.hour}
            max={12.42}
            step={0.01}
            value={`${s.hour.toFixed(2)} h · ${Math.abs(u) < 0.04 ? (s.hour > 3 && s.hour < 9 ? "Low slack" : "High slack") : u > 0 ? "Ebb" : "Flood"}`}
            change={(hour) => set({ hour, auto: false })}
          />
          <button
            className={s.auto ? "active" : ""}
            onClick={() => set({ auto: !s.auto, paused: false })}
          >
            {s.auto ? "Stop" : "Auto-play"} tide · {u.toFixed(2)} m/s
          </button>
          <Slider
            label="Winter fog"
            v={s.fog}
            max={100}
            value={`${Math.round(5000 - s.fog * 49.6)} m`}
            change={(fog) => set({ fog })}
          />
          <Slider
            label="Cloudburst rain"
            v={s.rain}
            max={80}
            unit=" mm/h"
            change={(rain) => set({ rain })}
          />
          <Slider
            label="Silt / biofouling"
            v={s.silt}
            max={100}
            unit="%"
            change={(silt) => set({ silt })}
          />
          <p>Hydrophone factor ×{r.acoustic.toFixed(2)}</p>
          <h3>Radar antenna</h3>
          <div className="grid2">
            {[12, 20].map((gain) => (
              <button
                key={gain}
                className={s.gain === gain ? "active" : ""}
                onClick={() => set({ gain })}
              >
                {gain} dBi {gain === 20 ? "lens" : ""}
              </button>
            ))}
          </div>
          <p>
            −20 dBsm head · {r.range.toFixed(1)} m<br />
            Path attenuation · {r.loss.toFixed(2)} dB/km
          </p>
          <Slider
            label="No-chase threshold"
            min={0.6}
            v={s.limit}
            max={1.2}
            step={0.05}
            unit=" m²/s"
            change={(limit) => set({ limit })}
          />
          <h3>Scout network</h3>
          <p>
            {clock.grounded} / 18 grounded ·{" "}
            {clock.grounded > 4
              ? "Review possible channel switch"
              : "Tracking drift"}
          </p>
          <h3>Inject traffic</h3>
          <div className="grid2">
            {actors.map((name, id) => (
              <button
                key={id}
                onClick={() => {
                  fly(2);
                  set({
                    traffic: [...s.traffic, id],
                    actor: id,
                    level: 0,
                    paused: false,
                  });
                }}
              >
                + {name}
              </button>
            ))}
            <button onClick={() => set({ traffic: [], level: 0 })}>
              Reset traffic
            </button>
          </div>
        </>
      )}
      {s.panel !== "camera" && (
        <>
          <h3>Scene layers</h3>
          {layers.map((name, i) => (
            <button
              key={name}
              className="switch"
              onClick={() =>
                set({ layers: s.layers.map((x, j) => (j === i ? !x : x)) })
              }
            >
              {name}
              <i className={s.layers[i] ? "on" : ""} />
            </button>
          ))}
          <button
            className="mt-4"
            onClick={() => {
              clock.start = clock.t;
              set({ ...base, revision: s.revision + 1 });
            }}
          >
            Restore defaults
          </button>
        </>
      )}
    </>
  );
}
