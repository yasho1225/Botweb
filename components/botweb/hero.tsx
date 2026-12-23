"use client";

import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { shapes } from "./slogan-shapes";

/** Centers of the round letters, in font units. The two in "Good" are eyes and the one in "Loud" is a mouth. */
const EYES = [[1242, -273], [1933, -273]] as const;
const MOUTH = [1127, -273] as const;

type Place = { x: number; y: number; scale: number };
type Setting = { box: [number, number]; good: Place; causes: Place; loud: Place; websites: Place };

/** Both settings are justified: every line fills the full width. */
const settings: Record<"wide" | "tall", Setting> = {
  wide: {
    box: [1400, 524],
    good: { x: -12.4, y: 242, scale: 0.31 },
    causes: { x: 937, y: 242, scale: 0.1096 },
    loud: { x: -12.4, y: 520, scale: 0.31 },
    websites: { x: 892, y: 520, scale: 0.0978 },
  },
  tall: {
    box: [1000, 928],
    good: { x: -13.7, y: 268, scale: 0.3436 },
    causes: { x: -7, y: 428, scale: 0.238 },
    loud: { x: -14.5, y: 740, scale: 0.363 },
    websites: { x: 0, y: 925, scale: 0.1925 },
  },
};

const put = ({ x, y, scale }: Place) => `translate(${x} ${y}) scale(${scale})`;

function Face({ kind }: { kind: "wide" | "tall" }) {
  const s = settings[kind];
  return (
    <svg className={`face face-${kind}`} viewBox={`0 0 ${s.box[0]} ${s.box[1]}`} aria-hidden>
      <g transform={put(s.good)}>
        <path d={shapes.good.letters} />
        {shapes.good.rounds.map((d, i) => (
          <g key={i} className="eye">
            <path d={d} />
            <g className="lids" style={{ transformOrigin: `${EYES[i][0]}px ${EYES[i][1]}px` }}>
              <ellipse className="iris" cx={EYES[i][0]} cy={EYES[i][1]} rx="205" ry="180" />
              <circle className="pupil" cx={EYES[i][0]} cy={EYES[i][1]} r="92" />
            </g>
          </g>
        ))}
      </g>
      <path transform={put(s.causes)} d={shapes.causes.letters} />
      <g transform={put(s.loud)}>
        <path d={shapes.loud.letters} />
        <path d={shapes.loud.rounds[0]} />
        <ellipse className="mouth" cx={MOUTH[0]} cy={MOUTH[1]} rx="127" ry="113" style={{ transformOrigin: `${MOUTH[0]}px ${MOUTH[1]}px` }} />
      </g>
      <path transform={put(s.websites)} d={shapes.websites.letters} />
    </svg>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReduced();

  // The headline looks at whatever the visitor is doing: the pointer, a tap, or the link they have tabbed to.
  useEffect(() => {
    const el = root.current!;
    if (reduced) return;
    const eyes = [...el.querySelectorAll<SVGGElement>(".eye")].map((g) => ({ iris: g.querySelector<SVGEllipseElement>(".iris")!, pupil: g.querySelector<SVGCircleElement>(".pupil")!, x: 0, y: 0 }));
    let target: { x: number; y: number } | null = null;
    let raf = 0;
    const frame = () => {
      raf = 0;
      let moving = false;
      for (const eye of eyes) {
        const b = eye.iris.getBoundingClientRect();
        if (!b.width || !target) continue;
        const dx = target.x - (b.left + b.width / 2), dy = target.y - (b.top + b.height / 2);
        const far = Math.hypot(dx, dy) || 1, reach = Math.min(1, far / (b.width * 1.2));
        const tx = (dx / far) * reach * 98, ty = (dy / far) * reach * 76;
        eye.x += (tx - eye.x) * 0.2; eye.y += (ty - eye.y) * 0.2;
        eye.pupil.style.transform = `translate(${eye.x.toFixed(1)}px, ${eye.y.toFixed(1)}px)`;
        if (Math.abs(tx - eye.x) + Math.abs(ty - eye.y) > 0.4) moving = true;
      }
      if (moving) raf = requestAnimationFrame(frame);
    };
    const look = (x: number, y: number) => { target = { x, y }; raf ||= requestAnimationFrame(frame); };
    const at = (node: Element) => { const b = node.getBoundingClientRect(); look(b.left + b.width / 2, b.top + b.height / 2); };
    const point = (e: PointerEvent) => look(e.clientX, e.clientY);
    const focus = (e: FocusEvent) => at(e.target as Element);
    // First glance: wake up, then look at the button.
    const wake = window.setTimeout(() => { if (!target) at(el.querySelector(".btn")!); }, 900);
    window.addEventListener("pointermove", point, { passive: true });
    window.addEventListener("pointerdown", point, { passive: true });
    document.addEventListener("focusin", focus);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(wake); window.removeEventListener("pointermove", point); window.removeEventListener("pointerdown", point); document.removeEventListener("focusin", focus); };
  }, [reduced]);

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title">
        <span className="sr-only">Good causes. Loud websites.</span>
        <Face kind="wide" />
        <Face kind="tall" />
      </h1>
      <div className="hero-copy">
        <p>We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
        <a href="#contact" className="btn">Start a project</a>
      </div>
    </section>
  );
}
