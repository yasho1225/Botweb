/** Two eyes, one shut. They blink over when you point at them. */
export function Eyes() {
  return (
    <svg className="eyes" viewBox="0 0 64 26" aria-hidden="true">
      <g className="eye open"><path d="M2 13C8 3 22 3 28 13 22 23 8 23 2 13Z" /><circle cx="15" cy="13" r="5.2" /></g>
      <path className="lid a" d="M2 12c6 9 20 9 26 0" /><path className="lid b" d="M36 12c6 9 20 9 26 0" />
      <g className="eye other"><path d="M36 13c6-10 20-10 26 0-6 10-20 10-26 0Z" /><circle cx="49" cy="13" r="5.2" /></g>
    </svg>
  );
}
