import type { Metadata } from "next";
import { Fixer } from "@/components/second-fuse/fixer";

export const metadata: Metadata = { title: "Fix a toaster", description: "Say what your toaster is doing and take it apart step by step, in 3D.", alternates: { canonical: "/second-fuse/fix" } };
export default function Page() { return <Fixer />; }
