"use client";

import { useEffect, useRef, useState } from "react";
import { faults } from "./parts";
import type { Toaster } from "./toaster";

/** Say what is wrong, then take it apart one step at a time. */
export function Fixer() {
  const canvas = useRef<HTMLCanvasElement>(null), toaster = useRef<Toaster>(null);
  const [fault, setFault] = useState(0), [step, setStep] = useState(0);
  const f = faults[fault], s = f.steps[step], state = useRef(s);

  useEffect(() => { state.current = s; toaster.current?.open(s.off, s.hold); }, [s]);
  useEffect(() => {
    let dead = false, off = () => {};
    import("./toaster").then(({ Toaster: Make }) => {
      if (dead || !canvas.current) return;
      let t: Toaster; try { t = new Make(canvas.current); } catch { return; }
      toaster.current = t; t.open(state.current.off, state.current.hold);
      const ro = new ResizeObserver(() => t.resize()); ro.observe(canvas.current);
      off = () => { ro.disconnect(); t.destroy(); toaster.current = null; };
    });
    return () => { dead = true; off(); };
  }, []);

  const drag = useRef<number | null>(null);
  return (
    <section className="x-fix">
      <h1>What’s it doing?</h1>
      <div className="x-faults" role="group" aria-label="What the toaster is doing">
        {faults.map((x, i) => <button type="button" key={x.id} aria-pressed={i === fault} onClick={() => { setFault(i); setStep(0); }}>{x.says}</button>)}
      </div>
      <canvas ref={canvas} aria-hidden="true" onPointerDown={(e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onPointerMove={(e) => { const t = toaster.current; if (!t || drag.current === null) return; t.turn += (e.clientX - drag.current) * 0.008; drag.current = e.clientX; t.wake(); }} />
      <div className="x-steps">
        <ol>
          {f.steps.map((x, i) => <li key={f.id + i} aria-current={i === step ? "step" : undefined}><button type="button" onClick={() => setStep(i)}><b>{i + 1}</b><span>{x.do}</span></button></li>)}
        </ol>
        <p className="x-go"><button type="button" className="f-btn" onClick={() => setStep((step + 1) % f.steps.length)}>{step < f.steps.length - 1 ? "Done, what’s next?" : "Start over"}</button><span>{f.cost}</span></p>
      </div>
    </section>
  );
}
