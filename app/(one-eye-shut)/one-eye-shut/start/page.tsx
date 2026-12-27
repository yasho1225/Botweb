import type { Metadata } from "next";
import { Start } from "@/components/one-eye-shut/brief";

export const metadata: Metadata = { title: "Start a picture", description: "Type a word, see it painted across a yard, and choose the spot it is seen from. A concept by BotWeb.", alternates: { canonical: "/one-eye-shut/start" } };
export default function Page() { return <Start />; }
