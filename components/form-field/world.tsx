"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { field, type Field } from "./field";

/** What the page wants to see. Pages come and go; the field stays, so going from one to the next moves pins, not pages. */
const world: { form: number; turn: number; api: Field | null; measure: () => void; see: () => void } = { form: 0, turn: 0, api: null, measure: () => {}, see: () => {} };

export function look(form: number, turn = 0) {
  world.form = form; world.turn = turn;
  world.api?.show(form); world.api?.turn(turn);
}

/** Tells the field to build something for as long as a page is open. */
export function Look({ form }: { form: number }) {
  useEffect(() => look(form), [form]);
  return null;
}

/** Call after the words on screen change, so the pins can make room for them. */
export const makeRoom = () => requestAnimationFrame(() => world.measure());

export function World() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"wait" | "on" | "off">("wait");
  const path = usePathname();

  useEffect(() => {
    const el = canvas.current!, quiet = matchMedia("(prefers-reduced-motion: reduce)");
    let covered = false;
    const start = () => {
      world.api?.stop();
      const api = field(el, world.form, quiet.matches, () => setState("on"));
      world.api = api;
      if (!api) { setState("off"); return; }
      api.turn(world.turn); world.measure();
    };
    world.measure = () => {
      const boxes = [...document.querySelectorAll<HTMLElement>("[data-press]")].filter((e) => e.checkVisibility({ visibilityProperty: true })).flatMap((e) => [...(e.dataset.press === "lines" ? e.getClientRects() : [e.getBoundingClientRect()])]);
      world.api?.press(boxes);
    };
    start();
    const cover = () => {
      const under = (document.querySelector("[data-cover]")?.getBoundingClientRect().top ?? innerHeight) <= 0;
      // The opening has a canvas of its own. The pins wait until it is on its way out.
      const lid = document.querySelector(".minute")?.getBoundingClientRect().bottom ?? 0, now = under || lid > innerHeight * 0.62;
      if (now !== covered) { covered = now; world.api?.pause(now); }
      document.documentElement.toggleAttribute("data-covered", under);
      // The menu leaves with the opening and comes back in the field, which has to sink for it.
      const root = document.documentElement, opening = lid > innerHeight * 0.06;
      if (opening !== root.hasAttribute("data-opening")) { root.toggleAttribute("data-opening", opening); makeRoom(); }
    };
    world.see = () => { covered = false; world.api?.pause(false); cover(); };
    world.see();
    let wait = 0, x = -99, y = -99;
    const later = () => { clearTimeout(wait); wait = window.setTimeout(world.measure, 60); };
    const move = (e: PointerEvent) => {
      if (covered || e.pointerType !== "mouse" || Math.hypot(e.clientX - x, e.clientY - y) < 5) return;
      x = e.clientX; y = e.clientY; world.api?.touch(x, y, 0.34);
    };
    const press = (e: PointerEvent) => { if (!covered && !(e.target as HTMLElement).closest("a, button, input")) world.api?.touch(e.clientX, e.clientY, 2.6); };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", press, { passive: true });
    addEventListener("scroll", cover, { passive: true }); addEventListener("resize", later);
    quiet.addEventListener("change", start);
    document.fonts.ready.then(() => world.measure());
    return () => {
      clearTimeout(wait);
      removeEventListener("pointermove", move); removeEventListener("pointerdown", press);
      removeEventListener("scroll", cover); removeEventListener("resize", later); quiet.removeEventListener("change", start);
      world.api?.stop(); world.api = null;
    };
  }, []);

  useEffect(() => { makeRoom(); world.see(); }, [path]);

  return <canvas ref={canvas} className="field" data-state={state} aria-hidden />;
}
