"use client";

import { useSyncExternalStore } from "react";
import { useMedia, useScrollingDown } from "./use-media";
import styles from "./return-tab.module.css";

const never = () => () => {};

/** The way home. Hidden when the site is being previewed inside its own BotWeb case study. */
export function ReturnTab({ slug }: { slug: string }) {
  const framed = useSyncExternalStore(never, () => window.self !== window.top, () => false);
  const away = useScrollingDown();
  // On phones Afterlight already keeps its way back in a corner.
  const small = useMedia("(max-width: 800px)");
  return framed || (small && slug === "afterlight") ? null : <nav aria-label="BotWeb"><a href={`/work/${slug}`} className={styles.tab} data-away={away || undefined}>Back to BotWeb</a></nav>;
}
