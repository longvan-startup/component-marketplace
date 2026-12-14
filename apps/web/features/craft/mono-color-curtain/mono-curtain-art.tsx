'use client'

/** Editorial coastal sunset architectural scene rendered in crisp vector gradients. */
export function EditorialCoastalArt() {
  return (
    <svg
      viewBox="0 0 640 360"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id="mc-sky" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#12305c" />
          <stop offset="44%" stopColor="#3b72a8" />
          <stop offset="76%" stopColor="#e58c5a" />
          <stop offset="100%" stopColor="#f5c982" />
        </linearGradient>
        <linearGradient id="mc-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9895b" />
          <stop offset="35%" stopColor="#1f4c73" />
          <stop offset="100%" stopColor="#0c2238" />
        </linearGradient>
        <radialGradient id="mc-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff4d6" />
          <stop offset="68%" stopColor="#ff9a52" />
          <stop offset="100%" stopColor="#e85d38" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="236" fill="url(#mc-sky)" />
      <circle cx="438" cy="144" r="68" fill="url(#mc-sun)" />
      <circle cx="438" cy="144" r="34" fill="#fff3d1" />
      <path
        d="M0 228 L96 146 L204 198 L302 126 L418 206 L532 152 L640 212 L640 236 L0 236 Z"
        fill="#1b3a54"
      />
      <path d="M0 236 L142 174 L260 220 L386 168 L512 224 L640 184 L640 236 Z" fill="#0f5e56" />
      <rect y="232" width="640" height="128" fill="url(#mc-sea)" />
      {/* Sun reflection ribbon on water */}
      <g fill="#ffdca2" opacity="0.65">
        <rect x="394" y="242" width="88" height="4" rx="2" />
        <rect x="406" y="254" width="64" height="3.5" rx="2" opacity="0.8" />
        <rect x="414" y="266" width="48" height="3" rx="1.5" opacity="0.65" />
        <rect x="422" y="279" width="32" height="2.5" rx="1.5" opacity="0.5" />
        <rect x="428" y="294" width="20" height="2" rx="1" opacity="0.35" />
      </g>
      {/* Minimalist concrete coastal pavilion on left cliff */}
      <path d="M0 232 L188 232 L162 296 L0 318 Z" fill="#13222d" />
      <rect x="52" y="178" width="94" height="54" fill="#f3eee4" />
      <rect x="44" y="171" width="110" height="9" fill="#d9cfc0" />
      <rect x="68" y="194" width="28" height="38" fill="#1e3c5c" />
      <rect x="106" y="194" width="26" height="24" fill="#e86a3a" />
      {/* Red coastal buoy accent */}
      <circle cx="262" cy="288" r="9" fill="#e5483b" />
      <ellipse cx="262" cy="298" rx="18" ry="3" fill="#ffffff" opacity="0.28" />
    </svg>
  )
}
