import { Drawer } from "@/components/form-field/drawer";
import { Hero } from "@/components/form-field/hero";

export const metadata = { alternates: { canonical: "/form-field" } };

export default function Page() {
  return (
    <div className="home">
      <Hero />
      <Drawer />
    </div>
  );
}
