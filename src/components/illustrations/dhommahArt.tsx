import React from 'react';
import { PixarEye, Sparkle3D, StageBackdrop } from './defs3d';

export function renderDhommahArt(key: string, uid: string): React.ReactNode | null {
  switch (key) {
    case 'ULAR':
    case "U'-LAR": {
      const isDark = key === "U'-LAR";
      const snakeGrad = isDark ? `url(#${uid}-clayDark)` : `url(#${uid}-clayGreen)`;
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#A7F3D0" />
          <ellipse cx="100" cy="124" rx="60" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Coiled Glossy 3D Pixar Snake Body */}
            <path
              d="M42 106 C58 106 66 84 84 84 C102 84 106 106 124 106 C144 106 150 84 146 66 C142 50 124 44 112 52"
              fill="none"
              stroke={snakeGrad}
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M42 101 C58 101 66 79 84 79 C102 79 106 101 124 101"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.3"
            />
            {/* Cute Rounded 3D Snake Head */}
            <ellipse cx="108" cy="54" rx="18" ry="15" fill={snakeGrad} />
            <PixarEye cx={101} cy={50} r={5.5} irisColor={isDark ? '#F59E0B' : '#15803D'} />
            <PixarEye cx={116} cy={50} r={5.5} irisColor={isDark ? '#F59E0B' : '#15803D'} />
            {/* Tiny Forked Tongue */}
            <path d="M90 58 L78 62 M82 61 L76 68" stroke="#F43F5E" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        </g>
      );
    }

    case 'BUKU':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          <ellipse cx="100" cy="126" rx="60" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Stacked 3D Thick Hardcover Books */}
            <rect x="44" y="88" width="112" height="24" rx="7" fill={`url(#${uid}-clayGreen)`} />
            <rect x="52" y="94" width="96" height="10" rx="3" fill={`url(#${uid}-clayWhite)`} />

            <rect x="38" y="60" width="112" height="24" rx="7" fill={`url(#${uid}-clayBlue)`} />
            <rect x="46" y="66" width="96" height="10" rx="3" fill={`url(#${uid}-clayWhite)`} />

            <rect x="48" y="32" width="112" height="24" rx="7" fill={`url(#${uid}-clayRed)`} />
            <rect x="56" y="38" width="96" height="10" rx="3" fill={`url(#${uid}-clayWhite)`} />
            {/* Cute Bookmark Ribbon */}
            <path d="M132 52 V72 L138 66 L144 72 V52 Z" fill={`url(#${uid}-clayGold)`} />
          </g>
        </g>
      );

    case 'TULANG':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSlate" floorColor="#CBD5E1" />
          <ellipse cx="100" cy="122" rx="58" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`} transform="rotate(-14 100 74)">
            {/* Plump 3D Ceramic Bone */}
            <circle cx="52" cy="60" r="14" fill={`url(#${uid}-clayWhite)`} />
            <circle cx="52" cy="88" r="14" fill={`url(#${uid}-clayWhite)`} />
            <circle cx="148" cy="60" r="14" fill={`url(#${uid}-clayWhite)`} />
            <circle cx="148" cy="88" r="14" fill={`url(#${uid}-clayWhite)`} />
            <rect x="52" y="62" width="96" height="24" rx="8" fill={`url(#${uid}-clayWhite)`} />
            <line x1="58" y1="68" x2="140" y2="68" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          </g>
        </g>
      );

    case 'SUSU':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          <ellipse cx="100" cy="128" rx="44" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* 3D Milk Bottle with Golden Cap */}
            <path d="M78 44 H122 L134 62 V114 C134 120 128 124 122 124 H78 C72 124 66 120 66 114 V62 Z" fill={`url(#${uid}-clayWhite)`} />
            <rect x="66" y="76" width="68" height="30" fill={`url(#${uid}-claySky)`} opacity="0.88" />
            <text x="100" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
              SUSU
            </text>
            <rect x="76" y="28" width="48" height="16" rx="6" fill={`url(#${uid}-clayGold)`} />
            <line x1="74" y1="62" x2="74" y2="112" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          </g>
        </g>
      );

    case 'JULING':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgPeach" floorColor="#FED7AA" />
          <ellipse cx="100" cy="124" rx="56" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Playful 3D Cartoon Cross-Eyed Character Eyes */}
            <circle cx="72" cy="70" r="28" fill={`url(#${uid}-clayWhite)`} />
            <circle cx="128" cy="70" r="28" fill={`url(#${uid}-clayWhite)`} />
            {/* Pupils turned humorously inward */}
            <PixarEye cx={72} cy={70} r={24} dx={9} dy={1} irisColor="#0284C7" />
            <PixarEye cx={128} cy={70} r={24} dx={-9} dy={1} irisColor="#0284C7" />
            <circle cx="52" cy="96" r="7" fill={`url(#${uid}-blush)`} />
            <circle cx="148" cy="96" r="7" fill={`url(#${uid}-blush)`} />
            <path d="M88 104 Q100 112 112 104" fill="none" stroke="#9A3412" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'HUJAN':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSlate" floorColor="#94A3B8" />
          <g filter={`url(#${uid}-drop)`}>
            {/* Puffy 3D Slate-Blue Rain Cloud */}
            <circle cx="68" cy="58" r="22" fill={`url(#${uid}-claySilver)`} />
            <circle cx="102" cy="46" r="28" fill={`url(#${uid}-claySilver)`} />
            <circle cx="134" cy="60" r="20" fill={`url(#${uid}-claySilver)`} />
            <rect x="48" y="54" width="106" height="28" rx="14" fill={`url(#${uid}-claySilver)`} />
            {/* Glossy 3D Teardrop Raindrops */}
            {[
              { x: 66, y: 98 },
              { x: 100, y: 104 },
              { x: 132, y: 98 },
              { x: 82, y: 122 },
              { x: 116, y: 122 },
            ].map((d, i) => (
              <path
                key={i}
                d={`M ${d.x} ${d.y - 10} C ${d.x + 7} ${d.y} ${d.x + 7} ${d.y + 8} ${d.x} ${d.y + 8} C ${d.x - 7} ${d.y + 8} ${d.x - 7} ${d.y} ${d.x} ${d.y - 10} Z`}
                fill={`url(#${uid}-claySky)`}
              />
            ))}
          </g>
        </g>
      );

    case 'KUKU':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgRose" floorColor="#FECDD3" />
          <ellipse cx="100" cy="128" rx="60" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* 4 Neat 3D Fingers with Pearlescent Glossy Nails */}
            {[52, 84, 116, 148].map((x, idx) => {
              const y = 44 + (idx === 0 || idx === 3 ? 10 : 0);
              return (
                <g key={x}>
                  <rect x={x - 13} y={y} width="26" height="78" rx="13" fill={`url(#${uid}-claySkin)`} />
                  <rect x={x - 9} y={y + 5} width="18" height="22" rx="8" fill={`url(#${uid}-clayWhite)`} />
                  <ellipse cx={x - 3} cy={y + 12} rx="3" ry="5" fill="#FFFFFF" opacity="0.85" />
                </g>
              );
            })}
          </g>
          <Sparkle3D cx={116} cy={30} size={7} color="#FB7185" />
        </g>
      );

    case 'DUA':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgRose" floorColor="#FECDD3" />
          <ellipse cx="100" cy="128" rx="46" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            <ellipse cx="100" cy="120" rx="38" ry="10" fill={`url(#${uid}-clayGold)`} />
            {/* Chubby Glossy 3D Numeral 2 */}
            <path
              d="M68 54 C68 34 84 24 102 24 C122 24 134 36 134 52 C134 68 120 78 96 98 L130 98 C136 98 140 102 140 108 C140 114 136 118 130 118 L70 118 C64 118 60 114 60 108 C60 102 64 96 72 88 C98 66 110 60 110 52 C110 46 106 42 100 42 C94 42 90 46 88 54 C86 60 80 62 74 60 C70 59 68 56 68 54 Z"
              fill={`url(#${uid}-clayRed)`}
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="2"
            />
          </g>
          <Sparkle3D cx={48} cy={40} size={7} color="#FACC15" />
          <Sparkle3D cx={152} cy={46} size={6} color="#FACC15" />
        </g>
      );

    case 'ZOO':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#86EFAC" />
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Wooden Posts & Leafy Arch */}
            <rect x="36" y="42" width="16" height="80" rx="6" fill={`url(#${uid}-clayBrown)`} />
            <rect x="148" y="42" width="16" height="80" rx="6" fill={`url(#${uid}-clayBrown)`} />
            <path d="M28 46 Q100 18 172 46" fill="none" stroke={`url(#${uid}-clayGreen)`} strokeWidth="18" strokeLinecap="round" />
            <text x="100" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">
              ZOO
            </text>
            {/* Cute 3D Baby Elephant & Giraffe/Lion Peeking */}
            <circle cx="80" cy="96" r="20" fill={`url(#${uid}-claySilver)`} />
            <PixarEye cx={74} cy={92} r={4} irisColor="#1E293B" />
            <PixarEye cx={86} cy={92} r={4} irisColor="#1E293B" />
            <path d="M80 98 Q82 114 92 110" fill="none" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
            <circle cx="122" cy="94" r="18" fill={`url(#${uid}-clayAmber)`} />
            <PixarEye cx={116} cy={90} r={4} irisColor="#78350F" />
            <PixarEye cx={128} cy={90} r={4} irisColor="#78350F" />
          </g>
        </g>
      );

    case 'RUMAH':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#86EFAC" />
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Cozy 3D Chimney */}
            <rect x="128" y="34" width="16" height="28" rx="4" fill={`url(#${uid}-clayOrange)`} />
            {/* 3D Cottage Walls */}
            <rect x="50" y="72" width="100" height="52" rx="8" fill={`url(#${uid}-clayCream)`} />
            {/* Rounded Terracotta Roof */}
            <path d="M34 74 L100 26 L166 74 Z" fill={`url(#${uid}-clayRed)`} stroke={`url(#${uid}-clayRed)`} strokeWidth="8" strokeLinejoin="round" />
            {/* Arched Wooden Door & Glowing Window */}
            <path d="M86 124 V94 C86 84 114 84 114 94 V124 Z" fill={`url(#${uid}-clayBrown)`} />
            <circle cx="108" cy="108" r="2.5" fill="#FACC15" />
            <rect x="58" y="86" width="18" height="18" rx="5" fill={`url(#${uid}-claySky)`} />
            <rect x="124" y="86" width="18" height="18" rx="5" fill={`url(#${uid}-claySky)`} />
          </g>
        </g>
      );

    case 'SYUKUR':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="128" rx="48" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Raised Praying Hands */}
            <path d="M72 96 L52 62" stroke={`url(#${uid}-claySkin)`} strokeWidth="11" strokeLinecap="round" />
            <path d="M128 96 L148 62" stroke={`url(#${uid}-claySkin)`} strokeWidth="11" strokeLinecap="round" />
            {/* Teal Jubah */}
            <path d="M68 126 L74 84 C76 76 124 76 126 84 L132 126 Z" fill={`url(#${uid}-clayTeal)`} />
            {/* Sweet 3D Child Face & White Kopiah */}
            <circle cx="100" cy="54" r="22" fill={`url(#${uid}-claySkin)`} />
            <path d="M78 48 C78 28 122 28 122 48 Z" fill={`url(#${uid}-clayWhite)`} />
            <PixarEye cx={91} cy={55} r={4.5} irisColor="#451A03" />
            <PixarEye cx={109} cy={55} r={4.5} irisColor="#451A03" />
            <circle cx="83" cy="63" r="4.5" fill={`url(#${uid}-blush)`} />
            <circle cx="117" cy="63" r="4.5" fill={`url(#${uid}-blush)`} />
            <path d="M93 65 Q100 72 107 65" fill="none" stroke="#7C2D12" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <Sparkle3D cx={50} cy={36} size={7} color="#F59E0B" />
          <Sparkle3D cx={150} cy={36} size={7} color="#F59E0B" />
        </g>
      );

    case 'FULUS':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="126" rx="54" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Green Banknote Behind */}
            <rect x="44" y="42" width="94" height="52" rx="8" transform="rotate(-10 91 68)" fill={`url(#${uid}-clayGreen)`} />
            {/* Gleaming 3D Gold Coin */}
            <circle cx="114" cy="82" r="34" fill={`url(#${uid}-clayGold)`} />
            <circle cx="114" cy="82" r="26" fill="none" stroke="#FEF9C3" strokeWidth="2.5" strokeDasharray="5 4" />
            <text x="114" y="90" textAnchor="middle" fill="#78350F" fontSize="22" fontWeight="900">
              RM
            </text>
          </g>
          <Sparkle3D cx={154} cy={42} size={8} color="#FACC15" />
        </g>
      );

    case 'LUBANG':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <g filter={`url(#${uid}-drop)`}>
            {/* Raised 3D Earth/Soil Rim */}
            <ellipse cx="100" cy="86" rx="64" ry="30" fill={`url(#${uid}-clayBrown)`} />
            {/* Deep Dark 3D Burrow Interior */}
            <ellipse cx="100" cy="90" rx="50" ry="20" fill={`url(#${uid}-clayDark)`} />
            <ellipse cx="100" cy="96" rx="38" ry="13" fill="#020617" />
          </g>
        </g>
      );

    case 'MULUT':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgRose" floorColor="#FECDD3" />
          <ellipse cx="100" cy="122" rx="58" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Plump Glossy 3D Coral-Red Lips */}
            <path
              d="M42 74 C60 44 82 48 100 58 C118 48 140 44 158 74 C140 108 118 112 100 112 C82 112 60 108 42 74 Z"
              fill={`url(#${uid}-clayRose)`}
            />
            {/* Mouth Cavity & Cute Pink Tongue */}
            <path d="M56 76 H144 C132 96 116 100 100 100 C84 100 68 96 56 76 Z" fill="#881337" />
            <ellipse cx="100" cy="95" rx="22" ry="8" fill="#FDA4AF" />
            {/* Pearly White Rounded Teeth */}
            <path d="M62 76 H138 C132 84 118 86 100 86 C82 86 68 84 62 76 Z" fill={`url(#${uid}-clayWhite)`} />
            <ellipse cx="76" cy="58" rx="10" ry="3" transform="rotate(-12 76 58)" fill="#FFFFFF" opacity="0.55" />
          </g>
        </g>
      );

    case 'NUJUM':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgNight" floorColor="#1E1B4B" />
          {/* Glowing Golden Moon & 3D Twinkling Stars */}
          <path d="M148 24 A16 16 0 1 0 162 46 A13 13 0 1 1 148 24 Z" fill="#FDE047" filter={`url(#${uid}-glow)`} />
          <Sparkle3D cx={46} cy={34} size={8} color="#FEF08A" />
          <Sparkle3D cx={108} cy={26} size={6} color="#FFFFFF" />
          <Sparkle3D cx={136} cy={64} size={5} color="#BAE6FD" />
          {/* Glossy Brass & Blue 3D Telescope on Tripod */}
          <g filter={`url(#${uid}-drop)`}>
            <line x1="94" y1="88" x2="72" y2="128" stroke={`url(#${uid}-claySilver)`} strokeWidth="6" strokeLinecap="round" />
            <line x1="98" y1="88" x2="120" y2="128" stroke={`url(#${uid}-claySilver)`} strokeWidth="6" strokeLinecap="round" />
            <g transform="rotate(-28 96 76)">
              <rect x="56" y="64" width="76" height="22" rx="8" fill={`url(#${uid}-claySky)`} />
              <rect x="122" y="61" width="14" height="28" rx="5" fill={`url(#${uid}-clayGold)`} />
              <rect x="46" y="68" width="14" height="14" rx="4" fill={`url(#${uid}-clayGold)`} />
            </g>
          </g>
        </g>
      );

    case 'WUDHUK':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          <ellipse cx="108" cy="126" rx="46" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Sparkling 3D Water Stream & Droplets */}
            <path d="M112 66 Q106 86 112 106 M120 66 Q126 86 120 106" fill="none" stroke={`url(#${uid}-claySky)`} strokeWidth="7" strokeLinecap="round" />
            {/* Gleaming 3D Chrome Water Tap */}
            <path d="M36 34 H104 C118 34 124 42 124 54 V68 H106 V54 H36 Z" fill={`url(#${uid}-claySilver)`} />
            <rect x="64" y="20" width="24" height="10" rx="5" fill={`url(#${uid}-clayTeal)`} />
            {/* Cupped 3D Hands */}
            <ellipse cx="114" cy="112" rx="32" ry="12" fill={`url(#${uid}-claySkin)`} />
          </g>
        </g>
      );

    case 'YU':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#38BDF8" />
          <g filter={`url(#${uid}-drop)`}>
            {/* Friendly Chubby 3D Pixar Baby Shark */}
            <path d="M90 54 L106 24 L118 56 Z" fill={`url(#${uid}-clayBlue)`} />
            <path d="M136 82 L168 58 L160 82 L170 102 Z" fill={`url(#${uid}-clayBlue)`} />
            <ellipse cx="96" cy="82" rx="48" ry="28" fill={`url(#${uid}-claySky)`} />
            {/* White Shark Belly */}
            <path d="M52 86 C64 106 124 106 138 86 C116 94 74 94 52 86 Z" fill="#FFFFFF" />
            <PixarEye cx={72} cy={74} r={7.5} irisColor="#0284C7" />
            <path d="M56 90 Q66 96 78 90" fill="none" stroke="#0C4A6E" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Rolling 3D Ocean Wave */}
          <path d="M22 118 Q48 106 74 118 Q100 130 126 118 Q152 106 178 118" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        </g>
      );

    default:
      return null;
  }
}
