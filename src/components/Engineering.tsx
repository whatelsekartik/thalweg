import { useState } from "react";
import { checks } from "@/physics/validation";
import { rates } from "@/physics/bayesianFusion";
import { useSim } from "@/store";
import { Slider } from "./Controls";
export default function Engineering() {
  const [tab, choose] = useState(0),
    [spacing, S] = useState(300),
    [bom, B] = useState(70),
    [attr, A] = useState(35),
    [n, N] = useState(300),
    [a, T] = useState(3),
    [tag, C] = useState(70),
    [pattern, P] = useState(90),
    [flag, F] = useState(3),
    s = useSim(),
    count = Math.ceil(112780 / spacing),
    cost = (count * bom) / 1e4,
    annual = (cost * attr) / 100,
    total = cost + annual * 5;
  return (
    <>
      <div className="grid2">
        {["Validation", "Economics", "False alerts", "Blind spots"].map(
          (x, i) => (
            <button
              key={i}
              onClick={() => choose(i)}
              className={i === tab ? "active" : ""}
            >
              {x}
            </button>
          ),
        )}
      </div>
      <p className="warn">
        Illustrative assumptions · Not field measurements. Pilot validation
        required.
      </p>
      {tab === 0 ? (
        <>
          <h3>Numerical / closed form</h3>
          {checks(0.7, 1.2 + s.flood, s.gain).map(([n, x, y]) => (
            <div key={n} className="row">
              {n}
              <output>
                {x.toFixed(2)} / {y.toFixed(2)}
              </output>
            </div>
          ))}
          <h3>Wide channel · D = UW/v</h3>
          <p>
            3 km at 0.7 m/s takes 71.4 minutes. A 2 m/s current carries a
            swimmer 8.57 km. At the selected season the reference current is{" "}
            {(1.2 + s.flood).toFixed(2)} m/s. The raft watches radar-bright
            boats instead.
          </p>
          <h3>Tide · 2/π asin(v/Umax)</h3>
          <p>
            Fraction of the M2 cycle with |U| below 0.7 m/s. Reference amplitude
            1.2 m/s; 10,000 time samples.
          </p>
          <h3>77 GHz · clear air</h3>
          <p>
            Monostatic free-space equation vs range bisection. 12 dBm transmit,{" "}
            {s.gain} dBi each way, −20 dBsm, −123 dBm threshold and assumed 10
            dB processing gain. Not a detection probability.
          </p>
          <h3>Scale & limits</h3>
          <p>
            Composite basin, not site coordinates. Local creek scale 5 m/unit;
            the 3 km main channel and hardware are rescaled for legibility.
            Shift = median absolute displacement of the sampled near bank vs
            dry. Chars lost counts submerged reference peaks. Landing uses a
            local 200 × 200 m grid, 16 headings, constant tidal current and 24 m
            crossing. Green ellipse marks arrivals within 25% of earliest grid
            time, not a statistical confidence region. Road time assumes a 15 s
            mobilisation and 8 m/s on the inland road. Animation is accelerated.
          </p>
        </>
      ) : tab === 1 ? (
        <>
          <h3>West Bengal · 112.78 km</h3>
          <Slider
            label="Gate spacing"
            min={100}
            max={500}
            step={10}
            v={spacing}
            unit=" m"
            change={S}
          />
          <Slider
            label="Gate BOM"
            min={60}
            max={180}
            v={bom}
            unit="k INR"
            change={B}
          />
          <Slider
            label="Annual attrition"
            min={20}
            max={60}
            v={attr}
            unit="%"
            change={A}
          />
          <div className="row">
            {count} gates<output>₹{cost.toFixed(2)} Cr</output>
          </div>
          <div className="row">
            Replacements / year<output>₹{(annual * 100).toFixed(1)} L</output>
          </div>
          <div className="row">
            5 years<output>₹{total.toFixed(2)} Cr</output>
          </div>
          <div className="row">
            5 years / km<output>₹{(total / 112.78).toFixed(3)} Cr</output>
          </div>
          <h3>BOLD-QIT reference</h3>
          <p>
            ₹86 Cr / 61 km ≈ ₹1.41 Cr/km capital only. Not like-for-like:
            gate-only projections exclude staff, rafts, logistics, towers and
            civil works.
          </p>
        </>
      ) : tab === 2 ? (
        <>
          <Slider label="Legitimate traffic" v={n} max={1000} change={N} />
          <Slider label="Attempts" v={a} max={30} change={T} />
          <Slider label="Tag clearance" v={tag} max={100} unit="%" change={C} />
          <Slider
            label="Pattern clearance of rest"
            v={pattern}
            max={100}
            unit="%"
            change={P}
          />
          <Slider
            label="Crossing false flags"
            v={flag}
            max={20}
            unit="%"
            change={F}
          />
          {rates(n, a, tag, pattern, flag).map(({ fa, precision }, i) => (
            <div key={i} className="row">
              {i ? "Layered" : "Single-stage"}
              <output>
                {fa.toFixed(2)} FA · {precision.toFixed(1)}%
              </output>
            </div>
          ))}
          <p>
            Per sector-night · precision = true alerts / all alerts.
            Single-stage uses one-third the selected flag rate (1% baseline) and
            96% recall. Layered applies the full rate after both clearances and
            assumes 81% recall.
          </p>
        </>
      ) : (
        [
          "Registered boats can conceal cargo inside a bilge.",
          "Cloudbursts can degrade coverage for 30–60 minutes.",
          "Wide gate spacing leaves swimmer-sized gaps.",
          "Tag lending and insider leaks may evade duplicate checks.",
          "Ripple-free slack water removes the flow reference.",
          "A six-day Sentinel-1 revisit misses flash floods.",
          "Far-bank staging is outside this sensing envelope.",
          "ISM-band LoRa can be jammed.",
          "Unattended equipment is vulnerable to theft and vandalism.",
        ].map((v, i) => (
          <div className="row" key={i}>
            {i + 1}. {v}
          </div>
        ))
      )}
    </>
  );
}
