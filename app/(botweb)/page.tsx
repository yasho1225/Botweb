import { Hero } from "@/components/home/hero";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <div style={{ height: "100vh" }} />
    </>
  );
}
