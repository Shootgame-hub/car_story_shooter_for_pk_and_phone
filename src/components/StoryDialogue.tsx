import { useEffect, useState } from 'react';
import { ChevronRight, Radio, SkipForward } from 'lucide-react';
import { STORY_CHARACTERS } from '../game/catalog';
import type { StoryDialogueLine, StorySpeakerId } from '../game/types';

export function CharacterPortrait({
  speakerId,
  size = 72,
  className = '',
}: {
  speakerId: StorySpeakerId;
  size?: number;
  className?: string;
}) {
  const ch = STORY_CHARACTERS[speakerId];
  return (
    <div
      className={`rounded-xl border flex items-center justify-center shrink-0 overflow-hidden ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: ch.bgColor,
        borderColor: ch.accentColor,
      }}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
        {/* Subtle tactical corner grid */}
        <line x1="0" y1="52" x2="64" y2="52" stroke={ch.accentColor} strokeOpacity="0.18" strokeWidth="1" />
        <line x1="0" y1="12" x2="64" y2="12" stroke={ch.accentColor} strokeOpacity="0.12" strokeWidth="1" />

        {speakerId === 'voron' && (
          <g>
            {/* Shoulders & uniform */}
            <path d="M10 64 L16 45 L48 45 L54 64 Z" fill="#3a3324" />
            <path d="M26 45 L32 54 L38 45 Z" fill="#fbbf24" />
            {/* Neck & head */}
            <rect x="26" y="37" width="12" height="10" rx="2" fill="#c99b76" />
            <rect x="20" y="18" width="24" height="24" rx="8" fill="#dfb18b" />
            {/* Beard / stubble */}
            <path d="M20 33 C20 42 44 42 44 33 L44 36 C44 44 20 44 20 36 Z" fill="#3d352e" />
            {/* Officer cap */}
            <path d="M16 21 L22 10 L42 10 L48 21 Z" fill="#2d2922" />
            <rect x="17" y="19" width="30" height="4" rx="1" fill="#1b1814" />
            <circle cx="32" cy="15" r="2.2" fill="#fbbf24" />
            {/* Eyes */}
            <rect x="25" y="27" width="4" height="2.5" rx="1" fill="#1b1814" />
            <rect x="35" y="27" width="4" height="2.5" rx="1" fill="#1b1814" />
            {/* Radio headset mic */}
            <path d="M19 26 L19 36 L27 37" stroke="#9ca3af" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="27.5" cy="37" r="2" fill="#fbbf24" />
          </g>
        )}

        {speakerId === 'iskra' && (
          <g>
            {/* Engineer jacket */}
            <path d="M12 64 L18 45 L46 45 L52 64 Z" fill="#1d3549" />
            <rect x="27" y="45" width="10" height="19" fill="#0f172a" />
            <line x1="32" y1="46" x2="32" y2="64" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Neck & head */}
            <rect x="27" y="37" width="10" height="10" rx="2" fill="#d9b296" />
            <path d="M18 27 C18 14 46 14 46 27 L46 36 C46 43 18 43 18 36 Z" fill="#7c2d12" />
            <rect x="21" y="20" width="22" height="22" rx="8" fill="#eac4a8" />
            {/* Tech goggles on forehead */}
            <rect x="19" y="16" width="26" height="6" rx="2" fill="#1e293b" />
            <circle cx="26" cy="19" r="3.6" fill="#38bdf8" />
            <circle cx="38" cy="19" r="3.6" fill="#38bdf8" />
            <circle cx="25" cy="18" r="1.2" fill="#e0f2fe" />
            <circle cx="37" cy="18" r="1.2" fill="#e0f2fe" />
            {/* Eyes & smile */}
            <rect x="25" y="28" width="3.5" height="2.8" rx="1" fill="#0f172a" />
            <rect x="35.5" y="28" width="3.5" height="2.8" rx="1" fill="#0f172a" />
            <path d="M28 35 Q32 38 36 35" stroke="#7c2d12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            {/* Headset */}
            <rect x="16" y="26" width="4" height="9" rx="1.5" fill="#38bdf8" />
          </g>
        )}

        {speakerId === 'hrom' && (
          <g>
            {/* Heavy armor */}
            <path d="M8 64 L14 43 L50 43 L56 64 Z" fill="#1f3a30" />
            <rect x="16" y="45" width="11" height="10" rx="2" fill="#34d399" fillOpacity="0.25" />
            <rect x="37" y="45" width="11" height="10" rx="2" fill="#34d399" fillOpacity="0.25" />
            {/* Neck & head */}
            <rect x="26" y="36" width="12" height="10" rx="2" fill="#c29572" />
            <rect x="20" y="18" width="24" height="23" rx="6" fill="#d4a57e" />
            {/* Helmet */}
            <path d="M16 26 C16 12 48 12 48 26 L46 29 L18 29 Z" fill="#1c3029" />
            <path d="M20 22 L44 22" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
            {/* Tactical visor */}
            <rect x="22" y="27" width="20" height="5" rx="2" fill="#0f172a" />
            <line x1="25" y1="29.5" x2="39" y2="29.5" stroke="#34d399" strokeWidth="1.6" strokeLinecap="round" />
            {/* Jawline & scar */}
            <path d="M27 36 L37 36" stroke="#85583a" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="39" y1="32" x2="41" y2="37" stroke="#b91c1c" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        )}

        {speakerId === 'mrak' && (
          <g>
            {/* Spiked raider armor */}
            <path d="M8 64 L14 44 L50 44 L56 64 Z" fill="#2c1618" />
            <path d="M10 47 L16 38 L22 45 Z" fill="#9ca3af" />
            <path d="M54 47 L48 38 L42 45 Z" fill="#9ca3af" />
            {/* Head */}
            <rect x="19" y="17" width="26" height="26" rx="7" fill="#52525b" />
            {/* Dark gas-mask */}
            <path d="M19 29 L45 29 L42 43 L22 43 Z" fill="#18181b" />
            <circle cx="26" cy="36" r="4" fill="#3f3f46" />
            <circle cx="38" cy="36" r="4" fill="#3f3f46" />
            <circle cx="26" cy="36" r="1.8" fill="#ef4444" />
            <circle cx="38" cy="36" r="1.8" fill="#ef4444" />
            {/* Glowing red goggles */}
            <rect x="21" y="21" width="9" height="6" rx="2" fill="#ef4444" />
            <rect x="34" y="21" width="9" height="6" rx="2" fill="#ef4444" />
            <line x1="23" y1="22.5" x2="28" y2="22.5" stroke="#fecaca" strokeWidth="1.2" />
            <line x1="36" y1="22.5" x2="41" y2="22.5" stroke="#fecaca" strokeWidth="1.2" />
          </g>
        )}

        {speakerId === 'chancellor' && (
          <g>
            {/* Regal steel cloak */}
            <path d="M6 64 L12 40 L52 40 L58 64 Z" fill="#231730" />
            <path d="M18 40 L32 54 L46 40 Z" fill="#c084fc" fillOpacity="0.28" />
            {/* Armored crown helmet */}
            <path d="M18 42 L18 22 L24 12 L32 17 L40 12 L46 22 L46 42 L32 47 Z" fill="#1f1b24" stroke="#a855f7" strokeWidth="1.4" />
            {/* Glowing visor slit */}
            <path d="M22 27 L32 30 L42 27 L42 30.5 L32 33 L22 30.5 Z" fill="#c084fc" />
            <path d="M25 28.5 L32 30.7 L39 28.5" stroke="#f3e8ff" strokeWidth="1.1" fill="none" />
            {/* Core crest */}
            <polygon points="32,19 35,23 32,26 29,23" fill="#e879f9" />
            {/* Grille */}
            <line x1="27" y1="36" x2="37" y2="36" stroke="#a855f7" strokeWidth="1.3" />
            <line x1="29" y1="39.5" x2="35" y2="39.5" stroke="#a855f7" strokeWidth="1.3" />
          </g>
        )}
      </svg>
    </div>
  );
}

interface StoryBriefingOverlayProps {
  chapterNumber: number;
  levelInChapter: number;
  title: string;
  location: string;
  lines: StoryDialogueLine[];
  index: number;
  isMiniBoss?: boolean;
  isChapterBoss?: boolean;
  onAdvance: () => void;
  onSkip: () => void;
}

export function StoryBriefingOverlay({
  chapterNumber,
  levelInChapter,
  title,
  location,
  lines,
  index,
  isMiniBoss,
  isChapterBoss,
  onAdvance,
  onSkip,
}: StoryBriefingOverlayProps) {
  const safeIndex = Math.max(0, Math.min(lines.length - 1, index));
  const current = lines[safeIndex];
  const speaker = current ? STORY_CHARACTERS[current.speakerId] : STORY_CHARACTERS.voron;
  const fullText = current?.text ?? '';
  const [typedLen, setTypedLen] = useState(0);

  useEffect(() => {
    setTypedLen(0);
    if (!fullText) return;
    const stepMs = 16;
    const id = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 2;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [safeIndex, fullText]);

  if (!current) return null;

  const isTyping = typedLen < fullText.length;
  const isLast = safeIndex >= lines.length - 1;

  const handlePrimaryClick = () => {
    if (isTyping) {
      setTypedLen(fullText.length);
      return;
    }
    onAdvance();
  };

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center p-4 sm:p-6 bg-[#0d1014]/55 backdrop-blur-[2px]">
      <div
        className="w-full max-w-3xl rounded-2xl border bg-[#161a1f]/96 shadow-2xl overflow-hidden"
        style={{ borderColor: speaker.accentColor }}
      >
        {/* Top mission header */}
        <div className="px-4 py-2 border-b border-[#2d333a] bg-[#111519] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Radio className="w-3.5 h-3.5 shrink-0" style={{ color: speaker.accentColor }} />
            <span className="font-mono text-[#9ca3af] shrink-0">
              Р{chapterNumber} · Рівень {levelInChapter}/12
            </span>
            <span className="text-[#4b5563]">·</span>
            <span className="font-semibold text-[#f4f6f8] truncate">{title}</span>
            <span className="hidden sm:inline text-[#6b7280] truncate">({location})</span>
            {isChapterBoss && (
              <span className="font-mono text-[10.5px] font-semibold text-[#f87171] shrink-0">
                ФІНАЛЬНИЙ БОС
              </span>
            )}
            {isMiniBoss && !isChapterBoss && (
              <span className="font-mono text-[10.5px] font-semibold text-[#fb923c] shrink-0">
                МІНІ-БОС
              </span>
            )}
          </div>
          <span className="font-mono text-[#9ca3af] shrink-0 tabular-nums">
            {safeIndex + 1}/{lines.length}
          </span>
        </div>

        {/* Main dialogue body */}
        <div className="p-4 sm:p-5 flex items-start gap-4">
          <CharacterPortrait speakerId={current.speakerId} size={76} />

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span
                className="font-display text-lg sm:text-xl font-bold leading-tight"
                style={{ color: speaker.accentColor }}
              >
                {speaker.name}
              </span>
              <span className="text-xs text-[#9ca3af]">
                {speaker.role}
                {speaker.faction === 'enemy' ? ' · Противник' : ''}
              </span>
            </div>

            <p className="text-sm sm:text-base text-[#f1f5f9] leading-relaxed min-h-[48px]">
              {fullText.slice(0, typedLen)}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="px-4 py-3 border-t border-[#2d333a] bg-[#12161b] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onSkip}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#9ca3af] hover:text-white border border-[#2f363e] hover:border-[#4b5563] transition-colors"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Пропустити</span>
          </button>

          <button
            type="button"
            onClick={handlePrimaryClick}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl font-display text-base sm:text-lg font-bold tracking-wide text-[#14171a] transition-all"
            style={{ backgroundColor: speaker.accentColor }}
          >
            <span>{isTyping ? 'Показати все' : isLast ? 'У бій' : 'Далі'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function StoryRadioToast({ line }: { line: StoryDialogueLine }) {
  const speaker = STORY_CHARACTERS[line.speakerId];
  return (
    <div
      className="mx-auto mt-1 max-w-lg rounded-xl border bg-[#14181d]/94 px-3 py-2 flex items-center gap-3 shadow-xl backdrop-blur-sm"
      style={{ borderColor: speaker.accentColor }}
    >
      <CharacterPortrait speakerId={line.speakerId} size={42} />
      <div className="min-w-0 text-left">
        <div className="text-[11px] font-bold leading-tight" style={{ color: speaker.accentColor }}>
          {speaker.name}
        </div>
        <div className="text-xs text-[#f1f5f9] leading-snug">{line.text}</div>
      </div>
    </div>
  );
}
