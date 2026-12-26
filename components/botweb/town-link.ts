/** What the page and the town tell each other, apart from how far the page has scrolled. */
export const townLink = {
  /** Set while somebody holds the time slider. Otherwise the scroll sets the hour. */
  hour: null as number | null,
  name: "",
  wake: () => {},
  /** The page has jumped: show the new place as it is, without playing the way there. */
  land: () => {},
  /** Set for a moment when somebody picks a building step, so the house answers before the page has moved. */
  step: null as number | null,
  hold(step: number | null) { townLink.step = step; townLink.wake(); },
  /** The buildings this visitor put on the map, by number. They stay lit all the way through town. */
  mine: new Set<number>(),
  /** Puts one more building on the map, for people who can't click one. */
  put: () => {},
  /** The town reports the hour it is showing, and which step of the build it has reached. */
  onHour: (() => {}) as (hour: number) => void,
  /** A building was put on the map: what kind of group it is, how many that makes, and whether that was the last one in view. */
  onPut: (() => {}) as (name: string, count: number, all: boolean) => void,
  onStep: (() => {}) as (step: number) => void,
};
