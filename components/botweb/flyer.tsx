import { youngSerif } from "@/app/fonts";

/**
 * The flyer of a made-up food pantry, which rearranges itself into its website: the same name, picture, words, button
 * and tabs, only in new places. Where every piece stands at each step is written down in botweb.css.
 */
const says = [
  "A photocopied flyer for an example food pantry, with a grocery bag and four tabs along the bottom.",
  "The same pieces laid out as a plan for a page. The tabs have become the menu.",
  "The plan with its own color and typeface, and the bag in color.",
  "The finished website in a browser: the bag stands under a lamp in a green room, with the shadows of people at a table.",
];

export function Flyer({ step }: { step: number }) {
  return (
    <div className={`flyer ${youngSerif.variable}`} data-step={step} role="img" aria-label={says[step]}>
      <div className="fly">
        <div className="fl-sheet" />
        <div className="fl-in">
          <i className="fl-block" />
          {/* eslint-disable-next-line @next/next/no-img-element -- one picture, moved and scaled with the bag that stands in it */}
          <img className="fl-room" src="/pantry/lamp.webp" alt="" width={2000} height={1250} loading="lazy" />
          <i className="fl-shade" />
          <span className="fl-bag">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/botweb/flyer/bag.webp" alt="" width={366} height={620} loading="lazy" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="fl-copy" src="/botweb/flyer/bag-copy.png" alt="" width={732} height={1240} loading="lazy" />
          </span>
          <b className="fl-name">Elm Street<br />Pantry</b>
          <b className="fl-name fl-set">Elm Street<br />Pantry</b>
          <p className="fl-text">Free groceries<br />every Saturday,<br />9 to noon.</p>
          <span className="fl-btn"><span>Everyone welcome</span><span>Plan a visit</span></span>
          {["Visit", "Give", "Help", "Ask"].map((t) => <span className="fl-tab" key={t}><span>{t}</span></span>)}
          <span className="fl-bar"><i /><i /><i /><span>elmstreetpantry.example</span></span>
        </div>
      </div>
    </div>
  );
}
