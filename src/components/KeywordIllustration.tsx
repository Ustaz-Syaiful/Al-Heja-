import React, { useId, useState } from 'react';
import { PixarDefs, StageBackdrop } from './illustrations/defs3d';
import { renderFathahArt } from './illustrations/fathahArt';
import { renderKasrahArt } from './illustrations/kasrahArt';
import { renderDhommahArt } from './illustrations/dhommahArt';

interface KeywordIllustrationProps {
  keyword: string;
  className?: string;
}

const KEYWORD_IMAGE_MAP: Record<string, string> = {
  AWAN: '/assets/clues/awan.jpg',
  BATA: '/assets/clues/bata.jpg',
  TALI: '/assets/clues/tali.jpg',
  SATU: '/assets/clues/satu.jpg',
  JARI: '/assets/clues/jari.jpg',
  HATI: '/assets/clues/hati.jpg',
  KOTAK: '/assets/clues/kotak.jpg',
  DADU: '/assets/clues/dadu.jpg',
  ZAMAN: '/assets/clues/zaman.jpg',
  ROTI: '/assets/clues/roti.jpg',
  SYARIKAT: '/assets/clues/syarikat.jpg',
  SOLAT: '/assets/clues/solat.jpg',
  DODOL: '/assets/clues/dodol.jpg',
  TOMATO: '/assets/clues/tomato.jpg',
  ZOHOR: '/assets/clues/zohor.jpg',
  "A'-SAR": '/assets/clues/asar.jpg',
  'GHA-IB': '/assets/clues/ghaib.jpg',
  FAIL: '/assets/clues/fail.jpg',
  KATAK: '/assets/clues/katak.jpg',
  LABU: '/assets/clues/labu.jpg',
  MATI: '/assets/clues/mati.jpg',
  NASI: '/assets/clues/nasi.jpg',
  WAYAR: '/assets/clues/wayar.jpg',
  YASIN: '/assets/clues/yasin.jpg',
  IKAN: '/assets/clues/ikan.jpg',
  "I'-KAN": '/assets/clues/ikan_gelap.jpg',
  BIHUN: '/assets/clues/bihun.jpg',
  TIMUN: '/assets/clues/timun.jpg',
  SINGA: '/assets/clues/singa.jpg',
  JILAT: '/assets/clues/jilat.jpg',
  HIDUNG: '/assets/clues/hidung.jpg',
  KIPAS: '/assets/clues/kipas.jpg',
  DIAM: '/assets/clues/diam.jpg',
  ZIKIR: '/assets/clues/zikir.jpg',
  RIBON: '/assets/clues/ribon.jpg',
  SYILING: '/assets/clues/syiling.jpg',
  SIHAT: '/assets/clues/sihat.jpg',
  FILEM: '/assets/clues/filem.jpg',
  LIPAS: '/assets/clues/lipas.jpg',
  MEE: '/assets/clues/mee.jpg',
  NISAN: '/assets/clues/nisan.jpg',
  WIRA: '/assets/clues/wira.jpg',
  YIPPI: '/assets/clues/yippi.jpg',
  ULAR: '/assets/clues/ular.jpg',
  "U'-LAR": '/assets/clues/ular_gelap.jpg',
  BUKU: '/assets/clues/buku.jpg',
  TULANG: '/assets/clues/tulang.jpg',
  SUSU: '/assets/clues/susu.jpg',
  JULING: '/assets/clues/juling.jpg',
  HUJAN: '/assets/clues/hujan.jpg',
  KUKU: '/assets/clues/kuku.jpg',
  DUA: '/assets/clues/dua.jpg',
  ZOO: '/assets/clues/zoo.jpg',
  RUMAH: '/assets/clues/rumah.jpg',
  SYUKUR: '/assets/clues/syukur.jpg',
  FULUS: '/assets/clues/fulus.jpg',
  LUBANG: '/assets/clues/lubang.jpg',
  MULUT: '/assets/clues/mulut.jpg',
  NUJUM: '/assets/clues/nujum.jpg',
  WUDHUK: '/assets/clues/wudhuk.jpg',
  YU: '/assets/clues/yu.jpg',
};

export const KeywordIllustration: React.FC<KeywordIllustrationProps> = ({
  keyword,
  className = 'w-44 h-44',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const key = keyword.toUpperCase().trim();
  const rawImageSrc = KEYWORD_IMAGE_MAP[key];
  const baseUrl = (import.meta.env.BASE_URL || './').replace(/\/?$/, '/');
  const imageSrc = rawImageSrc
    ? `${baseUrl}${rawImageSrc.replace(/^\//, '')}`
    : undefined;
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  if (imageSrc && !imgFailed) {
    return (
      <img
        src={imageSrc}
        alt={`Ilustrasi 3D ${keyword}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`bg-white object-contain select-none ${className}`}
      />
    );
  }

  const art =
    renderFathahArt(key, uid) ??
    renderKasrahArt(key, uid) ??
    renderDhommahArt(key, uid) ?? (
      <g>
        <StageBackdrop uid={uid} bg="bgSlate" floorColor="#CBD5E1" />
        <text
          x="100"
          y="82"
          textAnchor="middle"
          fill="#334155"
          fontSize="20"
          fontWeight="bold"
        >
          {key}
        </text>
      </g>
    );

  return (
    <svg
      viewBox="0 0 200 150"
      className={className}
      role="img"
      aria-label={`Ilustrasi 3D ${keyword}`}
    >
      <PixarDefs uid={uid} />
      {art}
    </svg>
  );
};
