/** The four demonstration sites shown on the home page, in the order the posters are pasted. */
export type Demo = { slug: string; name: string; href: string; tab: string; kind: string; line: string; color: string; cover: string; phone: string };

export const demos: Demo[] = [
  { slug: "small-hours", name: "Small Hours", href: "/small-hours", tab: "a watch with no hands", kind: "Watchmaker", line: "A watch with no hands. Press it, and it strikes your real local time.", color: "#5a0f16", cover: "/work/afterlight.webp", phone: "/work/afterlight-phone.webp" },
  { slug: "crossways", name: "Crossways", href: "/crossways", tab: "bridges for animals", kind: "Environmental nonprofit", line: "A road cuts the whole website in half, until you build the bridge.", color: "#2c2d30", cover: "/work/wild-signal.webp", phone: "/work/wild-signal-phone.webp" },
  { slug: "one-eye-shut", name: "One Eye Shut", href: "/one-eye-shut", tab: "pictures you walk into", kind: "Creative studio", line: "Paintings that only line up from one spot, in a yard you walk through.", color: "#1f3fd0", cover: "/work/form-field.webp", phone: "/work/form-field-phone.webp" },
  { slug: "samegray", name: "Samegray", href: "/samegray", tab: "tests for your own eyes", kind: "Vision research institute", line: "One gray that never changes and never looks the same twice.", color: "#ffd23f", cover: "/samegray/cover.webp", phone: "/samegray/phone.webp" },
];

/** Concept sites from before this set. They keep working, and stay listed below the posters. */
export const earlier = [
  { name: "Afterlight", href: "/work/afterlight", line: "a museum that opens after dark" },
  { name: "Form / Field", href: "/work/form-field", line: "an architecture studio" },
  { name: "Wild Signal", href: "/work/wild-signal", line: "a wildlife group you listen to" },
  { name: "Outpace", href: "/work/outpace", line: "a running shop" },
  { name: "Elm Street Pantry", href: "/examples/elm-street-pantry", line: "a food pantry" },
];
