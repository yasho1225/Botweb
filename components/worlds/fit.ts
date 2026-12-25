/** Splits a name over one to three lines, whichever lets the letters be largest in the box. */
export function fitLines(name: string, width: (line: string) => number, box: { w: number; h: number }, lead: number, max = Infinity, rows = 3) {
  const words = name.trim().split(/\s+/);
  let best = { size: 0, lines: [name] };
  const tryLines = (lines: string[]) => {
    const widest = Math.max(...lines.map(width), 1); // width of the line at 100px
    const size = Math.min((box.w / widest) * 100, box.h / (lead * lines.length), max);
    if (size > best.size * 1.06) best = { size, lines };
  };
  const split = (from: number, left: number, acc: string[]) => {
    if (left === 1) return tryLines([...acc, words.slice(from).join(" ")]);
    for (let i = from + 1; i <= words.length - left + 1; i++) split(i, left - 1, [...acc, words.slice(from, i).join(" ")]);
  };
  for (let n = 1; n <= Math.min(rows, words.length); n++) split(0, n, []);
  return best;
}

let pen: CanvasRenderingContext2D | null = null;
/** Width of text at 100px in the font an element uses. */
export function ruler(el: Element, tracking = 0) {
  pen ??= document.createElement("canvas").getContext("2d")!;
  const s = getComputedStyle(el);
  const font = `${s.fontWeight} 100px ${s.fontFamily}`;
  return (t: string) => { pen!.font = font; return pen!.measureText(t).width + tracking * 100 * t.length; };
}
export const penFor = (el: Element) => { ruler(el)(""); return pen!; };
