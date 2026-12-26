import { Chart } from "@/components/samegray/chart";

export const metadata = { title: "Findings", description: "Six things your eyes do without telling you, each one to try on yourself.", alternates: { canonical: "/samegray/findings" } };

export default function Page() {
  return <section className="reads page"><h1 className="small-head">Six findings. Each one happens in your own eye.</h1><Chart /></section>;
}
