import React from 'react';

// Crisp offline inline SVG vector plates for exercise cards (zero broken images / zero external URLs).
export default function ExerciseArtwork({ category = 'Push', asset = '', className = '' }) {
  const palette = {
    Push: { bg1: '#0f2726', bg2: '#0b1520', stroke: '#34d399', accent: '#22d3ee' },
    Legs: { bg1: '#102430', bg2: '#0b1420', stroke: '#38bdf8', accent: '#34d399' },
    Pull: { bg1: '#132a27', bg2: '#0b1420', stroke: '#5eead4', accent: '#34d399' },
    Core: { bg1: '#182829', bg2: '#0b131e', stroke: '#6ee7b7', accent: '#22d3ee' },
    'Full Body': { bg1: '#112926', bg2: '#0b1420', stroke: '#34d399', accent: '#67e8f9' },
    Conditioning: { bg1: '#142731', bg2: '#09131d', stroke: '#22d3ee', accent: '#34d399' },
  };
  const p = palette[category] || palette.Push;

  const isProne = ['push-up', 'incline-push-up', 'close-grip-push-up', 'plank', 'mountain-climber', 'bear-crawl', 'superman', 'reverse-snow-angel', 'ytw-raise', 'hollow-hold'].includes(asset);
  const isSquat = ['squat', 'reverse-lunge'].includes(asset);
  const isSprint = ['sprint', 'walk', 'warm-up', 'cooldown', 'mobility'].includes(asset);
  const isRow = ['backpack-row', 'biceps-curl'].includes(asset);

  return (
    <svg
      viewBox="0 0 160 110"
      className={className}
      role="img"
      aria-label={`${category} exercise movement diagram`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`art-${category.replace(/\s/g, '')}-${asset}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.bg1} />
          <stop offset="100%" stopColor={p.bg2} />
        </linearGradient>
      </defs>
      <rect width="160" height="110" fill={`url(#art-${category.replace(/\s/g, '')}-${asset})`} />
      {/* Subtle architectural floor grid */}
      <line x1="0" y1="88" x2="160" y2="88" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
      <line x1="16" y1="95" x2="144" y2="95" stroke={p.stroke} strokeOpacity="0.18" strokeWidth="1" strokeDasharray="4 5" />

      {isProne && (
        <g stroke={p.stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="116" cy="48" r="8" fill={p.stroke} fillOpacity="0.22" strokeWidth="3" />
          <path d="M108 53 L64 66 L32 82" />
          <path d="M102 56 L108 82" stroke={p.accent} />
          <path d="M32 82 L26 86" />
          <circle cx="88" cy="59" r="3" fill={p.accent} stroke="none" />
        </g>
      )}
      {isSquat && (
        <g stroke={p.stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="82" cy="24" r="8" fill={p.stroke} fillOpacity="0.22" strokeWidth="3" />
          <path d="M80 33 L70 55 L92 67 L78 85" />
          <path d="M77 38 L104 42" stroke={p.accent} />
        </g>
      )}
      {isSprint && (
        <g stroke={p.stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="96" cy="24" r="8" fill={p.stroke} fillOpacity="0.22" strokeWidth="3" />
          <path d="M90 33 L75 56" />
          <path d="M75 56 L102 66 L98 85" stroke={p.accent} />
          <path d="M75 56 L50 72 L38 82" />
          <path d="M84 40 L108 42" stroke={p.accent} />
          <path d="M84 40 L60 44" />
        </g>
      )}
      {isRow && (
        <g stroke={p.stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="98" cy="30" r="8" fill={p.stroke} fillOpacity="0.22" strokeWidth="3" />
          <path d="M92 37 L64 56 L58 84" />
          <path d="M64 56 L82 84" />
          <path d="M85 43 L92 66" stroke={p.accent} />
          <rect x="85" y="67" width="16" height="14" rx="3" fill={p.accent} fillOpacity="0.25" stroke={p.accent} strokeWidth="2.5" />
        </g>
      )}
      {!isProne && !isSquat && !isSprint && !isRow && (
        <g stroke={p.stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="80" cy="24" r="8" fill={p.stroke} fillOpacity="0.22" strokeWidth="3" />
          <path d="M80 34 L80 62" />
          <path d="M80 62 L66 85" />
          <path d="M80 62 L94 85" />
          <path d="M60 44 L100 44" stroke={p.accent} />
        </g>
      )}
    </svg>
  );
}
