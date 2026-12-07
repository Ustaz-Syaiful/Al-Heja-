import { BarisType, HijaiyyahLetter, LetterBarisEntry } from '../data/alHejaData';

let audioCtx: AudioContext | null = null;
let currentAudioElement: HTMLAudioElement | null = null;
let playbackRequestId = 0;

// In-memory preloaded Blob URLs for zero-latency playback
const audioBlobUrlCache = new Map<string, string>();
const audioPreloadInFlight = new Map<string, Promise<string | null>>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function toKeywordSlug(keyword: string): string {
  return keyword
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

const AUDIO_BASE_URL = (import.meta.env.BASE_URL || './').replace(/\/?$/, '/');

export function getLetterAudioUrl(letterId: string, baris: BarisType): string {
  return `${AUDIO_BASE_URL}assets/audio/letters/${encodeURIComponent(letterId)}_${encodeURIComponent(baris)}.mp3`;
}

export function getKeywordAudioUrl(keyword: string): string {
  return `${AUDIO_BASE_URL}assets/audio/keywords/${encodeURIComponent(toKeywordSlug(keyword))}.mp3`;
}

export function getPromptAudioUrl(promptId: string): string {
  return `${AUDIO_BASE_URL}assets/audio/prompts/${encodeURIComponent(promptId)}.mp3`;
}

function stopActiveSpeech(): void {
  if (currentAudioElement) {
    currentAudioElement.onended = null;
    currentAudioElement.onerror = null;
    currentAudioElement.pause();
    currentAudioElement.currentTime = 0;
    currentAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function stopAllAudio(): void {
  playbackRequestId++;
  stopActiveSpeech();
}

async function preloadAudioUrl(url: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const cached = audioBlobUrlCache.get(url);
  if (cached) return cached;

  const existing = audioPreloadInFlight.get(url);
  if (existing) return existing;

  const task = (async () => {
    try {
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const blob = await resp.blob();
      if (blob.size < 100) return null;
      const blobUrl = URL.createObjectURL(blob);
      audioBlobUrlCache.set(url, blobUrl);
      return blobUrl;
    } catch {
      return null;
    } finally {
      audioPreloadInFlight.delete(url);
    }
  })();

  audioPreloadInFlight.set(url, task);
  return task;
}

export function preloadLetterSound(letterId: string, baris: BarisType): void {
  if (typeof window === 'undefined') return;
  void preloadAudioUrl(getLetterAudioUrl(letterId, baris));
}

export function preloadRemediationPrompt(): void {
  if (typeof window === 'undefined') return;
  void preloadAudioUrl(getPromptAudioUrl('ikuti_lima_kali'));
}

// Formant frequencies (Hz) for vowels /a/, /i/, /u/ (offline fallback only)
const VOWEL_FORMANTS: Record<BarisType, { f1: number; f2: number; f3: number }> = {
  fathah: { f1: 730, f2: 1180, f3: 2550 },
  kasrah: { f1: 310, f2: 2250, f3: 2950 },
  dhommah: { f1: 340, f2: 820, f3: 2350 },
};

function synthesizeFormantSyllable(letterId: string, baris: BarisType) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const formants = VOWEL_FORMANTS[baris];
  const vowelDuration = 0.34;

  const isEmphatic =
    ['sod', 'dhod', 'tho', 'zho', 'qof', 'kho', 'ghain'].includes(letterId) ||
    (letterId === 'ro' && baris !== 'kasrah');

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  const basePitch = isEmphatic ? 135 : 165;
  osc.frequency.setValueAtTime(basePitch * 1.03, now);
  osc.frequency.exponentialRampToValueAtTime(basePitch * 0.91, now + vowelDuration);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.001, now);
  masterGain.gain.linearRampToValueAtTime(0.2, now + 0.035);
  masterGain.gain.exponentialRampToValueAtTime(0.001, now + vowelDuration);

  const f1Filter = ctx.createBiquadFilter();
  f1Filter.type = 'bandpass';
  f1Filter.frequency.value = isEmphatic ? formants.f1 * 0.86 : formants.f1;
  f1Filter.Q.value = 5.5;

  const f2Filter = ctx.createBiquadFilter();
  f2Filter.type = 'bandpass';
  f2Filter.frequency.value = isEmphatic ? formants.f2 * 0.72 : formants.f2;
  f2Filter.Q.value = 7;

  osc.connect(f1Filter);
  osc.connect(f2Filter);
  f1Filter.connect(masterGain);
  f2Filter.connect(masterGain);
  masterGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + vowelDuration + 0.02);
}

