"use client";

type LogoProps = {
  size?: number; // height in px
  showText?: boolean;
  textColor?: "light" | "dark";
};

export default function Logo({ size = 88, showText = false, textColor = "light" }: LogoProps) {
  const id = "sc-logo-" + Math.random().toString(36).slice(2, 8);
  const gid = `${id}-gold`;
  const nid = `${id}-navy`;
  const bg = `${id}-glow`;

  const leaves = (side: 1 | -1) => {
    const leafEls = [];
    const count = 7;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1); // 0 (bottom) -> 1 (top)
      const y = 318 - t * 118;
      const x = side * (34 + Math.sin(t * 1.2) * 66);
      const rot = side * (-18 - t * 52);
      leafEls.push(
        <ellipse key={i} cx={120 + x} cy={y} rx={13 - t * 4} ry={4.6} fill={`url(#${gid})`} transform={`rotate(${rot} ${120 + x} ${y})`} opacity={0.95 - t * 0.1} />
      );
    }
    return leafEls;
  };

  return (
    <svg width={size * 0.72} height={size} viewBox="0 0 240 340" fill="none" aria-hidden="true" style={{ display: "block" }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4e3a0" />
          <stop offset="45%" stopColor="#c9a227" />
          <stop offset="100%" stopColor="#8a6a14" />
        </linearGradient>
        <linearGradient id={nid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a2f57" />
          <stop offset="100%" stopColor="#0a1931" />
        </linearGradient>
        <radialGradient id={bg} cx="0.5" cy="0.45" r="0.55">
          <stop offset="0%" stopColor="#e8c96a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#e8c96a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* glow */}
      <circle cx="120" cy="168" r="150" fill={`url(#${bg})`} />

      {/* ---- crown ---- */}
      <g>
        <path d="M86 40 L92 20 L104 33 L120 12 L136 33 L148 20 L154 40 Z" fill={`url(#${gid})`} stroke="#7c5f16" strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="86" y="40" width="68" height="10" rx="3" fill={`url(#${gid})`} stroke="#7c5f16" strokeWidth="1" />
        <circle cx="120" cy="11" r="3.4" fill="#f4e3a0" stroke="#7c5f16" strokeWidth="1" />
        <circle cx="92" cy="19" r="2.4" fill="#e2c476" />
        <circle cx="148" cy="19" r="2.4" fill="#e2c476" />
      </g>

      {/* ---- globe ---- */}
      <g stroke="#e0bd54" strokeWidth="1.4" fill="none">
        <circle cx="120" cy="64" r="26" fill="#101f3a" strokeOpacity="0.9" />
        <ellipse cx="120" cy="64" rx="26" ry="26" />
        <ellipse cx="120" cy="64" rx="12.5" ry="26" />
        <ellipse cx="120" cy="64" rx="26" ry="10.5" strokeOpacity="0.75" />
        <line x1="94" y1="64" x2="146" y2="64" strokeOpacity="0.55" />
      </g>

      {/* ---- laurel branches ---- */}
      <g opacity="0.96">
        {leaves(-1)}
        {leaves(1)}
        <path d="M42 292 C40 250 48 210 64 176" stroke="#C9A227" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M198 292 C200 250 192 210 176 176" stroke="#C9A227" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>

      {/* ---- shield ---- */}
      <path d="M120 102 L56 116 Q56 178 96 238 Q110 258 120 272 Q130 258 144 238 Q184 178 184 116 L120 102 Z" fill={`url(#${gid})`} stroke="#6b5113" strokeWidth="2" />
      <path d="M120 112 L68 124 Q68 178 102 232 Q113 248 120 260 Q127 248 138 232 Q172 178 172 124 L120 112 Z" fill={`url(#${nid})`} stroke="#c9a227" strokeWidth="1.6" />

      {/* inner ornament corners */}
      <path d="M76 128 C82 136 82 144 78 150" stroke="#c9a227" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.8" />
      <path d="M164 128 C158 136 158 144 162 150" stroke="#c9a227" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.8" />

      {/* ---- SC monogram ---- */}
      <text x="120" y="196" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700" fontSize="64" fill={`url(#${gid})`} stroke="#6b5113" strokeWidth="0.6">SC</text>
      <line x1="96" y1="212" x2="144" y2="212" stroke="#c9a227" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      <text x="120" y="228" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9" letterSpacing="3.5" fill="#e2c476">★ ★ ★</text>

      {showText && (
        <text x="120" y="318" textAnchor="middle" fontFamily="Georgia, serif" letterSpacing="4" fontSize="11" fill="#c9a227">SINCE 2001</text>
      )}
    </svg>
  );
}
