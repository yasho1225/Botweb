import type { Metadata } from "next";
import { Suspense } from "react";
import { DeskFor } from "@/components/slowpost/desk-for";

export const metadata: Metadata = { title: "Write a letter", description: "Pick paper and ink, write one page, fold it, stamp it and drop it in the box. Nothing is sent.", alternates: { canonical: "/slowpost/write" } };
export default function Page() { return <Suspense><DeskFor /></Suspense>; }
