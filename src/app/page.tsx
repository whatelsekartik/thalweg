"use client";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { Briefing, Header, StoryBar } from "@/components/Briefing";
import Drawer from "@/components/Drawer";
import { fly, get, set, story } from "@/store";
const World = dynamic(() => import("@/scene/World"), {
  ssr: false,
  loading: () => <div className="fallback">Preparing river basin…</div>,
});
export default function Home() {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (["INPUT", "SELECT"].includes((e.target as HTMLElement).tagName))
        return;
      const s = get(),
        k = e.key.toLowerCase();
      if (/^[1-6]$/.test(k)) story(+k - 1);
      if (k === " ") {
        e.preventDefault();
        set({ paused: !s.paused, play: false });
      }
      if (k === "r") fly(0);
      if (k === "escape") s.cam >= 4 ? fly(0) : set({ panel: "" });
      if (k === "x") s.cam >= 4 ? set({ explode: !s.explode }) : fly(4);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <main>
      <Header />
      <div className="world">
        <World />
      </div>
      <Briefing />
      <StoryBar />
      <Drawer />
    </main>
  );
}
