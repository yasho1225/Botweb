/** The corner, cut from the same paper as the groceries. The text beside it says the same thing. */
export function StreetMap({ names: [elm, oak, bus, parking], label }: { names: readonly [string, string, string, string]; label: string }) {
  // The sign grows leftward to fit the word, which is longer in Spanish.
  const sign = parking.length * 11.2 + 40;
  return (
    <svg className="map" viewBox="0 0 600 520" role="img" aria-label={`${label}: 12 ${elm}, ${oak}`}>
      <rect width="600" height="520" rx="32" fill="#2f7d4f" />
      <path d="M0 330h600v84H0zM372 0h84v520h-84z" fill="#fff6df" />
      <g fill="#6fae3c"><rect x="28" y="28" width="128" height="120" rx="14" /><rect x="28" y="440" width="316" height="54" rx="14" /><rect x="484" y="28" width="90" height="180" rx="14" /><rect x="484" y="440" width="90" height="54" rx="14" /></g>
      <g fill="#12351f"><circle cx="60" cy="62" r="18" /><circle cx="116" cy="70" r="22" /><circle cx="78" cy="112" r="20" /><circle cx="530" cy="78" r="24" /><circle cx="522" cy="150" r="20" /></g>
      <path d="M186 172 268 96l82 76v140H186z" fill="#ffc629" /><path d="M172 184 268 92l96 92-16 16-80-76-80 76z" fill="#d8322a" />
      <rect x="244" y="244" width="48" height="68" fill="#12351f" /><rect x="204" y="206" width="32" height="32" fill="#fff6df" /><rect x="300" y="206" width="32" height="32" fill="#fff6df" />
      <path d="M350 256h22v56h-22z" fill="#7fc8ff" />
      <g fontWeight="800" fill="#12351f"><text x="28" y="382" fontSize="30">{elm}</text><text transform="translate(424 28) rotate(90)" fontSize="30">{oak}</text></g>
      <g fontWeight="800" fontSize="22"><rect x="196" y="352" width="116" height="42" rx="21" fill="#12351f" /><text x="254" y="380" textAnchor="middle" fill="#fff6df">{bus}</text><rect x={588 - sign} y="232" width={sign} height="42" rx="21" fill="#12351f" /><text x={588 - sign / 2} y="260" textAnchor="middle" fill="#fff6df">{parking}</text><text x="268" y="194" textAnchor="middle" fontSize="40" fill="#12351f">12</text></g>
    </svg>
  );
}
