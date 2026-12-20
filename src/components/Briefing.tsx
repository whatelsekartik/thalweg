import { useEffect, useMemo, useState } from "react";
import {
  Waves,
  CloudFog,
  ScanLine,
  AudioLines,
  Route,
  Fingerprint,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SlidersHorizontal,
  BookOpen,
  Layers,
  Plus,
  Minus,
  Maximize,
  Sun,
  CloudRain,
  Rotate3D,
  Focus,
  Mouse,
  Video,
  ArrowUpRight,
} from "lucide-react";
import { clock, fly, get, set, story, useSim } from "@/store";
import { survey, tide } from "@/physics/flowField";
import { radar } from "@/physics/radarPhysics";
import { predict } from "@/physics/zermelo";
const chapters = [
  [
    "The border moves",
    "The border moves.",
    "Sandbars shift with every monsoon. Fixed posts encode a line that is gone by September.",
    "Δbank = median |x(t) − x(dry)|",
  ],
  [
    "Fog & flood",
    "Fog and flood break cameras.",
    "At 40 m visibility the camera loses its reach. A 77 GHz gate still senses through fog, but a flood can snap its mooring.",
    "Two-way loss = 2R · γ",
  ],
  [
    "Hidden crossings",
    "The river exposes what weeds hide.",
    "A camera sees weeds over a ₹500 tube. Compare its sideways motion with a passive drifter in the same current.",
    "Δ⊥ = |(v − u) · n|",
  ],
  [
    "Quiet tracks",
    "Logs and anchored boats stay quiet.",
    "A log follows its ghost. An anchored boat falls behind, not across the current.",
    "Δ⊥ ≈ 0 even when |v − u| > 0",
  ],
  [
    "Interception",
    "Interception leaves the water.",
    "Red hatching rules out a water chase. The response team takes the dry road to the predicted landing zone.",
    "g = e·u + √(v² − |u × e|²)",
  ],
  [
    "Trust & verify",
    "300 fishers, ~0.3 false alerts.",
    "A cooperative tag clears routine traffic. Two returns sharing a code 3 km apart require human review.",
    "FA = 300 × 0.30 × 0.10 × 0.03",
  ],
];
const icons = [Waves, CloudFog, ScanLine, AudioLines, Route, Fingerprint];
export function toggle(name: string) {
  set({ panel: get().panel === name ? "" : name });
}
export function Header() {
  const s = useSim();
  return (
    <header>
      <div className="brand">
        <svg
          width="39"
          height="34"
          viewBox="0 0 39 34"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
        >
          {[0, 7, 14].map((y) => (
            <path
              key={y}
              d="M2 15 C10 15 10 4 19 8 S29 14 37 3"
              transform={`translate(0 ${y})`}
            />
          ))}
        </svg>
        THALWEG
      </div>
      <span className="subbrand">Riverine Sensing System</span>
      <div className="flex-1" />
      <button className="live" onClick={() => set({ paused: !s.paused })}>
        <i style={{ background: s.paused ? "#e5a93b" : "" }} />
        {s.paused ? "Paused" : "Simulation live"}
      </button>
      <button
        className="nav"
        title="Engineering notes"
        onClick={() => toggle("engineering")}
      >
        <BookOpen /> <span>Engineering</span>
      </button>
      <button
        className="nav boxed"
        title="Controls"
        onClick={() => toggle("controls")}
      >
        <SlidersHorizontal />
        <span>Controls</span>
      </button>
    </header>
  );
}
export function Briefing() {
  const s = useSim(),
    i = s.step,
    [seconds, update] = useState(0);
  useEffect(() => {
    const id = setInterval(() => update(Math.floor(clock.age)), 400);
    return () => clearInterval(id);
  }, []);
  const [shift, lost] = useMemo(() => survey(s.flood), [s.flood]);
  const u = tide(s.hour),
    r = radar(s.gain, s.fog, s.rain),
    arrival = useMemo(() => predict(u), [u]),
    eta = arrival.eta,
    qrt = 15 + Math.abs(100 - arrival.offset) / 8;
  const numbers = [
    ["Bankline shift", `${shift.toFixed(1)} m`, "Chars lost", `${lost} / 6`],
    [
      "Visibility",
      `${5000 - s.fog * 49.6} m`,
      "Head range",
      `${r.range.toFixed(1)} m`,
    ],
    [
      "Cross-stream",
      "0.30 m/s",
      "3σ floor",
      `${(0.1 + 0.0005 * s.silt).toFixed(2)} m/s`,
    ],
    ["Tidal flow", `${u.toFixed(2)} m/s`, "Cross-stream", "0.00 m/s"],
    [
      "Target ETA",
      isFinite(eta) ? `${eta.toFixed(0)} s` : "Infeasible",
      "Dry QRT ETA",
      isFinite(eta) ? `${qrt.toFixed(0)} s` : "Hold",
    ],
    [
      "Sector tracks",
      `${Math.min(303, seconds * 40)} / 303`,
      "False alerts",
      "0.27 / night",
    ],
  ][i];
  return (
    <>
      {s.cam < 4 && (
        <>
          <div className={s.cam === 0 ? "" : "shade"} />
          <section className="intro">
            <div className="eyebrow">
              <span>0{i + 1} / 06</span>
              <b /> GUIDED STORY
            </div>
            <h1>{chapters[i][1]}</h1>
            <p>
              {i === 3 && Math.abs(u) < 0.04
                ? "Dead calm: the river stops hiding things. Any motion merits a check."
                : chapters[i][2]}
            </p>
            {i !== 0 && (
              <div className="formula">
                {chapters[i][3]}
                {i === 4 && (
                  <>
                    <br />
                    NO-CHASE · d|u| ≥ {s.limit} m²/s
                  </>
                )}
                {i === 5 && (
                  <>
                    <br />
                    {seconds < 4
                      ? "Scanning · 300 routine + 3 attempts"
                      : "Duplicate code · operator review"}
                  </>
                )}
              </div>
            )}
            {i >= 2 && (
              <button className="link" onClick={() => toggle("evidence")}>
                {i === 5 ? "Open L5 decision ladder" : "Inspect evidence"}{" "}
                <ArrowUpRight />
              </button>
            )}
          </section>
          <div className="metrics" title={chapters[i][3]}>
            {[0, 2].map((k) => (
              <div key={k}>
                <small>{numbers[k]}</small>
                <strong>{numbers[k + 1]}</strong>
              </div>
            ))}
          </div>
          <div className="season">
            {i === 3 ? (
              <>
                <button onClick={() => set({ hour: 0 })}>Slack</button>
                <input
                  aria-label="M2 phase"
                  type="range"
                  min="0"
                  max="12.42"
                  step=".01"
                  value={s.hour}
                  onChange={(e) => set({ hour: +e.target.value })}
                />
                <span>{s.hour.toFixed(2)} h</span>
              </>
            ) : (
              <>
                <button
                  className={s.flood < 0.5 ? "dry" : ""}
                  onClick={() => set({ flood: 0, manual: true })}
                >
                  <Sun />
                  Dry
                </button>
                <input
                  aria-label="Season"
                  type="range"
                  min="0"
                  max="1"
                  step=".01"
                  value={s.flood}
                  style={{
                    background: `linear-gradient(to right,#7cc4fa ${s.flood * 100}%,#404750 0)`,
                  }}
                  onChange={(e) =>
                    set({ flood: +e.target.value, manual: true })
                  }
                />
                <button
                  className={s.flood >= 0.5 ? "wet" : ""}
                  onClick={() => set({ flood: 1, manual: true })}
                >
                  <CloudRain />
                  Monsoon
                </button>
              </>
            )}
          </div>
        </>
      )}
      <div className="tools">
        <div id="needle">
          <span>N</span>
          <svg width="23" height="27" viewBox="0 0 24 28">
            <path fill="#d2dce5" d="M12 0L20 24L12 18Z" />
            <path fill="#74808f" d="M12 0L4 24L12 18Z" />
          </svg>
        </div>
        <div className="stack">
          {[
            [Video, "Camera presets", () => toggle("camera")],
            [Layers, "Layers", () => toggle("layers")],
            [Plus, "Zoom in", () => set({ zoom: s.zoom * 1.22 })],
            [Minus, "Zoom out", () => set({ zoom: s.zoom / 1.22 })],
            [Focus, "Reset camera", () => fly(0)],
            [
              Maximize,
              "Fullscreen",
              () =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement
                      .requestFullscreen()
                      .catch(() => {}),
            ],
          ].map(([Icon, title, fn]) => {
            const I = Icon as typeof Plus;
            return (
              <button
                key={String(title)}
                title={String(title)}
                onClick={fn as () => void}
              >
                <I />
              </button>
            );
          })}
        </div>
      </div>
      <div className="hints">
        <Rotate3D /> Drag to orbit <Mouse /> Scroll to zoom
      </div>
    </>
  );
}
export function StoryBar() {
  const s = useSim();
  return (
    <footer>
      <div className="transport">
        <button title="Previous" onClick={() => story((s.step + 5) % 6)}>
          <ChevronLeft />
        </button>
        <button
          title={s.play ? "Pause story" : "Play story"}
          className="play"
          onClick={() => {
            if (!s.play) clock.start = clock.t;
            set({ play: !s.play, paused: s.play });
          }}
        >
          {s.play ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <button title="Next" onClick={() => story((s.step + 1) % 6)}>
          <ChevronRight />
        </button>
      </div>
      {chapters.map(([name], i) => {
        const Icon = icons[i];
        return (
          <button
            className={"chapter " + (s.step === i ? "chosen" : "")}
            key={i}
            title={name}
            onClick={() => story(i)}
          >
            <span>
              <Icon />0{i + 1}
            </span>
            <b>{name}</b>
          </button>
        );
      })}
    </footer>
  );
}
