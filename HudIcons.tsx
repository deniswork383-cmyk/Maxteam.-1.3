import React from 'react';
import tigerCrestUrl from '../assets/images/maxteam_tiger_crest.webp';

/** Compact aggressive MAXTEAM tiger crest badge for headers & modals */
export function MaxteamLogoBadge({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <img
      src={tigerCrestUrl}
      alt="MAXTEAM"
      className={`${className} object-contain select-none pointer-events-none drop-shadow-[0_3px_0_rgba(12,16,13,0.9)]`}
      draggable={false}
    />
  );
}

/** Professional aggressive MAXTEAM combat-sports roaring tiger emblem & wordmark */
export function MaxteamTitleEmblem() {
  return (
    <div
      className="relative w-full max-w-[380px] flex flex-col items-center select-none"
      role="img"
      aria-label="MAXTEAM"
    >
      {/* Roaring tiger shield crest centered cleanly above combat wordmark */}
      <div className="relative z-10 -mb-2 sm:-mb-2.5 flex items-center justify-center">
        <img
          src={tigerCrestUrl}
          alt="MAXTEAM tiger crest"
          className="w-28 h-28 sm:w-32 sm:h-32 object-contain drop-shadow-[0_6px_0_rgba(10,12,10,0.92)]"
          draggable={false}
        />
      </div>

      {/* Sharp angular combat-team banner plate */}
      <svg
        viewBox="0 0 440 96"
        className="w-full h-auto drop-shadow-[0_6px_0_rgba(10,12,10,0.9)]"
        aria-hidden="true"
      >
        {/* Outer dark charcoal bevel polygon */}
        <polygon points="18,16 422,16 436,48 416,86 24,86 4,48" fill="#121614" />
        {/* Sharp fiery orange trim frame */}
        <polygon points="24,22 416,22 428,48 410,80 30,80 12,48" fill="#e65c00" />
        {/* Inner deep obsidian combat plate */}
        <polygon points="30,27 410,27 420,48 404,75 36,75 20,48" fill="#1b1f1c" />
        {/* Crisp diagonal speed slash accents */}
        <polygon points="38,27 56,27 42,75 26,75" fill="#2d332e" />
        <polygon points="384,27 402,27 414,75 398,75" fill="#2d332e" />
        {/* Bold gold highlight bar */}
        <rect x="64" y="25" width="312" height="4" fill="#ffb82e" />
        {/* Aggressive combat typography */}
        <text
          x="220"
          y="64"
          textAnchor="middle"
          fill="#ffecbd"
          stroke="#0f1210"
          strokeWidth="10"
          paintOrder="stroke fill"
          fontFamily="Chakra Petch, sans-serif"
          fontWeight="700"
          fontSize="52"
          letterSpacing="5"
        >
          MAX
          <tspan fill="#ff8c1a">TEAM</tspan>
        </text>
      </svg>
    </div>
  );
}

export function VoxelCoinIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" fill="#1a1812" />
      <rect x="2" y="6" width="20" height="12" fill="#1a1812" />
      <rect x="4" y="4" width="16" height="16" fill="#1a1812" />
      <rect x="7" y="4" width="10" height="16" fill="#ffcf33" />
      <rect x="4" y="7" width="16" height="10" fill="#ffcf33" />
      <rect x="6" y="5" width="12" height="14" fill="#ffcf33" />
      <rect x="7" y="5" width="10" height="3" fill="#fff099" />
      <rect x="10" y="8" width="4" height="8" fill="#d99400" />
      <rect x="10" y="8" width="2" height="8" fill="#fff5b8" />
    </svg>
  );
}

export function VoxelHeartIcon({
  full,
  breaking,
  className = 'w-8 h-8',
}: {
  full: boolean;
  breaking?: boolean;
  className?: string;
}) {
  const fill = full ? '#e6293d' : '#2a332d';
  const shine = full ? '#ff7d8d' : '#3a453d';
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ${breaking ? 'animate-heart-break' : ''}`}
      aria-hidden="true"
    >
      {/* Crisp dark voxel outer silhouette */}
      <path
        d="M4 5h6v2h4V5h6v2h2v7h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2V7h2V5z"
        fill="#141916"
      />
      {/* Main heart fill */}
      <path
        d="M5 7h4v2h6V7h4v6h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5V7z"
        fill={fill}
      />
      {/* Top specular highlight pixels */}
      <rect x="6" y="8" width="2" height="2" fill={shine} />
      <rect x="15" y="8" width="2" height="1" fill={shine} />
    </svg>
  );
}

export function VoxelGloveIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="4" y="4" width="14" height="12" rx="2" fill="#141916" />
      <rect x="6" y="6" width="10" height="8" fill="#e6293d" />
      <rect x="16" y="9" width="4" height="6" fill="#141916" />
      <rect x="16" y="10" width="3" height="4" fill="#e6293d" />
      <rect x="6" y="15" width="10" height="5" fill="#141916" />
      <rect x="7" y="16" width="8" height="3" fill="#f5f7fa" />
    </svg>
  );
}

/** Original fantasy orange/golden arcane shield icon for Chumak's Magic Shield */
export function VoxelShieldIcon({
  className = 'w-8 h-8',
  dimmed = false,
}: {
  className?: string;
  dimmed?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ${dimmed ? 'opacity-50 grayscale-[45%]' : ''}`}
      aria-hidden="true"
    >
      {/* Outer arcane halo ring */}
      <circle cx="12" cy="12" r="10.5" fill="#1a1208" stroke="#ff9d2e" strokeWidth="1.5" />
      {/* Rotating geometric rune diamond */}
      <polygon
        points="12,3 21,12 12,21 3,12"
        fill="none"
        stroke="#ffd65a"
        strokeWidth="1.2"
        opacity="0.9"
      />
      {/* Core glowing orange shield */}
      <circle cx="12" cy="12" r="6.8" fill="#ff7300" />
      <circle cx="12" cy="12" r="5" fill="#ff9f2e" />
      {/* Inner golden rune square + star highlight */}
      <rect x="9.2" y="9.2" width="5.6" height="5.6" fill="none" stroke="#fff3b0" strokeWidth="1.2" />
      <rect x="10.8" y="10.8" width="2.4" height="2.4" fill="#fff8d6" />
      {/* Corner spark pips */}
      <rect x="11.2" y="2" width="1.6" height="2" fill="#ffe680" />
      <rect x="11.2" y="20" width="1.6" height="2" fill="#ffe680" />
      <rect x="2" y="11.2" width="2" height="1.6" fill="#ffe680" />
      <rect x="20" y="11.2" width="2" height="1.6" fill="#ffe680" />
    </svg>
  );
}