const ARABIC_FUSHA_SPEECH: Record<string, Record<BarisType, string>> = {
  alif: { fathah: 'أَ', kasrah: 'إِ', dhommah: 'أُ' },
  ba: { fathah: 'بَ', kasrah: 'بِ', dhommah: 'بُ' },
  ta: { fathah: 'تَ', kasrah: 'تِ', dhommah: 'تُ' },
  tha: { fathah: 'ثَ', kasrah: 'ثِ', dhommah: 'ثُ' },
  jim: { fathah: 'جَ', kasrah: 'جِ', dhommah: 'جُ' },
  ha: { fathah: 'حَ', kasrah: 'حِ', dhommah: 'حُ' },
  kho: { fathah: 'خَ', kasrah: 'خِ', dhommah: 'خُ' },
  dal: { fathah: 'دَ', kasrah: 'دِ', dhommah: 'دُ' },
  dzal: { fathah: 'ذَ', kasrah: 'ذِ', dhommah: 'ذُ' },
  ro: { fathah: 'رَ', kasrah: 'رِ', dhommah: 'رُ' },
  zai: { fathah: 'زَ', kasrah: 'زِ', dhommah: 'زُ' },
  sin: { fathah: 'سَ', kasrah: 'سِ', dhommah: 'سُ' },
  syin: { fathah: 'شَ', kasrah: 'شِ', dhommah: 'شُ' },
  sod: { fathah: 'صَ', kasrah: 'صِ', dhommah: 'صُ' },
  dhod: { fathah: 'ضَ', kasrah: 'ضِ', dhommah: 'ضُ' },
  tho: { fathah: 'طَ', kasrah: 'طِ', dhommah: 'طُ' },
  zho: { fathah: 'ظَ', kasrah: 'ظِ', dhommah: 'ظُ' },
  ain: { fathah: 'عَ', kasrah: 'عِ', dhommah: 'عُ' },
  ghain: { fathah: 'غَ', kasrah: 'غِ', dhommah: 'غُ' },
  fa: { fathah: 'فَ', kasrah: 'فِ', dhommah: 'فُ' },
  qof: { fathah: 'قَ', kasrah: 'قِ', dhommah: 'قُ' },
  kaf: { fathah: 'كَ', kasrah: 'كِ', dhommah: 'كُ' },
  lam: { fathah: 'لَ', kasrah: 'لِ', dhommah: 'لُ' },
  mim: { fathah: 'مَ', kasrah: 'مِ', dhommah: 'مُ' },
  nun: { fathah: 'نَ', kasrah: 'نِ', dhommah: 'نُ' },
  wau: { fathah: 'وَ', kasrah: 'وِ', dhommah: 'وُ' },
  ha_simpul: { fathah: 'هَ', kasrah: 'هِ', dhommah: 'هُ' },
  ya: { fathah: 'يَ', kasrah: 'يِ', dhommah: 'يُ' },
};

function pickVoice(
  voices: SpeechSynthesisVoice[],
  preferredLangs: string[]
): SpeechSynthesisVoice | null {
  for (const lang of preferredLangs) {
    const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    if (exact) return exact;
    const prefix = lang.split('-')[0].toLowerCase();
    const partial = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (partial) return partial;
  }
  return null;
}

