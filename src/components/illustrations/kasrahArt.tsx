import React from 'react';
import { PixarEye, Sparkle3D, StageBackdrop } from './defs3d';

export function renderKasrahArt(key: string, uid: string): React.ReactNode | null {
  switch (key) {
    case 'IKAN':
    case "I'-KAN": {
      const isDark = key === "I'-KAN";
      const bodyGrad = isDark ? `url(#${uid}-clayDark)` : `url(#${uid}-claySky)`;
      const finGrad = isDark ? `url(#${uid}-claySilver)` : `url(#${uid}-clayAmber)`;
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#7DD3FC" />
          {/* Underwater 3D Air Bubbles */}
          <circle cx="38" cy="48" r="6" fill={`url(#${uid}-glass)`} stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="48" cy="30" r="4" fill={`url(#${uid}-glass)`} stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="32" cy="70" r="3.5" fill={`url(#${uid}-glass)`} stroke="#FFFFFF" strokeWidth="1" />
          <ellipse cx="96" cy="126" rx="54" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Top Dorsal Fin */}
            <path d="M84 52 C92 32 114 34 118 56 Z" fill={finGrad} />
            {/* Swishing Tail Fin */}
            <path d="M134 78 L166 52 C172 68 172 88 166 104 Z" fill={finGrad} />
            {/* Plump 3D Fish Body */}
            <ellipse cx="94" cy="78" rx="48" ry="30" fill={bodyGrad} />
            {/* Glossy Belly Highlight */}
            <ellipse cx="86" cy="60" rx="22" ry="7" fill="#FFFFFF" opacity="0.35" />
            {/* Side Pectoral Fin */}
            <ellipse cx="96" cy="88" rx="14" ry="8" transform="rotate(-18 96 88)" fill={finGrad} opacity="0.92" />
            {/* Expressive Pixar Fish Eye & Cute Smile */}
            <PixarEye cx={68} cy={72} r={8.5} irisColor={isDark ? '#38BDF8' : '#0284C7'} />
            <circle cx="62" cy="86" r="6" fill={`url(#${uid}-blush)`} />
            <path d="M52 84 Q58 92 66 86" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          </g>
        </g>
      );
    }

    case 'BIHUN':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="126" rx="58" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* White 3D Porcelain Bowl */}
            <path d="M40 76 H160 C156 108 132 122 100 122 C68 122 44 108 40 76 Z" fill={`url(#${uid}-clayWhite)`} />
            <rect x="74" y="118" width="52" height="8" rx="4" fill="#CBD5E1" />
            {/* Swirled Golden-White Bihun Noodles */}
            <path d="M48 76 C56 54 144 54 152 76 Z" fill={`url(#${uid}-clayCream)`} />
            <path d="M56 72 Q80 56 104 70 Q128 58 144 72" fill="none" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
            <path d="M64 64 Q100 50 136 64" fill="none" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
            {/* Garnishes: Red Chili, Green Scallion & Egg */}
            <circle cx="82" cy="60" r="7" fill={`url(#${uid}-clayGreen)`} />
            <circle cx="118" cy="62" r="7" fill={`url(#${uid}-clayRed)`} />
            <ellipse cx="100" cy="54" rx="10" ry="7" fill={`url(#${uid}-clayGold)`} />
          </g>
        </g>
      );

    case 'TIMUN':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#A7F3D0" />
          <ellipse cx="100" cy="124" rx="60" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Whole 3D Glossy Green Cucumber */}
            <rect
              x="36"
              y="46"
              width="112"
              height="40"
              rx="20"
              transform="rotate(-14 92 66)"
              fill={`url(#${uid}-clayGreen)`}
            />
            <line x1="54" y1="62" x2="128" y2="44" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.4" />
            {/* Two Juicy 3D Cucumber Slices */}
            <g filter={`url(#${uid}-dropSm)`}>
              <circle cx="132" cy="96" r="22" fill={`url(#${uid}-clayGreen)`} />
              <circle cx="132" cy="96" r="17" fill="#DCFCE7" />
              <circle cx="132" cy="96" r="5" fill="#86EFAC" />
              <circle cx="124" cy="92" r="2" fill="#FFFFFF" />
              <circle cx="140" cy="92" r="2" fill="#FFFFFF" />
              <circle cx="132" cy="104" r="2" fill="#FFFFFF" />
            </g>
          </g>
        </g>
      );

    case 'SINGA':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="128" rx="50" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Fluffy Scalloped 3D Caramel Mane */}
            <circle cx="100" cy="76" r="46" fill={`url(#${uid}-clayOrange)`} />
            <circle cx="64" cy="54" r="16" fill={`url(#${uid}-clayOrange)`} />
            <circle cx="136" cy="54" r="16" fill={`url(#${uid}-clayOrange)`} />
            {/* Round Lion Ears */}
            <circle cx="68" cy="44" r="12" fill={`url(#${uid}-clayAmber)`} />
            <circle cx="132" cy="44" r="12" fill={`url(#${uid}-clayAmber)`} />
            <circle cx="68" cy="44" r="6" fill="#FDBA74" />
            <circle cx="132" cy="44" r="6" fill="#FDBA74" />
            {/* Cute Lion Cub Face */}
            <circle cx="100" cy="78" r="30" fill={`url(#${uid}-clayGold)`} />
            <ellipse cx="100" cy="88" rx="16" ry="12" fill="#FEF9C3" />
            <PixarEye cx={87} cy={70} r={7} irisColor="#78350F" />
            <PixarEye cx={113} cy={70} r={7} irisColor="#78350F" />
            <circle cx="76" cy="82" r="6" fill={`url(#${uid}-blush)`} />
            <circle cx="124" cy="82" r="6" fill={`url(#${uid}-blush)`} />
            {/* Button Nose & Cheerful Mouth */}
            <ellipse cx="100" cy="83" rx="6" ry="4.5" fill={`url(#${uid}-clayBrown)`} />
            <path d="M92 91 Q100 97 108 91" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'JILAT':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgPeach" floorColor="#FED7AA" />
          <ellipse cx="100" cy="128" rx="54" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Cute 3D Cat Ears */}
            <polygon points="62,48 66,20 88,36" fill={`url(#${uid}-clayOrange)`} />
            <polygon points="138,48 134,20 112,36" fill={`url(#${uid}-clayOrange)`} />
            {/* Plump 3D Kitten Head */}
            <circle cx="100" cy="64" r="32" fill={`url(#${uid}-clayAmber)`} />
            <PixarEye cx={87} cy={58} r={6.5} irisColor="#15803D" />
            <PixarEye cx={113} cy={58} r={6.5} irisColor="#15803D" />
            <ellipse cx="100" cy="68" rx="4.5" ry="3.5" fill="#FB7185" />
            {/* Long Glossy Pink Tongue Licking Bowl */}
            <path d="M92 74 C92 96 108 96 108 74 Z" fill={`url(#${uid}-clayRose)`} />
            <ellipse cx="97" cy="82" rx="2" ry="5" fill="#FFFFFF" opacity="0.55" />
            {/* Glossy Red Milk Bowl */}
            <path d="M62 98 H138 C134 118 118 124 100 124 C82 124 66 118 62 98 Z" fill={`url(#${uid}-clayRed)`} />
            <ellipse cx="100" cy="98" rx="38" ry="6" fill="#FFFFFF" opacity="0.9" />
          </g>
        </g>
      );

    case 'HIDUNG':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgRose" floorColor="#FECDD3" />
          <ellipse cx="100" cy="126" rx="44" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Soft 3D Pixar Cartoon Nose Bridge & Bulbous Tip */}
            <path
              d="M90 28 C90 54 66 72 66 90 C66 106 82 114 100 114 C118 114 134 106 134 90 C134 72 110 54 110 28 Z"
              fill={`url(#${uid}-claySkin)`}
            />
            {/* Glossy Nose Tip Highlight */}
            <ellipse cx="94" cy="84" rx="14" ry="10" fill="#FFFFFF" opacity="0.48" />
            {/* Soft Nostril Depth */}
            <ellipse cx="83" cy="101" rx="6" ry="4" fill="#9A3412" opacity="0.7" />
            <ellipse cx="117" cy="101" rx="6" ry="4" fill="#9A3412" opacity="0.7" />
          </g>
          <Sparkle3D cx={142} cy={46} size={7} color="#FB7185" />
        </g>
      );

    case 'KIPAS':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#BAE6FD" />
          <ellipse cx="100" cy="128" rx="48" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Pedestal & Neck */}
            <rect x="93" y="88" width="14" height="30" rx="6" fill={`url(#${uid}-claySilver)`} />
            <ellipse cx="100" cy="120" rx="34" ry="10" fill={`url(#${uid}-clayTeal)`} />
            {/* Outer Glossy Fan Cage */}
            <circle cx="100" cy="60" r="38" fill={`url(#${uid}-clayWhite)`} stroke={`url(#${uid}-claySilver)`} strokeWidth="5" />
            {/* 3D Translucent Sky-Blue Blades */}
            <ellipse cx="100" cy="40" rx="8" ry="16" fill={`url(#${uid}-claySky)`} />
            <ellipse cx="84" cy="70" rx="16" ry="8" transform="rotate(-30 84 70)" fill={`url(#${uid}-claySky)`} />
            <ellipse cx="116" cy="70" rx="16" ry="8" transform="rotate(30 116 70)" fill={`url(#${uid}-claySky)`} />
            <circle cx="100" cy="60" r="9" fill={`url(#${uid}-clayTeal)`} />
            <circle cx="98" cy="58" r="3" fill="#FFFFFF" opacity="0.7" />
          </g>
        </g>
      );

    case 'DIAM':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgLavender" floorColor="#DDD6FE" />
          <ellipse cx="100" cy="128" rx="48" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Cute 3D Pixar Character Saying Shh */}
            <path d="M62 126 C62 96 78 86 100 86 C122 86 138 96 138 126 Z" fill={`url(#${uid}-clayBlue)`} />
            <circle cx="100" cy="58" r="28" fill={`url(#${uid}-claySkin)`} />
            {/* Cute Hair / Cap */}
            <path d="M72 54 C72 28 128 28 128 54 C114 44 86 44 72 54 Z" fill={`url(#${uid}-clayDark)`} />
            <PixarEye cx={88} cy={58} r={5.5} irisColor="#1E293B" />
            <PixarEye cx={112} cy={58} r={5.5} irisColor="#1E293B" />
            <circle cx="78" cy="67" r="5" fill={`url(#${uid}-blush)`} />
            <circle cx="122" cy="67" r="5" fill={`url(#${uid}-blush)`} />
            {/* Pursed Shh Mouth & Raised 3D Finger */}
            <circle cx="100" cy="74" r="3.5" fill="#FB7185" />
            <rect x="94" y="64" width="12" height="36" rx="6" fill={`url(#${uid}-claySkin)`} stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'ZIKIR':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#A7F3D0" />
          <ellipse cx="100" cy="128" rx="46" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* 3D Glossy Tasbih Beads Loop */}
            {Array.from({ length: 14 }).map((_, i) => {
              const angle = (i * 2 * Math.PI) / 14;
              const bx = 100 + Math.cos(angle) * 38;
              const by = 66 + Math.sin(angle) * 34;
              const isImam = i === 3;
              return (
                <g key={i}>
                  <circle
                    cx={bx}
                    cy={by}
                    r={isImam ? 9 : 7.5}
                    fill={isImam ? `url(#${uid}-clayGold)` : `url(#${uid}-clayTeal)`}
                  />
                  <circle cx={bx - 2.5} cy={by - 2.5} r="2.2" fill="#FFFFFF" opacity="0.7" />
                </g>
              );
            })}
            {/* Silky Gold Tassel */}
            <path d="M95 106 L105 106 L110 128 L90 128 Z" fill={`url(#${uid}-clayGold)`} />
          </g>
          <Sparkle3D cx={148} cy={34} size={7} color="#14B8A6" />
        </g>
      );

    case 'RIBON':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgRose" floorColor="#FECDD3" />
          <ellipse cx="100" cy="124" rx="56" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Flowing Ribbon Tails */}
            <path d="M92 74 L68 118 L86 112 L98 76 Z" fill={`url(#${uid}-clayRose)`} />
            <path d="M108 74 L132 118 L114 112 L102 76 Z" fill={`url(#${uid}-clayRose)`} />
            {/* Plump Satin 3D Bow Loops */}
            <path d="M96 68 C66 36 36 48 40 72 C44 94 74 88 96 72 Z" fill={`url(#${uid}-clayRed)`} />
            <path d="M104 68 C134 36 164 48 160 72 C156 94 126 88 104 72 Z" fill={`url(#${uid}-clayRed)`} />
            <ellipse cx="62" cy="60" rx="12" ry="4" transform="rotate(-18 62 60)" fill="#FFFFFF" opacity="0.4" />
            <ellipse cx="138" cy="60" rx="12" ry="4" transform="rotate(18 138 60)" fill="#FFFFFF" opacity="0.4" />
            {/* Center Satin Knot */}
            <rect x="88" y="56" width="24" height="24" rx="10" fill={`url(#${uid}-clayRose)`} />
            <ellipse cx="96" cy="63" rx="5" ry="3" fill="#FFFFFF" opacity="0.55" />
          </g>
        </g>
      );

    case 'SYILING':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="124" rx="58" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* 3D Gold Coin */}
            <circle cx="80" cy="78" r="32" fill={`url(#${uid}-clayGold)`} />
            <circle cx="80" cy="78" r="24" fill="none" stroke="#FEF9C3" strokeWidth="2.5" opacity="0.7" />
            {/* 3D Silver Coin */}
            <circle cx="122" cy="66" r="32" fill={`url(#${uid}-claySilver)`} />
            <circle cx="122" cy="66" r="25" fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.7" />
            <text x="122" y="74" textAnchor="middle" fill="#1E293B" fontSize="22" fontWeight="900">
              50
            </text>
          </g>
          <Sparkle3D cx={50} cy={38} size={8} color="#FACC15" />
          <Sparkle3D cx={158} cy={36} size={6} color="#FFFFFF" />
        </g>
      );

    case 'SIHAT':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgMint" floorColor="#A7F3D0" />
          <ellipse cx="100" cy="128" rx="48" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Flexing Arms */}
            <path d="M68 96 L46 78 L54 58" fill="none" stroke={`url(#${uid}-claySkin)`} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M132 96 L154 78 L146 58" fill="none" stroke={`url(#${uid}-claySkin)`} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
            {/* Sporty Emerald Shirt */}
            <path d="M66 124 L74 84 C76 76 124 76 126 84 L134 124 Z" fill={`url(#${uid}-clayGreen)`} />
            {/* Happy 3D Kid Head */}
            <circle cx="100" cy="54" r="24" fill={`url(#${uid}-claySkin)`} />
            <path d="M76 50 C76 26 124 26 124 50 C110 42 90 42 76 50 Z" fill={`url(#${uid}-clayDark)`} />
            <PixarEye cx={90} cy={54} r={4.8} irisColor="#0F766E" />
            <PixarEye cx={110} cy={54} r={4.8} irisColor="#0F766E" />
            <circle cx="82" cy="62" r="5" fill={`url(#${uid}-blush)`} />
            <circle cx="118" cy="62" r="5" fill={`url(#${uid}-blush)`} />
            <path d="M92 64 Q100 72 108 64" fill="none" stroke="#7C2D12" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <Sparkle3D cx={44} cy={40} size={7} color="#10B981" />
          <Sparkle3D cx={158} cy={40} size={7} color="#10B981" />
        </g>
      );

    case 'FILEM':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSlate" floorColor="#CBD5E1" />
          <ellipse cx="100" cy="126" rx="64" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* 3D Glossy Cinema Filmstrip */}
            <rect x="26" y="42" width="148" height="70" rx="10" fill={`url(#${uid}-clayDark)`} />
            {/* Perforation Holes */}
            {[36, 58, 80, 102, 124, 146].map((x) => (
              <g key={x} fill="#E2E8F0">
                <rect x={x} y="47" width="12" height="6" rx="2" />
                <rect x={x} y="101" width="12" height="6" rx="2" />
              </g>
            ))}
            {/* Colorful 3D Illuminated Frames */}
            <rect x="34" y="57" width="38" height="40" rx="4" fill={`url(#${uid}-claySky)`} />
            <rect x="81" y="57" width="38" height="40" rx="4" fill={`url(#${uid}-clayRose)`} />
            <rect x="128" y="57" width="38" height="40" rx="4" fill={`url(#${uid}-clayGold)`} />
            <polygon points="96,69 96,85 110,77" fill="#FFFFFF" opacity="0.9" />
          </g>
        </g>
      );

    case 'LIPAS':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="126" rx="44" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Legs */}
            <path d="M78 66 L54 56 M76 80 L50 82 M80 96 L56 110" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M122 66 L146 56 M124 80 L150 82 M120 96 L144 110" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
            {/* Long Antennae */}
            <path d="M92 38 Q74 16 56 26" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M108 38 Q126 16 144 26" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
            {/* Friendly Wall-E Hal style 3D Bug Body */}
            <ellipse cx="100" cy="82" rx="24" ry="36" fill={`url(#${uid}-clayBrown)`} />
            <ellipse cx="92" cy="74" rx="7" ry="18" fill="#FFFFFF" opacity="0.22" />
            <circle cx="100" cy="46" r="14" fill={`url(#${uid}-clayAmber)`} />
            <PixarEye cx={94} cy={44} r={4.5} irisColor="#451A03" />
            <PixarEye cx={106} cy={44} r={4.5} irisColor="#451A03" />
          </g>
        </g>
      );

    case 'MEE':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgPeach" floorColor="#FED7AA" />
          <ellipse cx="100" cy="126" rx="56" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Thick Golden 3D Mee Mound */}
            <path d="M50 76 C56 46 144 46 150 76 Z" fill={`url(#${uid}-clayAmber)`} />
            <path d="M56 72 Q80 54 104 70 Q128 54 144 72" fill="none" stroke="#FEF08A" strokeWidth="5" strokeLinecap="round" />
            {/* Chopsticks lifting Noodles */}
            <line x1="100" y1="62" x2="146" y2="20" stroke={`url(#${uid}-clayBrown)`} strokeWidth="5.5" strokeLinecap="round" />
            <line x1="112" y1="64" x2="158" y2="24" stroke={`url(#${uid}-clayBrown)`} strokeWidth="5.5" strokeLinecap="round" />
            {/* Glossy Orange-Red Bowl */}
            <path d="M42 74 H158 C154 108 132 122 100 122 C68 122 46 108 42 74 Z" fill={`url(#${uid}-clayOrange)`} />
            <ellipse cx="100" cy="74" rx="58" ry="8" fill="#FDBA74" opacity="0.4" />
          </g>
        </g>
      );

    case 'NISAN':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#86EFAC" />
          <ellipse cx="100" cy="124" rx="58" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Lush 3D Green Mound */}
            <path d="M36 122 Q100 96 164 122 Z" fill={`url(#${uid}-clayGreen)`} />
            {/* Sculpted 3D Stone Batu Nisan */}
            <path
              d="M78 112 V54 C78 36 90 26 100 22 C110 26 122 36 122 54 V112 Z"
              fill={`url(#${uid}-claySilver)`}
            />
            <circle cx="100" cy="56" r="10" fill="#E2E8F0" opacity="0.8" />
            <path d="M88 46 L112 46" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          </g>
        </g>
      );

    case 'WIRA':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgSky" floorColor="#CBD5E1" />
          <ellipse cx="100" cy="122" rx="68" ry="10" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Glossy 3D Toy Sedan Car (Proton Wira) */}
            <path
              d="M28 96 L36 74 L58 50 L122 50 L146 74 L172 80 L172 104 L28 104 Z"
              fill={`url(#${uid}-claySilver)`}
            />
            {/* Sky-Blue Glossy Windows */}
            <polygon points="62,56 118,56 138,74 48,74" fill={`url(#${uid}-claySky)`} />
            <line x1="92" y1="56" x2="92" y2="74" stroke="#CBD5E1" strokeWidth="3.5" />
            {/* Glowing Headlight & Taillight */}
            <rect x="160" y="82" width="12" height="8" rx="3" fill="#FEF08A" />
            <rect x="28" y="82" width="10" height="8" rx="3" fill="#EF4444" />
            {/* 3D Wheels with Alloy Rims */}
            <circle cx="60" cy="106" r="15" fill={`url(#${uid}-clayDark)`} />
            <circle cx="60" cy="106" r="7" fill={`url(#${uid}-claySilver)`} />
            <circle cx="142" cy="106" r="15" fill={`url(#${uid}-clayDark)`} />
            <circle cx="142" cy="106" r="7" fill={`url(#${uid}-claySilver)`} />
          </g>
        </g>
      );

    case 'YIPPI':
      return (
        <g>
          <StageBackdrop uid={uid} bg="bgWarm" floorColor="#FDE68A" />
          <ellipse cx="100" cy="128" rx="46" ry="9" fill={`url(#${uid}-ao)`} />
          <g filter={`url(#${uid}-drop)`}>
            {/* Joyful Raised Arms */}
            <path d="M68 82 L44 54" stroke={`url(#${uid}-clayGold)`} strokeWidth="11" strokeLinecap="round" />
            <path d="M132 82 L156 54" stroke={`url(#${uid}-clayGold)`} strokeWidth="11" strokeLinecap="round" />
            {/* Chubby Yellow Capsule Body */}
            <rect x="66" y="28" width="68" height="94" rx="34" fill={`url(#${uid}-clayGold)`} />
            {/* Blue Overalls */}
            <path d="M66 86 H134 V96 C134 114 118 122 100 122 C82 122 66 114 66 96 Z" fill={`url(#${uid}-clayBlue)`} />
            {/* Shiny Silver 3D Goggles */}
            <rect x="65" y="48" width="70" height="8" rx="4" fill={`url(#${uid}-clayDark)`} />
            <circle cx="85" cy="54" r="14" fill={`url(#${uid}-claySilver)`} />
            <circle cx="115" cy="54" r="14" fill={`url(#${uid}-claySilver)`} />
            <PixarEye cx={85} cy={54} r={9.5} irisColor="#92400E" />
            <PixarEye cx={115} cy={54} r={9.5} irisColor="#92400E" />
            {/* Happy Cheering Smile */}
            <path d="M88 74 Q100 84 112 74" fill="none" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          </g>
          <Sparkle3D cx={40} cy={34} size={7} color="#F59E0B" />
          <Sparkle3D cx={162} cy={34} size={7} color="#F59E0B" />
        </g>
      );

    default:
      return null;
  }
}
