/** What the page and the town tell each other, apart from how far the page has scrolled. */
export const townLink = {
  /** Set while somebody holds the time slider. Otherwise the scroll sets the hour. */
  hour: null as number | null,
  name: "",
  wake: () => {},
  /** Puts one more building on the map, for people who can't click one. */
  put: () => {},
  /** The town reports the hour it is showing, and which step of the build it has reached. */
  onHour: (() => {}) as (hour: number) => void,
  onStep: (() => {}) as (step: number) => void,
};
