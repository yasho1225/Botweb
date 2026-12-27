/** What the page and the town tell each other, apart from how far the page has scrolled. */
export const townLink = {
  /** Set while somebody holds the time slider. Otherwise the scroll sets the hour. */
  hour: null as number | null,
  wake: () => {},
  /** The page has jumped: show the new place at once. */
  land: () => {},
  /** Puts one more building on the map, for people who can't click one. */
  put: () => {},
  /** The town reports the hour it is showing. */
  onHour: (() => {}) as (hour: number) => void,
  /** A building was put on the map: what kind of group it is, how many that makes, and whether that was the last one in view. */
  onPut: (() => {}) as (name: string, count: number, all: boolean) => void,
};
