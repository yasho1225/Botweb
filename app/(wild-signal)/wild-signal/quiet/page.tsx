import type { Metadata } from "next";
import { Pledge } from "@/components/wild-signal/pledge";

export const metadata: Metadata = { title: "Get quieter", description: "Small, ordinary ways to give animals their hearing back. Pick a few and take them with you as a list.", alternates: { canonical: "/wild-signal/quiet" } };

export default function Page() {
  return (
    <div className="quiet">
      <a target="_top" href="/work/wild-signal" className="wh-by">Concept by BotWeb</a>
      <h1>You are allowed to be less loud.</h1>
      <p className="quiet-lede">We don’t want your money, partly because we don’t exist. We’d like a bit of your volume.</p>
      <Pledge />
    </div>
  );
}
