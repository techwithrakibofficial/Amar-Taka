export function BrandMark({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 108 108"
      role="img"
      aria-label="Amar Taka app mark"
    >
      <defs>
        <linearGradient id="am-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2B1B6B" />
          <stop offset="0.55" stopColor="#14306E" />
          <stop offset="1" stopColor="#046A6A" />
        </linearGradient>
        <linearGradient id="am-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="am-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#7CFFD9" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="am-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF1B0" />
          <stop offset="0.5" stopColor="#FFC93C" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="am-mint" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#12C99B" />
          <stop offset="1" stopColor="#9CFFE0" />
        </linearGradient>
        <radialGradient id="am-glow" cx="0.2" cy="0.15" r="0.9">
          <stop offset="0" stopColor="#8B5CF6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#8B5CF6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="108" height="108" rx="27" fill="url(#am-bg)" />
      <rect width="108" height="108" rx="27" fill="url(#am-glow)" />
      <circle cx="74" cy="33" r="11.5" fill="url(#am-gold)" />
      <rect
        x="25"
        y="31"
        width="58"
        height="49"
        rx="12"
        fill="#08104A"
        opacity="0.22"
        transform="translate(0 2.7)"
      />
      <rect
        x="25"
        y="31"
        width="58"
        height="49"
        rx="12"
        fill="url(#am-glass)"
        stroke="url(#am-edge)"
        strokeWidth="1.1"
      />
      <g
        fill="#fff"
        stroke="#fff"
        strokeWidth="4.8"
        strokeLinejoin="round"
        transform="translate(34.7 75.6) scale(0.064 -0.064)"
      >
        <path d="M56 548Q104 528 118.0 503.5Q132 479 132 422V352H197V301H132V211Q132 164 146.0 145.0Q160 126 190 124Q237 124 272.0 165.0Q307 206 307 248Q307 294 262 314L306 348Q358 309 358 249Q358 188 310.5 130.5Q263 73 195 73Q138 73 109.5 110Q81 147 81 235V301H-5V352H81V427Q81 505 32 510Z" />
      </g>
      <g fill="url(#am-mint)">
        <rect x="62" y="62" width="4" height="8.6" rx="2" />
        <rect x="67.7" y="56.5" width="4" height="14.1" rx="2" />
        <rect x="73.4" y="50.4" width="4" height="20.2" rx="2" />
      </g>
    </svg>
  )
}