function speakMalayKeywordFallback(
  keyword: string,
  onComplete?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onComplete?.();
    return;
  }
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const msVoice = pickVoice(voices, ['ms-MY', 'id-ID', 'en-GB', 'en-US']);
  if (!msVoice) {
    onComplete?.();
    return;
  }
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onComplete?.();
  };
  const u = new SpeechSynthesisUtterance(keyword.toLowerCase().replace(/'/g, ''));
  u.voice = msVoice;
  u.lang = msVoice.lang;
  u.rate = 0.92;
  u.onend = finish;
  u.onerror = finish;
  synth.speak(u);
  window.setTimeout(finish, 2200);
}

function speakBrowserArabicFallback(
  letter: HijaiyyahLetter,
  baris: BarisType,
  includeKeyword: boolean,
  onComplete?: () => void
): void {
  const entry: LetterBarisEntry = letter[baris];
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onComplete?.();
  };

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices();
    const arVoice = pickVoice(voices, ['ar-SA', 'ar-001', 'ar-AE', 'ar-QA', 'ar-JO', 'ar']);

    if (arVoice) {
      const spokenArabic =
        ARABIC_FUSHA_SPEECH[letter.id]?.[baris] || entry.arabicSpeech;
      const u1 = new SpeechSynthesisUtterance(spokenArabic);
      u1.voice = arVoice;
      u1.lang = arVoice.lang;
      u1.rate = 0.88;
      u1.onend = () => {
        if (includeKeyword) {
          speakMalayKeywordFallback(entry.keyword, finish);
        } else {
          finish();
        }
      };
      u1.onerror = finish;
      synth.speak(u1);
      window.setTimeout(finish, 2400);
      return;
    }
  }

  synthesizeFormantSyllable(letter.id, baris);
  if (includeKeyword) {
    window.setTimeout(() => speakMalayKeywordFallback(entry.keyword, finish), 420);
  } else {
    window.setTimeout(finish, 460);
  }
}

export function speakLetterSound(
  letter: HijaiyyahLetter,
  baris: BarisType,
  options: { includeKeyword?: boolean; muted?: boolean; onEnded?: () => void } = {}
): void {
  if (typeof window === 'undefined') return;

  const requestId = ++playbackRequestId;
  stopActiveSpeech();

  let endedCalled = false;
  const notifyEnded = () => {
    if (endedCalled || requestId !== playbackRequestId) return;
    endedCalled = true;
    options.onEnded?.();
  };

  if (options.muted) {
    window.setTimeout(notifyEnded, 650);
    return;
  }

  const entry: LetterBarisEntry = letter[baris];
  const includeKeyword = Boolean(options.includeKeyword);
  const rawLetterUrl = getLetterAudioUrl(letter.id, baris);
  const cachedLetterSrc = audioBlobUrlCache.get(rawLetterUrl) || rawLetterUrl;

  const rawKwUrl = includeKeyword ? getKeywordAudioUrl(entry.keyword) : '';
  if (includeKeyword && rawKwUrl) {
    void preloadAudioUrl(rawKwUrl);
  }

  // Safety guard if browser stalls audio playback or drops onended
  window.setTimeout(notifyEnded, includeKeyword ? 6000 : 3500);

  // Play synchronously inside user click gesture so mobile & desktop browsers never block audio
  const audio = new Audio(cachedLetterSrc);
  currentAudioElement = audio;

  audio.onended = () => {
    if (currentAudioElement === audio) {
      currentAudioElement = null;
    }
    if (requestId !== playbackRequestId) return;
    if (!includeKeyword) {
      notifyEnded();
      return;
    }

    const kwSrc = audioBlobUrlCache.get(rawKwUrl) || rawKwUrl;
    const kwAudio = new Audio(kwSrc);
    currentAudioElement = kwAudio;
    kwAudio.onended = () => {
      if (currentAudioElement === kwAudio) {
        currentAudioElement = null;
      }
      notifyEnded();
    };
    kwAudio.onerror = () => {
      if (currentAudioElement === kwAudio) {
        currentAudioElement = null;
      }
      if (requestId === playbackRequestId) {
        speakMalayKeywordFallback(entry.keyword, notifyEnded);
      }
    };
    kwAudio.play().catch(() => {
      if (requestId === playbackRequestId) {
        speakMalayKeywordFallback(entry.keyword, notifyEnded);
      }
    });
  };

  audio.onerror = () => {
    if (currentAudioElement === audio) {
      currentAudioElement = null;
    }
    if (requestId !== playbackRequestId) return;
    // Secondary fallback: try server /api/tts if configured, then browser Arabic Fusha
    const apiUrl = `/api/tts?letterId=${encodeURIComponent(letter.id)}&baris=${encodeURIComponent(baris)}`;
    fetch(apiUrl)
      .then((r) => (r.ok ? r.blob() : null))
      .then((blob) => {
        if (requestId !== playbackRequestId) return;
        if (blob && blob.size > 100) {
          const fallbackAudio = new Audio(URL.createObjectURL(blob));
          currentAudioElement = fallbackAudio;
          fallbackAudio.onended = () => {
            if (currentAudioElement === fallbackAudio) {
              currentAudioElement = null;
            }
            notifyEnded();
          };
          fallbackAudio.onerror = () => {
            if (currentAudioElement === fallbackAudio) {
              currentAudioElement = null;
            }
            speakBrowserArabicFallback(letter, baris, includeKeyword, notifyEnded);
          };
          fallbackAudio.play().catch(() => {
            speakBrowserArabicFallback(letter, baris, includeKeyword, notifyEnded);
          });
          return;
        }
        speakBrowserArabicFallback(letter, baris, includeKeyword, notifyEnded);
      })
      .catch(() => {
        if (requestId === playbackRequestId) {
          speakBrowserArabicFallback(letter, baris, includeKeyword, notifyEnded);
        }
      });
  };

  audio.play().catch(() => {
    if (requestId === playbackRequestId) {
      speakBrowserArabicFallback(letter, baris, includeKeyword, notifyEnded);
    }
  });
}