/** Athletic sprint emblem for Oleksii Pokryshka's Standard Runner profile */
export function VoxelRunnerIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#141e12" stroke="#8ed84a" strokeWidth="1.5" />
      {/* Stylized voxel lightning/pace bolt */}
      <polygon
        points="13.5,4 7,13 12,13 10.5,20 17,11 12,11"
        fill="#8ed84a"
        stroke="#10180f"
        strokeWidth="1"
        strokeLinejoin="miter"
      />
      <rect x="11" y="6" width="2" height="4" fill="#dfff99" />
    </svg>
  );
}

/** Angry red flame/spark icon for Coach Artur Rage Mode */
export function VoxelRageIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2L15 8L21 9L16 14L17 21L12 17.5L7 21L8 14L3 9L9 8L12 2Z"
        fill="#ff304d"
        stroke="#1a090d"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="12.5" r="2.8" fill="#ffe066" />
    </svg>
  );
}

/** Playful voxel chocolate bar icon for Stah's Chocolate Throw ability */
export function VoxelChocolateIcon({
  className = 'w-8 h-8',
  dimmed = false,
}: {
  className?: string;
  dimmed?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ${dimmed ? 'opacity-50 grayscale-[55%]' : ''}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10.5" fill="#21122a" stroke="#f5c729" strokeWidth="1.5" />
      <g transform="rotate(-18 12 12)">
        {/* Chocolate bar squares */}
        <rect x="7" y="4.5" width="10" height="7" rx="1" fill="#542815" stroke="#241008" strokeWidth="1" />
        <rect x="8.5" y="6" width="2.8" height="2" fill="#7a3e24" />
        <rect x="12.7" y="6" width="2.8" height="2" fill="#7a3e24" />
        <rect x="8.5" y="8.6" width="2.8" height="2" fill="#7a3e24" />
        <rect x="12.7" y="8.6" width="2.8" height="2" fill="#7a3e24" />
        {/* Silver foil peel */}
        <rect x="6.5" y="10.8" width="11" height="2" fill="#dfe5ec" />
        {/* Purple/gold wrapper */}
        <rect x="6.5" y="12.4" width="11" height="7" rx="1" fill="#632694" stroke="#241008" strokeWidth="1" />
        <rect x="7.5" y="14.5" width="9" height="2.4" fill="#f5c729" />
      </g>
    </svg>
  );
}

/** Retro voxel hamburger & fries icon for Lesha Pokryshka — Alter Ego */
export function VoxelBurgerIcon({
  className = 'w-8 h-8',
  dimmed = false,
}: {
  className?: string;
  dimmed?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ${dimmed ? 'opacity-50 grayscale-[55%]' : ''}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10.5" fill="#21180d" stroke="#ffd633" strokeWidth="1.5" />
      {/* Top golden bun */}
      <rect x="6" y="6.5" width="12" height="3.2" rx="1.4" fill="#e09a3e" stroke="#241406" strokeWidth="0.9" />
      <rect x="8" y="7.2" width="1.2" height="0.9" fill="#fff0c4" />
      <rect x="11.5" y="7" width="1.2" height="0.9" fill="#fff0c4" />
      <rect x="14.8" y="7.4" width="1.2" height="0.9" fill="#fff0c4" />
      {/* Crispy lettuce */}
      <rect x="5.2" y="10" width="13.6" height="1.8" rx="0.5" fill="#52b832" />
      {/* Melted cheddar */}
      <rect x="5.6" y="11.8" width="12.8" height="1.6" fill="#ffd633" />
      {/* Juicy patty */}
      <rect x="5.5" y="13.4" width="13" height="2.4" rx="0.6" fill="#612d16" />
      {/* Bottom bun */}
      <rect x="6" y="15.8" width="12" height="2.4" rx="0.9" fill="#d9923b" stroke="#241406" strokeWidth="0.9" />
    </svg>
  );
}


