"use client";

import { useSyncExternalStore } from "react";
import styles from "./concept-bar.module.css";

const never = () => () => {};

/** Says on every page of a concept site that it is one, and leads home. Inside BotWeb's own viewer, the viewer says it instead. */
export function ConceptBar({ name }: { name: string }) {
  const framed = useSyncExternalStore(never, () => window.self !== window.top, () => false);
  return framed ? null : <p className={styles.bar}><span>{name} is made up. BotWeb designed and built it to show what we can do.</span> <a href="/#work">Back to BotWeb</a></p>;
}
