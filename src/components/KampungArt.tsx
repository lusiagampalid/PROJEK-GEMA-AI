import React from 'react';

export const TitleEmblemSVG: React.FC = () => (
  <svg
    viewBox="0 0 540 120"
    className="w-full max-w-xl h-auto select-none"
    role="img"
    aria-label="Misi Tokey Cilik: Cabaran Wang di Tamu Kampung"
  >
    {/* Decorative wooden signboard plaque */}
    <rect x="12" y="10" width="516" height="96" rx="18" fill="#FEF3C7" stroke="#92400E" strokeWidth="4" />
    <rect x="20" y="18" width="500" height="80" rx="12" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.5" strokeDasharray="6 4" />
    {/* Corner brass nails */}
    <circle cx="32" cy="30" r="4" fill="#B45309" />
    <circle cx="508" cy="30" r="4" fill="#B45309" />
    <circle cx="32" cy="86" r="4" fill="#B45309" />
    <circle cx="508" cy="86" r="4" fill="#B45309" />

    <text
      x="270"
      y="54"
      textAnchor="middle"
      fill="#78350F"
      fontSize="33"
      fontWeight="800"
      letterSpacing="-0.5"
    >
      MISI TOKEY CILIK
    </text>
    <text
      x="270"
      y="82"
      textAnchor="middle"
      fill="#15803D"
      fontSize="17"
      fontWeight="700"
    >
      Cabaran Wang di Tamu Kampung · Matematik Tahun 6
    </text>
  </svg>
);

