"use client";

import { useSyncExternalStore } from "react";
import styles from "./return-tab.module.css";

const never = () => () => {};

/** The way home. Hidden when the site is being previewed inside its own BotWeb case study. */
export function ReturnTab({ slug }: { slug: string }) {
  const framed = useSyncExternalStore(never, () => window.self !== window.top, () => false);
  return framed ? null : <nav aria-label="BotWeb"><a href={`/#work-${slug}`} className={styles.tab}>Back to BotWeb</a></nav>;
}
