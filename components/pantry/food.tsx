import type { ItemId } from "./words";

/** Flat cut-paper groceries. All stand on y=120 so they line up on a shelf. */
const art: Record<ItemId, React.ReactNode> = {
  beans: <><rect x="22" y="34" width="56" height="86" rx="5" fill="#c9d3d0" /><rect x="22" y="48" width="56" height="54" fill="#d8322a" /><ellipse cx="42" cy="76" rx="8" ry="12" fill="#fff6df" transform="rotate(24 42 76)" /><ellipse cx="60" cy="72" rx="8" ry="12" fill="#fff6df" transform="rotate(-18 60 72)" /></>,
  rice: <><path d="M20 38q30-12 60 0l6 74q-36 14-72 0z" fill="#fff" /><path d="M20 38q30-12 60 0l-3-14q-27-8-54 0z" fill="#2f7d4f" /><circle cx="50" cy="76" r="19" fill="#7fc8ff" /><path d="M34 78q16-18 32 0z" fill="#fff" /><path d="M32 78h36q-2 15-18 15t-18-15z" fill="#12351f" /></>,
  carrots: <><path d="M50 120C34 96 30 66 40 54q10-9 20 0c10 12 6 42-10 66z" fill="#ff8a1f" /><path d="M26 118C18 98 16 76 23 66q8-7 15 1c6 11 0 34-12 51z" fill="#f2700a" /><path d="M74 118c8-20 10-42 3-52q-8-7-15 1c-6 11 0 34 12 51z" fill="#f2700a" /><path d="M50 52C42 34 34 30 30 16c14 4 18 14 20 22 0-12 2-22 8-30 6 12 2 26-2 34 6-8 12-12 20-12-6 14-16 18-26 22z" fill="#2f7d4f" /></>,
  milk: <><path d="M26 50 38 26h24l12 24v70H26z" fill="#fff" /><path d="M26 50 38 26h24l12 24z" fill="#7fc8ff" /><rect x="38" y="16" width="24" height="11" fill="#1f5f9c" /><path d="M26 74q12-10 24 0t24 0v46H26z" fill="#1f5f9c" /></>,
  bread: <><path d="M14 64c-6-26 20-34 36-34s42 8 36 34v50q0 6-6 6H20q-6 0-6-6z" fill="#b8651b" /><path d="M22 66c-5-20 16-26 28-26s33 6 28 26v42q0 4-4 4H26q-4 0-4-4z" fill="#f6cf85" /></>,
  jam: <><rect x="28" y="24" width="44" height="16" rx="3" fill="#d8322a" /><path d="M24 50q0-10 10-10h32q10 0 10 10v62q0 8-8 8H32q-8 0-8-8z" fill="#a9641f" /><rect x="24" y="62" width="52" height="36" fill="#fff6df" /><path d="M41 72q9-8 9 2 0-10 9-2 5 10-3 16-6 4-6-2 0 6-6 2-8-6-3-16z" fill="#a9641f" /></>,
  cereal: <><rect x="20" y="14" width="60" height="106" fill="#fff" /><path d="M20 14h60v30q-30 16-60 0z" fill="#d8322a" /><path d="M28 78h44q-3 24-22 24T28 78z" fill="#1f5f9c" /><g fill="none" stroke="#12351f" strokeWidth="5"><circle cx="40" cy="71" r="5" /><circle cx="53" cy="67" r="5" /><circle cx="63" cy="73" r="5" /></g></>,
  apples: <><path d="M30 120c-18 0-22-40-4-42 6-1 8 2 10 2s4-3 10-2c18 2 14 42-4 42-3 0-4-1-6-1s-3 1-6 1z" fill="#d8322a" /><path d="M66 120c-18 0-22-40-4-42 6-1 8 2 10 2s4-3 10-2c18 2 14 42-4 42-3 0-4-1-6-1s-3 1-6 1z" fill="#e85a3a" /><path d="M48 84c-16 0-20-36-4-38 6-1 7 2 9 2s4-3 9-2c17 2 12 38-3 38-3 0-4-1-6-1s-2 1-5 1z" fill="#6fae3c" /><path d="M53 48q-1-12 5-18" fill="none" stroke="#12351f" strokeWidth="4" /></>,
};

export const Food = ({ id }: { id: ItemId }) => <svg viewBox="0 0 100 120" aria-hidden>{art[id]}</svg>;