export const SabahTamuSceneSVG: React.FC = () => (
  <svg
    viewBox="0 0 640 360"
    className="w-full h-auto rounded-2xl border border-amber-200/80 bg-[#E8F4F8]"
    role="img"
    aria-label="Ilustrasi suasana pagi di Tamu Kampung berlatarbelakangkan Gunung Kinabalu"
  >
    <defs>
      <linearGradient id="sabahSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#BAE6FD" />
        <stop offset="65%" stopColor="#FEF3C7" />
        <stop offset="100%" stopColor="#FDE68A" />
      </linearGradient>
      <linearGradient id="kinabaluGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="60%" stopColor="#64748B" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
    </defs>

    {/* Morning Sky */}
    <rect width="640" height="360" fill="url(#sabahSky)" />

    {/* Warm Morning Sun */}
    <circle cx="520" cy="74" r="36" fill="#FBBF24" opacity="0.9" />
    <circle cx="520" cy="74" r="48" fill="#FDE68A" opacity="0.35" />

    {/* Soft Clouds */}
    <g fill="#FFFFFF" opacity="0.85">
      <ellipse cx="130" cy="64" rx="44" ry="16" />
      <ellipse cx="158" cy="58" rx="30" ry="14" />
      <ellipse cx="340" cy="50" rx="38" ry="13" />
    </g>

    {/* Mount Kinabalu Silhouette */}
    <path
      d="M 40 240 L 145 130 L 190 142 L 235 92 L 270 105 L 305 84 L 350 112 L 385 100 L 445 148 L 535 240 Z"
      fill="url(#kinabaluGrad)"
    />
    {/* Mist / Highlights on Mountain */}
    <path
      d="M 235 92 L 265 135 L 295 110 L 305 84 L 270 105 Z"
      fill="#94A3B8"
      opacity="0.45"
    />
    <ellipse cx="290" cy="195" rx="220" ry="18" fill="#FEF9C3" opacity="0.45" />

    {/* Distant Crocker Range Green Hills */}
    <path d="M 0 235 Q 160 185 330 225 T 640 215 L 640 270 L 0 270 Z" fill="#15803D" opacity="0.78" />
    <path d="M 0 248 Q 200 220 410 246 T 640 238 L 640 285 L 0 285 Z" fill="#166534" />

    {/* Kampung Tamu Ground */}
    <rect x="0" y="255" width="640" height="105" fill="#E7D7B9" />
    <path d="M 0 265 Q 320 250 640 268 L 640 285 Q 320 270 0 282 Z" fill="#D6C098" />

    {/* Banana & Coconut Trees Left */}
    <g transform="translate(36, 172)">
      <rect x="14" y="34" width="10" height="62" rx="4" fill="#78350F" />
      <path d="M 19 36 Q -12 16 -22 38 Q -2 40 19 36 Z" fill="#16A34A" />
      <path d="M 19 34 Q 48 12 60 34 Q 36 42 19 34 Z" fill="#22C55E" />
      <path d="M 19 34 Q 10 4 32 6 Q 28 24 19 34 Z" fill="#15803D" />
    </g>

    {/* Wooden Tamu Stall (Gerai Pisang Goreng & Sayur) */}
    <g transform="translate(150, 158)">
      {/* Canopy / Zinc & Cloth Awning */}
      <polygon points="0,36 220,36 204,4 16,4" fill="#B45309" />
      <polygon points="16,4 58,4 50,36 0,36" fill="#F59E0B" />
      <polygon points="94,4 136,4 134,36 90,36" fill="#F59E0B" />
      <polygon points="172,4 204,4 220,36 178,36" fill="#F59E0B" />
      {/* Wooden Sign */}
      <rect x="44" y="-16" width="132" height="22" rx="4" fill="#FEF3C7" stroke="#78350F" strokeWidth="2" />
      <text x="110" y="-1" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="800">
        GERAI TAMU KAMPUNG
      </text>
      {/* Stall Posts */}
      <rect x="14" y="36" width="8" height="84" fill="#78350F" />
      <rect x="198" y="36" width="8" height="84" fill="#78350F" />
      {/* Counter Table */}
      <rect x="8" y="78" width="204" height="42" rx="4" fill="#92400E" />
      <rect x="4" y="72" width="212" height="10" rx="3" fill="#B45309" />
      {/* Baskets of Bananas & Vegetables on Counter */}
      <ellipse cx="48" cy="68" rx="20" ry="9" fill="#D97706" />
      <path d="M 38 66 Q 48 54 58 66 Z" fill="#FACC15" />
      <ellipse cx="108" cy="68" rx="22" ry="9" fill="#B45309" />
      <circle cx="102" cy="62" r="7" fill="#22C55E" />
      <circle cx="114" cy="63" r="6" fill="#EF4444" />
      <ellipse cx="168" cy="68" rx="18" ry="9" fill="#D97706" />
      <rect x="156" y="56" width="24" height="12" rx="3" fill="#FDE047" />
      {/* Price tag */}
      <rect x="82" y="90" width="56" height="20" rx="4" fill="#FEF9C3" />
      <text x="110" y="104" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="800">
        RM 2.00
      </text>
    </g>

    {/* Friendly 4x4 Pickup Truck parked beside Tamu */}
    <g transform="translate(428, 206)">
      <rect x="0" y="24" width="136" height="36" rx="8" fill="#0F766E" />
      <path d="M 28 24 L 44 2 L 96 2 L 108 24 Z" fill="#14B8A6" />
      <polygon points="48,6 92,6 100,22 36,22" fill="#E0F2FE" />
      <rect x="104" y="12" width="30" height="12" rx="2" fill="#92400E" />
      {/* Wheels */}
      <circle cx="34" cy="60" r="14" fill="#1C1917" />
      <circle cx="34" cy="60" r="6" fill="#D6D3D1" />
      <circle cx="106" cy="60" r="14" fill="#1C1917" />
      <circle cx="106" cy="60" r="6" fill="#D6D3D1" />
    </g>

    {/* Tabung Syiling Emas (Coins) */}
    <g transform="translate(80, 290)">
      <circle cx="0" cy="0" r="18" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
      <text x="0" y="5" textAnchor="middle" fill="#78350F" fontSize="12" fontWeight="900">RM</text>
      <circle cx="32" cy="6" r="16" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" />
      <text x="32" y="11" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="900">RM</text>
    </g>
  </svg>
);
