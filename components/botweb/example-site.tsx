import Image from "next/image";

/** What we make, shown plainly: one finished website, on a laptop and on a phone. */
export function ExampleSite() {
  return (
    <figure className="ex">
      <div className="ex-both" role="img" aria-label="An example website for a food pantry, on a laptop and on a phone. It shows a photo of volunteers, the opening hours, and buttons to plan a visit or volunteer.">
        <div className="ex-laptop">
          <div className="ex-bar"><i /><i /><i /><span>elmstreetpantry.example</span></div>
          <div className="ex-nav"><b>Elm Street Pantry</b><span>Visit</span><span>Volunteer</span><span>Donate</span></div>
          <div className="ex-main">
            <div className="ex-photo"><Image src="/botweb/pantry-volunteers.webp" fill sizes="(max-width: 800px) 90vw, 48vw" alt="" priority /></div>
            <div className="ex-say">
              <strong>Groceries for every neighbor.</strong>
              <p>Open Saturdays, 9 to noon.<br />12 Elm Street</p>
              <p className="ex-btns"><b>Plan a visit</b><b>Volunteer</b></p>
            </div>
          </div>
        </div>
        <div className="ex-phone">
          <b className="ex-name">Elm Street Pantry</b>
          <div className="ex-photo"><Image src="/botweb/pantry-volunteers.webp" fill sizes="220px" alt="" /></div>
          <strong>Groceries for every neighbor.</strong>
          <p>Open Saturdays, 9 to noon.</p>
          <b className="ex-go">Plan a visit</b>
        </div>
      </div>
      <figcaption>An example we made up, to show the kind of site we build.</figcaption>
    </figure>
  );
}
