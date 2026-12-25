"use client";

import { useSearchParams } from "next/navigation";
import { Desk } from "./desk";

/** Starts the letter to whoever was picked on the first page. */
export function DeskFor() { const to = useSearchParams().get("to") ?? undefined; return <Desk key={to} to={to} />; }
