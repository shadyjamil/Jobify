export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 140"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Luxury gradient background */}
        <linearGradient id="primaryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="50%" stopColor="currentColor" stopOpacity="0.95" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.85" />
        </linearGradient>
        
        {/* Shimmer effect gradient */}
        <linearGradient id="shimmerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="white" stopOpacity="0" />
          <stop offset="50%" stopColor="white" stopOpacity="0.4" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        
        {/* Radial glow */}
        <radialGradient id="glowGradient" cx="50%" cy="50%">
          <stop offset="0%" stopColor="white" stopOpacity="0.3" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        
        {/* Filter for depth */}
        <filter id="dropShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3"/>
          <feOffset dx="0" dy="2" result="offsetblur"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.3"/>
          </feComponentTransfer>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* Outer decorative ring */}
      <circle cx="70" cy="70" r="60" fill="url(#primaryGradient)" opacity="0.1" />
      
      {/* Main circle with gradient */}
      <circle cx="70" cy="70" r="52" fill="url(#primaryGradient)" filter="url(#dropShadow)" />
      
      {/* Inner glow circle */}
      <circle cx="70" cy="70" r="46" fill="url(#glowGradient)" />
      
      {/* Geometric accent rings */}
      <circle cx="70" cy="70" r="48" stroke="white" strokeWidth="0.5" opacity="0.3" fill="none" />
      <circle cx="70" cy="70" r="44" stroke="white" strokeWidth="0.5" opacity="0.2" fill="none" />
      
      {/* Main "J" letter - elegant and bold */}
      <path
        d="M 55 38 L 55 72 Q 55 88, 72 88 L 80 88"
        stroke="white"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.95"
      />
      
      {/* Decorative top serif on J */}
      <path
        d="M 50 38 L 60 38"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
      />
      
      {/* Upward arrow integrated - career growth */}
      <path
        d="M 88 42 L 88 75"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M 88 42 L 82 49"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 88 42 L 94 49"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
      
      {/* AI Neural network nodes - sophisticated pattern */}
      <g opacity="0.85">
        <circle cx="38" cy="52" r="3.5" fill="white" />
        <circle cx="48" cy="48" r="2.5" fill="white" />
        <circle cx="42" cy="62" r="3" fill="white" />
        <circle cx="52" cy="58" r="2" fill="white" />
        
        {/* Connection lines - neural network style */}
        <path
          d="M 38 52 L 48 48 M 48 48 L 52 58 M 38 52 L 42 62 M 42 62 L 52 58"
          stroke="white"
          strokeWidth="1.2"
          opacity="0.5"
        />
      </g>
      
      {/* Sparkle effects - luxury touch */}
      <g opacity="0.9">
        {/* Large sparkle */}
        <path
          d="M 105 58 L 107 60 L 105 62 L 103 60 Z"
          fill="white"
        />
        <path
          d="M 105 56 L 105 64 M 101 60 L 109 60"
          stroke="white"
          strokeWidth="1"
          strokeLinecap="round"
        />
        
        {/* Small sparkles */}
        <circle cx="100" cy="45" r="1.5" fill="white" opacity="0.8" />
        <circle cx="110" cy="70" r="1.2" fill="white" opacity="0.7" />
        <circle cx="95" cy="80" r="1" fill="white" opacity="0.6" />
      </g>
      
      {/* Success checkmark with premium style */}
      <path
        d="M 98 90 L 102 94 L 112 82"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
        filter="url(#dropShadow)"
      />
      
      {/* Subtle shimmer overlay */}
      <ellipse
        cx="70"
        cy="70"
        rx="25"
        ry="50"
        fill="url(#shimmerGradient)"
        opacity="0.15"
        transform="rotate(-25 70 70)"
      />
    </svg>
  );
}
