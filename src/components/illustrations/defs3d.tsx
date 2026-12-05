import React from 'react';

export interface ArtProps {
  uid: string;
}

export const PixarDefs: React.FC<ArtProps> = ({ uid }) => (
  <defs>
    {/* Soft 3D Studio Drop Shadows */}
    <filter id={`${uid}-drop`} x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#0F172A" floodOpacity="0.18" />
    </filter>
    <filter id={`${uid}-dropSm`} x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#0F172A" floodOpacity="0.15" />
    </filter>
    <filter id={`${uid}-glow`} x="-35%" y="-35%" width="170%" height="170%">
      <feGaussianBlur stdDeviation="4" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    {/* Ground Ambient Occlusion */}
    <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#0F172A" stopOpacity="0.24" />
      <stop offset="55%" stopColor="#0F172A" stopOpacity="0.1" />
      <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
    </radialGradient>

    {/* Studio Backdrops */}
    <linearGradient id={`${uid}-bgSky`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#BAE6FD" />
      <stop offset="55%" stopColor="#E0F2FE" />
      <stop offset="100%" stopColor="#F0F9FF" />
    </linearGradient>
    <linearGradient id={`${uid}-bgWarm`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FDE68A" />
      <stop offset="50%" stopColor="#FEF3C7" />
      <stop offset="100%" stopColor="#FFFBEB" />
    </linearGradient>
    <linearGradient id={`${uid}-bgPeach`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FED7AA" />
      <stop offset="55%" stopColor="#FFEDD5" />
      <stop offset="100%" stopColor="#FFF7ED" />
    </linearGradient>
    <linearGradient id={`${uid}-bgRose`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FECDD3" />
      <stop offset="55%" stopColor="#FFE4E6" />
      <stop offset="100%" stopColor="#FFF1F2" />
    </linearGradient>
    <linearGradient id={`${uid}-bgMint`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#A7F3D0" />
      <stop offset="55%" stopColor="#D1FAE5" />
      <stop offset="100%" stopColor="#ECFDF5" />
    </linearGradient>
    <linearGradient id={`${uid}-bgLavender`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#DDD6FE" />
      <stop offset="55%" stopColor="#EDE9FE" />
      <stop offset="100%" stopColor="#F5F3FF" />
    </linearGradient>
    <linearGradient id={`${uid}-bgSlate`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#CBD5E1" />
      <stop offset="55%" stopColor="#E2E8F0" />
      <stop offset="100%" stopColor="#F8FAFC" />
    </linearGradient>
    <linearGradient id={`${uid}-bgNight`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#0F172A" />
      <stop offset="60%" stopColor="#1E1B4B" />
      <stop offset="100%" stopColor="#312E81" />
    </linearGradient>
    <linearGradient id={`${uid}-bgSunset`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FB923C" />
      <stop offset="55%" stopColor="#FDBA74" />
      <stop offset="100%" stopColor="#FFEDD5" />
    </linearGradient>

    {/* Pixar 3D Volumetric Material Gradients */}
    <radialGradient id={`${uid}-clayWhite`} cx="35%" cy="28%" r="72%" fx="30%" fy="25%">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="62%" stopColor="#F1F5F9" />
      <stop offset="100%" stopColor="#CBD5E1" />
    </radialGradient>
    <radialGradient id={`${uid}-clayCream`} cx="35%" cy="28%" r="72%" fx="30%" fy="25%">
      <stop offset="0%" stopColor="#FFFBEB" />
      <stop offset="58%" stopColor="#FEF3C7" />
      <stop offset="100%" stopColor="#EAB308" stopOpacity="0.45" />
    </radialGradient>
    <radialGradient id={`${uid}-clayRed`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#FCA5A5" />
      <stop offset="30%" stopColor="#EF4444" />
      <stop offset="78%" stopColor="#DC2626" />
      <stop offset="100%" stopColor="#991B1B" />
    </radialGradient>
    <radialGradient id={`${uid}-clayRose`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#FDA4AF" />
      <stop offset="32%" stopColor="#F43F5E" />
      <stop offset="80%" stopColor="#E11D48" />
      <stop offset="100%" stopColor="#9F1239" />
    </radialGradient>
    <radialGradient id={`${uid}-clayOrange`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#FED7AA" />
      <stop offset="30%" stopColor="#FB923C" />
      <stop offset="78%" stopColor="#EA580C" />
      <stop offset="100%" stopColor="#9A3412" />
    </radialGradient>
    <radialGradient id={`${uid}-clayAmber`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#FEF08A" />
      <stop offset="32%" stopColor="#FBBF24" />
      <stop offset="80%" stopColor="#D97706" />
      <stop offset="100%" stopColor="#92400E" />
    </radialGradient>
    <radialGradient id={`${uid}-clayGold`} cx="30%" cy="25%" r="75%" fx="28%" fy="22%">
      <stop offset="0%" stopColor="#FEF9C3" />
      <stop offset="28%" stopColor="#FACC15" />
      <stop offset="70%" stopColor="#EAB308" />
      <stop offset="100%" stopColor="#A16207" />
    </radialGradient>
    <radialGradient id={`${uid}-clayGreen`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#BBF7D0" />
      <stop offset="30%" stopColor="#4ADE80" />
      <stop offset="76%" stopColor="#16A34A" />
      <stop offset="100%" stopColor="#14532D" />
    </radialGradient>
    <radialGradient id={`${uid}-clayTeal`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#99F6E4" />
      <stop offset="32%" stopColor="#14B8A6" />
      <stop offset="78%" stopColor="#0F766E" />
      <stop offset="100%" stopColor="#134E4A" />
    </radialGradient>
    <radialGradient id={`${uid}-claySky`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#BAE6FD" />
      <stop offset="32%" stopColor="#38BDF8" />
      <stop offset="78%" stopColor="#0284C7" />
      <stop offset="100%" stopColor="#0C4A6E" />
    </radialGradient>
    <radialGradient id={`${uid}-clayBlue`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#BFDBFE" />
      <stop offset="30%" stopColor="#3B82F6" />
      <stop offset="78%" stopColor="#1D4ED8" />
      <stop offset="100%" stopColor="#1E3A8A" />
    </radialGradient>
    <radialGradient id={`${uid}-clayPurple`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#E9D5FF" />
      <stop offset="32%" stopColor="#A855F7" />
      <stop offset="78%" stopColor="#7E22CE" />
      <stop offset="100%" stopColor="#4C1D95" />
    </radialGradient>
    <radialGradient id={`${uid}-claySkin`} cx="34%" cy="28%" r="72%" fx="30%" fy="24%">
      <stop offset="0%" stopColor="#FFEDD5" />
      <stop offset="40%" stopColor="#FED7AA" />
      <stop offset="82%" stopColor="#FDBA74" />
      <stop offset="100%" stopColor="#EA580C" stopOpacity="0.65" />
    </radialGradient>
    <radialGradient id={`${uid}-clayBrown`} cx="32%" cy="28%" r="72%" fx="28%" fy="24%">
      <stop offset="0%" stopColor="#D6B28E" />
      <stop offset="35%" stopColor="#A16207" />
      <stop offset="78%" stopColor="#78350F" />
      <stop offset="100%" stopColor="#451A03" />
    </radialGradient>
    <radialGradient id={`${uid}-claySilver`} cx="30%" cy="25%" r="75%" fx="28%" fy="22%">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="35%" stopColor="#E2E8F0" />
      <stop offset="75%" stopColor="#94A3B8" />
      <stop offset="100%" stopColor="#475569" />
    </radialGradient>
    <radialGradient id={`${uid}-clayDark`} cx="32%" cy="25%" r="75%" fx="28%" fy="22%">
      <stop offset="0%" stopColor="#64748B" />
      <stop offset="38%" stopColor="#334155" />
      <stop offset="82%" stopColor="#1E293B" />
      <stop offset="100%" stopColor="#0F172A" />
    </radialGradient>
    <radialGradient id={`${uid}-blush`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FB7185" stopOpacity="0.65" />
      <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
    </radialGradient>
    <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
      <stop offset="45%" stopColor="#BAE6FD" stopOpacity="0.35" />
      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.55" />
    </linearGradient>
    <linearGradient id={`${uid}-wood`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#FBBF24" />
      <stop offset="50%" stopColor="#D97706" />
      <stop offset="100%" stopColor="#92400E" />
    </linearGradient>
  </defs>
);

export const StageBackdrop: React.FC<{
  uid: string;
  bg?: 'bgSky' | 'bgWarm' | 'bgPeach' | 'bgRose' | 'bgMint' | 'bgLavender' | 'bgSlate' | 'bgNight' | 'bgSunset';
  floorColor?: string;
}> = ({ uid, bg = 'bgSky', floorColor }) => (
  <g>
    <rect width="200" height="150" rx="18" fill={`url(#${uid}-${bg})`} />
    {/* Soft Studio Rim Light */}
    <ellipse cx="100" cy="48" rx="92" ry="52" fill="#FFFFFF" opacity={bg === 'bgNight' ? 0.08 : 0.35} />
    {floorColor && (
      <path
        d="M0 112 Q100 96 200 112 L200 150 L0 150 Z"
        fill={floorColor}
        opacity="0.48"
      />
    )}
    {/* Soft ambient bokeh sparkles */}
    <circle cx="28" cy="28" r="7" fill="#FFFFFF" opacity={bg === 'bgNight' ? 0.1 : 0.35} />
    <circle cx="172" cy="24" r="5" fill="#FFFFFF" opacity={bg === 'bgNight' ? 0.12 : 0.4} />
    <circle cx="164" cy="42" r="3" fill="#FFFFFF" opacity={bg === 'bgNight' ? 0.12 : 0.3} />
  </g>
);

export const PixarEye: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  irisColor?: string;
  dx?: number;
  dy?: number;
}> = ({ cx, cy, r = 7, irisColor = '#475569', dx = 0, dy = 0 }) => (
  <g>
    {/* Eyeball with soft shading */}
    <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" />
    <path
      d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
      fill="#CBD5E1"
      opacity="0.22"
    />
    {/* Iris */}
    <circle cx={cx + dx} cy={cy + dy} r={r * 0.62} fill={irisColor} />
    {/* Pupil */}
    <circle cx={cx + dx} cy={cy + dy} r={r * 0.38} fill="#0F172A" />
    {/* Big Top-Left Specular Catchlight */}
    <circle cx={cx + dx - r * 0.22} cy={cy + dy - r * 0.24} r={r * 0.24} fill="#FFFFFF" />
    {/* Tiny Secondary Catchlight */}
    <circle cx={cx + dx + r * 0.22} cy={cy + dy + r * 0.22} r={r * 0.11} fill="#FFFFFF" opacity="0.9" />
  </g>
);

export const Sparkle3D: React.FC<{
  cx: number;
  cy: number;
  size?: number;
  color?: string;
}> = ({ cx, cy, size = 7, color = '#FEF08A' }) => (
  <path
    d={`M ${cx} ${cy - size} Q ${cx} ${cy} ${cx + size} ${cy} Q ${cx} ${cy} ${cx} ${cy + size} Q ${cx} ${cy} ${cx - size} ${cy} Q ${cx} ${cy} ${cx} ${cy - size} Z`}
    fill={color}
  />
);
