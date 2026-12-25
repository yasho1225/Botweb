export type Project = { slug: string; name: string; href: string; kind: string; line: string; wall: string; ink: string; alt: string };

export const projects: Project[] = [
  { slug: "pocketful", name: "Pocketful", href: "/pocketful", kind: "Seed library", line: "Borrow a pocket of heirloom beans in spring. Bring some back in autumn.", wall: "#a3bf7c", ink: "#3d0a1a", alt: "Pocketful's opening page: hundreds of glossy patterned beans under a large headline." },
  { slug: "morrow-fen", name: "Morrow & Fen", href: "/morrow-fen", kind: "Glass maker", line: "Six pieces of colored glass, each shown by the light that comes through it.", wall: "#f0b8a0", ink: "#33191a", alt: "Morrow & Fen's opening page: a row of colored glass vessels throwing long tinted shadows." },
  { slug: "ditto-ditto", name: "Ditto Ditto", href: "/ditto-ditto", kind: "Poster studio", line: "A print shop with two inks. Swap them, and the whole site reprints itself.", wall: "#ffd23e", ink: "#1d1a5e", alt: "Ditto Ditto's opening page: a wall of overlapping two-ink posters." },
  { slug: "long-cold", name: "The Long Cold", href: "/long-cold", kind: "Ice core archive", line: "800,000 years of air, trapped in ice. Scroll down and read it.", wall: "#b9d6e2", ink: "#0d2a4a", alt: "The Long Cold's opening page: a tall column of layered blue ice beside a line of carbon dioxide readings." },
];