function speakMalaySentenceFallback(
  sentence: string,
  onComplete: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    globalThis.setTimeout(onComplete, 800);
    return;
  }
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const msVoice = pickVoice(voices, ['ms-MY', 'ms', 'id-ID']);
  if (!msVoice) {
    globalThis.setTimeout(onComplete, 800);
    return;
  }
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onComplete();
  };
  const u = new SpeechSynthesisUtterance(sentence);
  u.voice = msVoice;
  u.lang = msVoice.lang;
  u.rate = 0.95;
  u.onend = finish;
  u.onerror = finish;
  synth.speak(u);
  globalThis.setTimeout(finish, 6500);
}

export function speakMalayInstructionPrompt(
  options: { muted?: boolean; onEnded?: () => void } = {}
): void {
  if (typeof window === 'undefined') return;

  const requestId = ++playbackRequestId;
  stopActiveSpeech();

  let endedCalled = false;
  const notifyEnded = () => {
    if (endedCalled || requestId !== playbackRequestId) return;
    endedCalled = true;
    options.onEnded?.();
  };

  if (options.muted) {
    window.setTimeout(notifyEnded, 750);
    return;
  }

  const sentence = 'Sila ikuti sebutan bunyi yang betul ini sebanyak lima kali.';
  const rawUrl = getPromptAudioUrl('ikuti_lima_kali');
  const src = audioBlobUrlCache.get(rawUrl) || rawUrl;

  window.setTimeout(notifyEnded, 7500);

  const audio = new Audio(src);
  currentAudioElement = audio;

  audio.onended = () => {
    if (currentAudioElement === audio) {
      currentAudioElement = null;
    }
    notifyEnded();
  };

  audio.onerror = () => {
    if (currentAudioElement === audio) {
      currentAudioElement = null;
    }
    if (requestId === playbackRequestId) {
      speakMalaySentenceFallback(sentence, notifyEnded);
    }
  };

  audio.play().catch(() => {
    if (requestId === playbackRequestId) {
      speakMalaySentenceFallback(sentence, notifyEnded);
    }
  });
}

export function playBetulChime(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.06);

    gain.gain.setValueAtTime(0.001, now + idx * 0.06);
    gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.06 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.06);
    osc.stop(now + idx * 0.06 + 0.24);
  });
}

export function playSalahTone(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(310, now);
  osc.frequency.exponentialRampToValueAtTime(195, now + 0.24);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.28);
}

export function playTickSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.05, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

export function playStageCompleteFanfare(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + idx * 0.09;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.15, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.4);
  });
}
