import React from 'react';
import { PixarEye, Sparkle3D, StageBackdrop } from './defs3d';

export function renderFathahArt(key: string, uid: string): React.ReactNode | null {
  switch (key) {
    case 'AWAN':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          {/* Glowing 3D Sun peeking behind */}
          <g filter={`url(#${uid}-drop)`}>
            <circle cx="144" cy="44" r="24" fill={`url(#${uid}-clayGold)`} />
            <ellipse cx="136" cy="34" rx="8" ry="4" transform="rotate(-25 136 34)" fill="#FFFFFF" opacity="0.55" />
          </g>
          <ellipse cx="96" cy="126" rx="54" ry="9" fill={`url(#${uid}-ao)`} />
          {/* Fluffy 3D Clay Cloud */}
          <g filter={`url(#${uid}-drop)`}>
            <circle cx="66" cy="76" r="24" fill={`url(#${uid}-clayWhite)`} />
            <circle cx="100" cy="64" r="32" fill={`url(#${uid}-clayWhite)`} />
            <circle cx="132" cy="80" r="22" fill={`url(#${uid}-clayWhite)`} />
            <rect x="46" y="74" width="106" height="32" rx="16" fill={`url(#${uid}-clayWhite)`} />
            <ellipse cx="94" cy="48" rx="16" ry="6" fill="#FFFFFF" opacity="0.85" />
            {/* Cute Pixar Cloud Face */}
            <PixarEye cx={84} cy={78} r={6} irisColor="#0284C7" />
            <PixarEye cx={112} cy={78} r={6} irisColor="#0284C7" />
            <circle cx="74" cy="87" r="6" fill={`url(#${uid}-blush)`} />
            <circle cx="122" cy="87" r="6" fill={`url(#${uid}-blush)`} />
            <path d="M92 86 Q98 94 104 86" fill="none" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'BATA':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgPeach" floorColor="#FED7AA" />
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Bottom Left 3D Brick */}
            <path d="M36 92 L92 92 L92 120 L36 120 Z" fill={`url(#${uid}-clayRed)`} />
            <path d="M36 92 L48 82 L102 82 L92 92 Z" fill="#F87171" />
            <path d="M92 92 L102 82 L102 110 L92 120 Z" fill="#991B1B" />
            {/* Bottom Right 3D Brick */}
            <path d="M104 92 L160 92 L160 120 L104 120 Z" fill={`url(#${uid}-clayOrange)`} />
            <path d="M104 92 L116 82 L170 82 L160 92 Z" fill="#FDBA74" />
            <path d="M160 92 L170 82 L170 110 L160 120 Z" fill="#9A3412" />
            {/* Top Centered 3D Brick */}
            <path d="M68 56 L128 56 L128 84 L68 84 Z" fill={`url(#${uid}-clayRed)`} />
            <path d="M68 56 L82 44 L140 44 L128 56 Z" fill="#FCA5A5" />
            <path d="M128 56 L140 44 L140 72 L128 84 Z" fill="#B91C1C" />
            {/* 3D Clay Brick Studs & Glossy Highlights */}
            <ellipse cx="90" cy="50" rx="8" ry="3" fill="#EF4444" />
            <ellipse cx="116" cy="50" rx="8" ry="3" fill="#EF4444" />
            <line x1="72" y1="60" x2="122" y2="60" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
            <line x1="40" y1="96" x2="86" y2="96" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
          </g>
        </g>
      );

    case 'TALI':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          <ellipse cx="100" cy="124" rx="62" ry="11" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Coiled 3D Nautical Rope */}
            <ellipse cx="100" cy="94" rx="52" ry="22" fill="none" stroke={`url(#${uid}-clayBlue)`} strokeWidth="14" />
            <ellipse cx="100" cy="80" rx="46" ry="20" fill="none" stroke={`url(#${uid}-claySky)`} strokeWidth="13" />
            <ellipse cx="100" cy="66" rx="38" ry="16" fill="none" stroke={`url(#${uid}-clayBlue)`} strokeWidth="12" />
            {/* Specular rope sheen */}
            <path d="M58 62 Q100 46 142 62" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.6" />
            <path d="M52 78 Q100 60 148 78" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
            {/* Curly Rope Tail */}
            <path d="M144 98 Q168 106 162 122 Q156 130 172 126" fill="none" stroke={`url(#${uid}-claySky)`} strokeWidth="11" strokeLinecap="round" />
            <circle cx="173" cy="126" r="5.5" fill={`url(#${uid}-clayGold)`} />
          </g>
        </g>
      );

    case 'SATU':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgRose" floorColor="#FECDD3" />
          <ellipse cx="100" cy="128" rx="46" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* 3D Podium */}
            <ellipse cx="100" cy="120" rx="38" ry="10" fill={`url(#${uid}-clayGold)`} />
            {/* Glossy 3D Toy Numeral 1 */}
            <path
              d="M78 44 L102 26 C108 22 116 26 116 34 L116 112 C116 118 110 122 102 122 L92 122 C86 122 82 118 82 112 L82 58 L72 64 C66 67 60 64 60 58 L60 52 C60 48 64 44 78 44 Z"
              fill={`url(#${uid}-clayRed)`}
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="2"
            />
            <path d="M90 38 L108 32 L108 108" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
          </g>
          <Sparkle3D cx={50} cy={42} size={8} color="#FACC15" />
          <Sparkle3D cx={148} cy={54} size={6} color="#FACC15" />
        </g>
      );

    case 'JARI':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="128" rx="46" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Plump 3D Clay Hand Pointing Up */}
            <rect x="86" y="22" width="24" height="58" rx="12" fill={`url(#${uid}-claySkin)`} />
            <rect x="110" y="64" width="18" height="32" rx="9" fill={`url(#${uid}-claySkin)`} />
            <rect x="126" y="72" width="16" height="28" rx="8" fill={`url(#${uid}-claySkin)`} />
            <rect x="64" y="70" width="20" height="34" rx="10" transform="rotate(-24 74 87)" fill={`url(#${uid}-claySkin)`} />
            <rect x="68" y="66" width="70" height="58" rx="26" fill={`url(#${uid}-claySkin)`} />
            {/* Glossy 3D Fingernail */}
            <rect x="91" y="25" width="14" height="14" rx="6" fill={`url(#${uid}-clayWhite)`} />
            <ellipse cx="95" cy="29" rx="3" ry="2" fill="#FFFFFF" />
            {/* Soft knuckle creases */}
            <path d="M112 78 Q120 76 126 78" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" opacity="0.35" fill="none" />
          </g>
          <Sparkle3D cx={62} cy={36} size={7} color="#FB923C" />
          <Sparkle3D cx={136} cy={38} size={6} color="#FACC15" />
        </g>
      );

    case 'HATI':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgRose" floorColor="#FECDD3" />
          <ellipse cx="100" cy="126" rx="46" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Glossy Candy-Apple 3D Heart */}
            <path
              d="M100 118 C100 118 42 84 42 52 C42 32 58 22 74 22 C86 22 95 29 100 38 C105 29 114 22 126 22 C142 22 158 32 158 52 C158 84 100 118 100 118 Z"
              fill={`url(#${uid}-clayRose)`}
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2.5"
            />
            {/* Big Specular Candy Ribbon */}
            <path d="M58 46 C60 34 72 30 82 34" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" opacity="0.7" />
            <circle cx="56" cy="56" r="3.5" fill="#FFFFFF" opacity="0.65" />
            {/* Cute Pixar Smile on Heart */}
            <PixarEye cx={84} cy={62} r={5.5} irisColor="#9F1239" />
            <PixarEye cx={116} cy={62} r={5.5} irisColor="#9F1239" />
            <circle cx="72" cy="70" r="6" fill="#FDA4AF" opacity="0.55" />
            <circle cx="128" cy="70" r="6" fill="#FDA4AF" opacity="0.55" />
            <path d="M93 72 Q100 79 107 72" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <Sparkle3D cx={154} cy={30} size={7} color="#FB7185" />
        </g>
      );

    case 'KOTAK':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="126" rx="58" ry="11" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Inside dark opening */}
            <polygon points="56,56 100,40 144,56 100,72" fill="#78350F" />
            {/* Left & Right 3D Box Walls */}
            <polygon points="56,56 100,72 100,120 56,102" fill={`url(#${uid}-clayAmber)`} />
            <polygon points="100,72 144,56 144,102 100,120" fill={`url(#${uid}-clayBrown)`} />
            {/* Open 3D Flaps */}
            <polygon points="56,56 100,40 82,24 38,40" fill="#FDE68A" />
            <polygon points="100,40 144,56 162,40 118,24" fill="#FCD34D" />
            <polygon points="56,56 100,72 82,86 38,68" fill="#FBBF24" />
            <polygon points="100,72 144,56 162,68 118,86" fill="#D97706" />
            {/* Cute Ribbon Tape */}
            <polygon points="75,63 85,67 85,114 75,110" fill="#FFFFFF" opacity="0.5" />
          </g>
        </g>
      );

    case 'DADU':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSlate" floorColor="#CBD5E1" />
          <ellipse cx="100" cy="128" rx="54" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* True Isometric 3D Glossy Ivory Cube */}
            <path d="M52 44 L100 22 L148 44 L100 66 Z" fill="#FFFFFF" />
            <path d="M52 44 L100 66 L100 122 L52 98 Z" fill={`url(#${uid}-clayWhite)`} />
            <path d="M100 66 L148 44 L148 98 L100 122 Z" fill="#CBD5E1" />
            {/* Beveled Glossy Edge */}
            <path d="M56 46 L100 66 L144 46" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            {/* Top Pip (1 Red Glossy) */}
            <ellipse cx="100" cy="44" rx="9" ry="5" fill={`url(#${uid}-clayRed)`} />
            {/* Left Face Pips (3) */}
            <ellipse cx="66" cy="64" rx="5" ry="6" transform="rotate(-18 66 64)" fill={`url(#${uid}-clayDark)`} />
            <ellipse cx="76" cy="83" rx="5" ry="6" transform="rotate(-18 76 83)" fill={`url(#${uid}-clayDark)`} />
            <ellipse cx="86" cy="102" rx="5" ry="6" transform="rotate(-18 86 102)" fill={`url(#${uid}-clayDark)`} />
            {/* Right Face Pips (2) */}
            <ellipse cx="116" cy="74" rx="5.5" ry="6.5" transform="rotate(18 116 74)" fill={`url(#${uid}-clayRed)`} />
            <ellipse cx="132" cy="92" rx="5.5" ry="6.5" transform="rotate(18 132 92)" fill={`url(#${uid}-clayRed)`} />
          </g>
        </g>
      );

    case 'ZAMAN':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgLavender" floorColor="#DDD6FE" />
          <ellipse cx="100" cy="128" rx="46" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Gold Pillars */}
            <rect x="64" y="28" width="6" height="92" rx="3" fill={`url(#${uid}-clayGold)`} />
            <rect x="130" y="28" width="6" height="92" rx="3" fill={`url(#${uid}-clayGold)`} />
            {/* Translucent 3D Glass Hourglass Bulbs */}
            <path d="M72 30 H128 C128 54 106 68 102 74 C106 80 128 94 128 118 H72 C72 94 94 80 98 74 C94 68 72 54 72 30 Z" fill={`url(#${uid}-glass)`} stroke="#FFFFFF" strokeWidth="2" />
            {/* Golden Sand */}
            <path d="M80 46 H120 C116 58 104 66 100 68 C96 66 84 58 80 46 Z" fill={`url(#${uid}-clayAmber)`} />
            <line x1="100" y1="68" x2="100" y2="112" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M76 116 Q100 88 124 116 Z" fill={`url(#${uid}-clayAmber)`} />
            {/* Specular Glass Streak */}
            <path d="M80 34 C80 46 88 54 94 60" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
            {/* Top & Bottom Mahogany Caps */}
            <rect x="56" y="20" width="88" height="12" rx="6" fill={`url(#${uid}-clayBrown)`} />
            <rect x="56" y="116" width="88" height="12" rx="6" fill={`url(#${uid}-clayBrown)`} />
          </g>
        </g>
      );

    case 'ROTI':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="124" rx="60" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Loaf Back */}
            <path d="M44 68 C44 42 74 34 106 34 C138 34 162 44 162 68 L162 110 C162 116 156 120 148 120 L58 120 Z" fill={`url(#${uid}-clayBrown)`} />
            {/* Front Slice Crust */}
            <path d="M36 70 C36 46 60 38 92 38 C124 38 144 46 144 70 L144 110 C144 116 138 120 130 120 L50 120 C42 120 36 116 36 110 Z" fill={`url(#${uid}-clayAmber)`} />
            {/* Soft Fluffy Bread Crumb */}
            <path d="M46 72 C46 54 66 48 90 48 C114 48 134 54 134 72 L134 108 C134 112 130 114 124 114 L56 114 C50 114 46 112 46 108 Z" fill={`url(#${uid}-clayCream)`} />
            {/* Melting Pat of 3D Butter */}
            <rect x="76" y="64" width="28" height="20" rx="5" transform="rotate(-8 90 74)" fill={`url(#${uid}-clayGold)`} />
            <ellipse cx="86" cy="70" rx="6" ry="2.5" transform="rotate(-8 86 70)" fill="#FFFFFF" opacity="0.7" />
          </g>
        </g>
      );

    case 'SYARIKAT':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Left 3D Tower */}
            <rect x="44" y="54" width="44" height="68" rx="6" fill={`url(#${uid}-clayBlue)`} />
            <path d="M44 60 L88 60" stroke="#FFFFFF" strokeWidth="2" opacity="0.35" />
            {/* Center Tall Glossy Tower */}
            <rect x="78" y="28" width="52" height="94" rx="8" fill={`url(#${uid}-clayTeal)`} />
            <rect x="101" y="16" width="6" height="14" rx="3" fill={`url(#${uid}-claySilver)`} />
            {/* Right Tower */}
            <rect x="122" y="66" width="38" height="56" rx="6" fill={`url(#${uid}-claySky)`} />
            {/* Glowing 3D Glass Windows */}
            {[42, 58, 74, 90].map((y) => (
              <g key={y} fill="#FEF9C3" opacity="0.9">
                <rect x="88" y={y} width="12" height="10" rx="2.5" />
                <rect x="108" y={y} width="12" height="10" rx="2.5" />
              </g>
            ))}
            {[66, 82, 98].map((y) => (
              <g key={y} fill="#E0F2FE" opacity="0.85">
                <rect x="52" y={y} width="10" height="8" rx="2" />
                <rect x="66" y={y} width="8" height="8" rx="2" />
              </g>
            ))}
            <rect x="132" y="78" width="10" height="8" rx="2" fill="#FEF08A" />
            <rect x="132" y="94" width="10" height="8" rx="2" fill="#FEF08A" />
          </g>
        </g>
      );

    case 'SOLAT':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#A7F3D0" />
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Plush 3D Sejadah Prayer Mat */}
            <polygon points="36,118 54,96 164,96 150,118" fill={`url(#${uid}-clayTeal)`} />
            <polygon points="48,114 60,100 152,100 142,114" fill="none" stroke="#FDE047" strokeWidth="2" />
            {/* Cute 3D Kid Kneeling in Prayer */}
            <path d="M74 102 C74 74 96 64 112 68 C126 72 132 88 130 104 Z" fill={`url(#${uid}-clayBlue)`} />
            {/* Folded Arms */}
            <path d="M98 76 L118 86 L108 96" fill="none" stroke="#93C5FD" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            {/* Head + White Songkok/Kopiah */}
            <circle cx="116" cy="52" r="16" fill={`url(#${uid}-claySkin)`} />
            <path d="M100 48 C100 32 132 32 132 48 Z" fill={`url(#${uid}-clayWhite)`} />
            <circle cx="122" cy="54" r="2.2" fill="#0F172A" />
          </g>
          <Sparkle3D cx={56} cy={46} size={7} color="#14B8A6" />
        </g>
      );

    case 'DODOL':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgPeach" floorColor="#FDBA74" />
          <ellipse cx="100" cy="126" rx="58" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Glowing Wood Embers */}
            <ellipse cx="100" cy="116" rx="34" ry="8" fill={`url(#${uid}-clayOrange)`} />
            <circle cx="88" cy="114" r="6" fill="#FACC15" opacity="0.85" />
            <circle cx="110" cy="115" r="5" fill="#EF4444" opacity="0.85" />
            {/* 3D Cast-Iron Kawah Wok */}
            <path d="M40 68 H160 C158 102 132 116 100 116 C68 116 42 102 40 68 Z" fill={`url(#${uid}-clayDark)`} />
            <ellipse cx="100" cy="68" rx="60" ry="14" fill="#475569" />
            {/* Glossy Rich Caramel Dodol */}
            <ellipse cx="100" cy="68" rx="50" ry="10" fill={`url(#${uid}-clayBrown)`} />
            <path d="M72 68 Q100 62 128 68" fill="none" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            {/* 3D Wooden Pengacau Paddle */}
            <line x1="98" y1="68" x2="136" y2="24" stroke={`url(#${uid}-wood)`} strokeWidth="9" strokeLinecap="round" />
            <line x1="98" y1="68" x2="136" y2="24" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          </g>
        </g>
      );

    case 'TOMATO':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgRose" floorColor="#FECDD3" />
          <ellipse cx="100" cy="124" rx="48" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Plump 3D Glossy Tomato */}
            <ellipse cx="100" cy="82" rx="44" ry="38" fill={`url(#${uid}-clayRed)`} />
            {/* Specular Shine */}
            <ellipse cx="78" cy="64" rx="10" ry="16" transform="rotate(-24 78 64)" fill="#FFFFFF" opacity="0.5" />
            <circle cx="72" cy="86" r="4" fill="#FFFFFF" opacity="0.35" />
            {/* Cute Pixar Smile */}
            <PixarEye cx={86} cy={82} r={5.5} irisColor="#7F1D1D" />
            <PixarEye cx={114} cy={82} r={5.5} irisColor="#7F1D1D" />
            <path d="M94 94 Q100 100 106 94" fill="none" stroke="#7F1D1D" strokeWidth="2.5" strokeLinecap="round" />
            {/* 3D Green Leafy Calyx Crown */}
            <path d="M100 46 C86 30 66 36 66 46 C78 44 90 48 100 52 C110 48 122 44 134 46 C134 36 114 30 100 46 Z" fill={`url(#${uid}-clayGreen)`} />
            <path d="M98 46 Q100 28 108 26" fill="none" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'ZOHOR':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          {/* Radiant Noon 3D Sun */}
          <g filter={`url(#${uid}-glow)`}>
            <circle cx="100" cy="34" r="18" fill={`url(#${uid}-clayGold)`} />
          </g>
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          {/* 3D Storybook Mosque */}
          <g filter={`url(#${uid}-drop)`}>
            <path d="M64 82 C64 56 136 56 136 82 Z" fill={`url(#${uid}-clayTeal)`} />
            <rect x="98" y="48" width="4" height="12" rx="2" fill={`url(#${uid}-clayGold)`} />
            <rect x="48" y="82" width="104" height="40" rx="8" fill={`url(#${uid}-clayWhite)`} />
            <path d="M88 122 V98 C88 90 112 90 112 98 V122 Z" fill={`url(#${uid}-clayAmber)`} />
            <rect x="58" y="94" width="16" height="18" rx="8" fill={`url(#${uid}-claySky)`} />
            <rect x="126" y="94" width="16" height="18" rx="8" fill={`url(#${uid}-claySky)`} />
          </g>
        </g>
      );

    case "A'-SAR":
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSunset" floorColor="#FB923C" />
          {/* Warm Afternoon Sun */}
          <circle cx="146" cy="54" r="22" fill={`url(#${uid}-clayGold)`} filter={`url(#${uid}-glow)`} />
          <ellipse cx="92" cy="124" rx="54" ry="9" fill={`url(#${uid}-ao)`} />
          {/* Character Standing in Golden Afternoon */}
          <g filter={`url(#${uid}-drop)`}>
            <path d="M58 122 L70 80 C72 72 94 72 96 80 L106 122 Z" fill={`url(#${uid}-clayDark)`} />
            <circle cx="82" cy="58" r="16" fill={`url(#${uid}-claySkin)`} />
            <path d="M68 54 C68 40 96 40 96 54 Z" fill={`url(#${uid}-clayTeal)`} />
            <PixarEye cx={77} cy={59} r={3.5} irisColor="#451A03" />
            <PixarEye cx={89} cy={59} r={3.5} irisColor="#451A03" />
          </g>
        </g>
      );

    case 'GHA-IB':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgLavender" floorColor="#DDD6FE" />
          <ellipse cx="100" cy="124" rx="44" ry="9" fill={`url(#${uid}-ao)`} />
          {/* Whimsical 3D Translucent Misty Spirit */}
          <g filter={`url(#${uid}-glow)`} opacity="0.88">
            <path
              d="M64 106 C64 62 72 30 100 30 C128 30 136 62 136 106 Q124 116 112 106 Q100 118 88 106 Q76 116 64 106 Z"
              fill={`url(#${uid}-glass)`}
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            <PixarEye cx={88} cy={66} r={6} irisColor="#6366F1" />
            <PixarEye cx={112} cy={66} r={6} irisColor="#6366F1" />
            <ellipse cx="100" cy="82" rx="5" ry="4" fill="#A5B4FC" />
          </g>
          <Sparkle3D cx={46} cy={52} size={7} color="#FFFFFF" />
          <Sparkle3D cx={154} cy={46} size={6} color="#FFFFFF" />
        </g>
      );

    case 'FAIL':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Three 3D Glossy Ring-Binder Files */}
            <rect x="38" y="30" width="34" height="90" rx="6" fill={`url(#${uid}-clayBlue)`} />
            <rect x="44" y="42" width="22" height="16" rx="3" fill="#FFFFFF" opacity="0.85" />
            <circle cx="55" cy="98" r="6" fill={`url(#${uid}-claySilver)`} />

            <rect x="82" y="24" width="36" height="96" rx="6" fill={`url(#${uid}-clayRed)`} />
            <rect x="89" y="38" width="22" height="16" rx="3" fill="#FFFFFF" opacity="0.85" />
            <circle cx="100" cy="98" r="6" fill={`url(#${uid}-claySilver)`} />

            <rect x="128" y="32" width="34" height="88" rx="6" fill={`url(#${uid}-clayGreen)`} />
            <rect x="134" y="44" width="22" height="16" rx="3" fill="#FFFFFF" opacity="0.85" />
            <circle cx="145" cy="98" r="6" fill={`url(#${uid}-claySilver)`} />
          </g>
        </g>
      );

    case 'KATAK':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#6EE7B7" />
          {/* 3D Lily Pad */}
          <ellipse cx="100" cy="114" rx="66" ry="18" fill={`url(#${uid}-clayTeal)`} filter={`url(#${uid}-dropSm)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Adorable Chubby 3D Pixar Frog */}
            <ellipse cx="100" cy="86" rx="44" ry="30" fill={`url(#${uid}-clayGreen)`} />
            <ellipse cx="100" cy="96" rx="28" ry="16" fill="#DCFCE7" />
            {/* Big Pop-Up Frog Eyes */}
            <circle cx="76" cy="52" r="15" fill={`url(#${uid}-clayGreen)`} />
            <circle cx="124" cy="52" r="15" fill={`url(#${uid}-clayGreen)`} />
            <PixarEye cx={76} cy={52} r={10} irisColor="#D97706" />
            <PixarEye cx={124} cy={52} r={10} irisColor="#D97706" />
            {/* Rosy Cheeks & Happy Frog Grin */}
            <circle cx="64" cy="80" r="7" fill={`url(#${uid}-blush)`} />
            <circle cx="136" cy="80" r="7" fill={`url(#${uid}-blush)`} />
            <path d="M74 78 Q100 94 126 78" fill="none" stroke="#14532D" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'LABU':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgPeach" floorColor="#FDBA74" />
          <ellipse cx="100" cy="126" rx="56" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Curly Green 3D Vine Stem */}
            <path d="M96 44 Q100 22 114 24" fill="none" stroke={`url(#${uid}-clayGreen)`} strokeWidth="9" strokeLinecap="round" />
            <path d="M108 36 C122 24 136 32 128 44 C120 46 112 42 108 36 Z" fill={`url(#${uid}-clayGreen)`} />
            {/* Ribbed 3D Clay Pumpkin Lobes */}
            <ellipse cx="68" cy="84" rx="28" ry="36" fill={`url(#${uid}-clayOrange)`} />
            <ellipse cx="132" cy="84" rx="28" ry="36" fill={`url(#${uid}-clayOrange)`} />
            <ellipse cx="100" cy="84" rx="28" ry="40" fill={`url(#${uid}-clayAmber)`} />
            <ellipse cx="86" cy="64" rx="8" ry="14" transform="rotate(-12 86 64)" fill="#FFFFFF" opacity="0.38" />
          </g>
        </g>
      );

    case 'MATI':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgNight" floorColor="#1E293B" />
          {/* Gentle Silver Crescent Moon & Stars */}
          <path d="M148 26 A16 16 0 1 0 162 48 A13 13 0 1 1 148 26 Z" fill="#FEF08A" filter={`url(#${uid}-glow)`} />
          <Sparkle3D cx={46} cy={32} size={5} color="#FEF9C3" />
          <Sparkle3D cx={112} cy={28} size={4} color="#FFFFFF" />
          <ellipse cx="100" cy="124" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          {/* Serene 3D Wrapped Jenazah / Peaceful Sleeping Rest */}
          <g filter={`url(#${uid}-drop)`}>
            <rect x="34" y="96" width="132" height="22" rx="9" fill={`url(#${uid}-clayBrown)`} />
            <path d="M44 96 C48 76 74 72 90 80 C108 74 148 78 156 96 Z" fill={`url(#${uid}-clayWhite)`} />
            <path d="M72 80 Q76 88 74 96 M124 80 Q120 88 122 96" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        </g>
      );

    case 'NASI':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#A7F3D0" />
          <ellipse cx="100" cy="126" rx="54" ry="10" fill={`url(#${uid}-ao)`} />
          {/* Floating 3D Steam Wisps */}
          <path d="M76 42 Q70 30 78 20 M100 36 Q94 24 102 14 M124 42 Q118 30 126 20" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <g filter={`url(#${uid}-drop)`}>
            {/* Fluffy White 3D Rice Mound */}
            <path d="M52 78 C52 48 148 48 148 78 Z" fill={`url(#${uid}-clayWhite)`} />
            <circle cx="78" cy="60" r="8" fill="#FFFFFF" opacity="0.6" />
            <circle cx="104" cy="54" r="9" fill="#FFFFFF" opacity="0.7" />
            <circle cx="122" cy="64" r="7" fill="#FFFFFF" opacity="0.55" />
            {/* Glossy Teal 3D Bowl */}
            <path d="M44 76 H156 C152 108 130 122 100 122 C70 122 48 108 44 76 Z" fill={`url(#${uid}-clayTeal)`} />
            <ellipse cx="100" cy="76" rx="56" ry="8" fill="#5EEAD4" opacity="0.45" />
            <rect x="76" y="118" width="48" height="8" rx="4" fill="#134E4A" />
          </g>
        </g>
      );

    case 'WAYAR':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Three Glossy 3D Insulated Cables with Copper Strands */}
            {[
              { y: 44, grad: 'clayBlue' },
              { y: 74, grad: 'clayRed' },
              { y: 104, grad: 'clayGreen' },
            ].map((w) => (
              <g key={w.y}>
                <rect x="116" y={w.y - 5} width="46" height="10" rx="5" fill={`url(#${uid}-clayGold)`} />
                <rect x="30" y={w.y - 9} width="92" height="18" rx="9" fill={`url(#${uid}-${w.grad})`} />
                <line x1="38" y1={w.y - 4} x2="114" y2={w.y - 4} stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
              </g>
            ))}
          </g>
        </g>
      );

    case 'YASIN':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#A7F3D0" />
          <ellipse cx="100" cy="126" rx="54" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* 3D Velvet Hardcover Yasin Book */}
            <rect x="52" y="24" width="96" height="98" rx="10" fill={`url(#${uid}-clayRed)`} />
            {/* White Pages Edge */}
            <rect x="56" y="110" width="88" height="10" rx="4" fill={`url(#${uid}-clayWhite)`} />
            {/* Gold Border & Calligraphic يس */}
            <rect x="64" y="34" width="72" height="72" rx="6" fill="none" stroke={`url(#${uid}-clayGold)`} strokeWidth="3" />
            <text
              x="100"
              y="78"
              textAnchor="middle"
              fill="#FEF08A"
              fontSize="30"
              fontWeight="bold"
              className="font-arabic"
            >
              يس
            </text>
          </g>
          <Sparkle3D cx={42} cy={40} size={7} color="#FACC15" />
          <Sparkle3D cx={160} cy={44} size={6} color="#FACC15" />
        </g>
      );

    default:
      return null;
  }
}
