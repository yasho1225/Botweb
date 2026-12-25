"use client";

import { useSyncExternalStore } from "react";
import { radio } from "./radio";

/** Re-renders when the station changes show, starts or stops. */
export function useRadio() { useSyncExternalStore(radio.subscribe, () => radio.snapshot, () => "false|4||0.8"); return radio; }
