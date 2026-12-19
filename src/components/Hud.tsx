import { useRef, useState } from 'react';
import { Crosshair, Flame, Pause, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { DIFFICULTIES } from '../game/catalog';
import type { HudSnapshot, SkillId, WeaponId } from '../game/types';
import { SkillIcon, WeaponSilhouette } from './Icons';
import { StoryRadioToast } from './StoryDialogue';

interface HudProps {
  hud: HudSnapshot;
  onSelectWeapon: (id: WeaponId) => void;
  onTriggerSkill: (id: SkillId) => void;
  onTriggerUniqueSkill: () => void;
  onReloadWeapon: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleAutoFire: () => void;
  onTouchMoveVector: (dx: number, dy: number) => void;
  onTouchFiring: (active: boolean) => void;
}

export function Hud({
  hud,
  onSelectWeapon,
  onTriggerSkill,
  onTriggerUniqueSkill,
  onReloadWeapon,
  onTogglePause,
  onToggleMute,
  onToggleAutoFire,
  onTouchMoveVector,
  onTouchFiring,
}: HudProps) {
  const isPhone = hud.deviceMode === 'phone';
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const xpPct = Math.max(0, Math.min(100, (hud.xp / Math.max(1, hud.xpToNext)) * 100));
  const lowHp = hpPct <= 30;
  const diffDef = DIFFICULTIES[hud.difficulty] ?? DIFFICULTIES.normal;
  const ammoPct = Math.max(0, Math.min(100, (hud.ammo / Math.max(1, hud.maxAmmo)) * 100));
  const unlockedWeapons = hud.weapons.filter((w) => w.unlocked);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-10 flex flex-col justify-between ${
        isPhone ? 'p-2 pb-2.5' : 'p-3 sm:p-4'
      }`}
    >
      {/* Top Bar */}
      <div className="flex flex-col gap-1.5">
        {isPhone ? (
          <div className="flex flex-col gap-1.5">
            {/* Phone top compact row: bars + utility controls */}
            <div className="flex items-start justify-between gap-2">
              <div className="pointer-events-auto flex-1 min-w-0 bg-[#161a1e]/90 border border-[#343b43] rounded-xl px-2.5 py-2 backdrop-blur-sm space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                  <span className={lowHp ? 'text-[#f87171] font-bold' : 'text-[#d1d5db]'}>
                    Броня {lowHp ? '·!' : ''}
                  </span>
                  <span className="font-mono tabular-nums text-[#f3f4f6]">
                    {hud.hp}/{hud.maxHp}
                  </span>
                </div>
                <div className="h-2 rounded bg-[#272c33] overflow-hidden">
                  <div
                    className="h-full transition-all duration-150 ease-out"
                    style={{
                      width: `${hpPct}%`,
                      backgroundColor: lowHp ? '#ef4444' : hpPct <= 60 ? '#f59e0b' : '#10b981',
                    }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <div>
                    <div className="flex items-center justify-between text-[10px] tabular-nums">
                      <span className="text-[#fbbf24] font-semibold">Рів. {hud.level}</span>
                      <span className="font-mono text-[#9ca3af]">{Math.round(xpPct)}%</span>
                    </div>
                    <div className="h-1.5 rounded bg-[#272c33] overflow-hidden mt-0.5">
                      <div className="h-full bg-[#f59e0b]" style={{ width: `${xpPct}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[10px] tabular-nums">
                      <span className={hud.reloading ? 'text-[#fbbf24] font-semibold' : 'text-[#cbd5e1]'}>
                        {hud.reloading ? 'Перез.' : 'Патрони'}
                      </span>
                      <span className="font-mono text-[#f3f4f6]">
                        {hud.reloading ? `${Math.round(hud.reloadProgress * 100)}%` : `${hud.ammo}/${hud.maxAmmo}`}
                      </span>
                    </div>
                    <div className="h-1.5 rounded bg-[#272c33] overflow-hidden mt-0.5">
                      <div
                        className="h-full"
                        style={{
                          width: `${hud.reloading ? hud.reloadProgress * 100 : ammoPct}%`,
                          backgroundColor: hud.reloading
                            ? '#fbbf24'
                            : hud.ammo <= Math.max(2, hud.maxAmmo * 0.25)
                            ? '#ef4444'
                            : '#38bdf8',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onToggleAutoFire}
                  className={`h-11 w-11 rounded-xl border flex items-center justify-center transition-colors touch-none ${
                    hud.autoFire
                      ? 'bg-[#f59e0b] text-[#14171a] border-[#f59e0b]'
                      : 'bg-[#161a1e]/90 text-[#d1d5db] border-[#343b43]'
                  }`}
                  aria-label="Авто-вогонь"
                  title="Авто-вогонь"
                >
                  <Crosshair className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="h-11 w-11 rounded-xl border border-[#343b43] bg-[#161a1e]/90 text-[#d1d5db] flex items-center justify-center touch-none"
                  aria-label={hud.muted ? 'Увімкнути звук' : 'Вимкнути звук'}
                >
                  {hud.muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="h-11 w-11 rounded-xl border border-[#343b43] bg-[#161a1e]/90 text-[#d1d5db] flex items-center justify-center touch-none"
                  aria-label="Пауза"
                >
                  <Pause className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Phone telemetry strip */}
            <div className="mx-auto bg-[#161a1e]/90 border border-[#343b43] rounded-lg px-3 py-1 flex items-center gap-3 text-xs tabular-nums">
              {hud.mode === 'duel' ? (
                <>
                  <span className="font-bold" style={{ color: diffDef.accentColor }}>
                    Дуель · {diffDef.name}
                  </span>
                  <span className="font-mono text-[#f4f6f8]">
                    {Math.floor(hud.elapsedSec / 60)}:{String(hud.elapsedSec % 60).padStart(2, '0')}
                  </span>
                  {hud.duel && <span className="font-mono text-[#34d399]">+{hud.duel.rewardCredits} кр.</span>}
                </>
              ) : hud.mode === 'story' && hud.story ? (
                <>
                  <span className="font-bold text-[#38bdf8]">
                    Р{hud.story.chapterNumber}·{hud.story.levelInChapter}/12
                  </span>
                  <span className="font-mono text-[#fbbf24]">
                    {hud.story.objectiveType === 'boss'
                      ? hud.boss?.kind === 'miniboss'
                        ? 'МІНІ-БОС'
                        : 'БОС'
                      : `${Math.min(hud.story.progress, hud.story.target)}/${hud.story.target}`}
                  </span>
                  <span className="font-mono text-[#34d399]">+{hud.runCredits} кр.</span>
                </>
              ) : (
                <>
                  <span className="font-mono text-[#f4f6f8]">{hud.score}</span>
                  <span className="font-semibold text-[#fbbf24]">Хв. {hud.wave}</span>
                  <span className="font-mono text-[#34d399]">+{hud.runCredits} кр.</span>
                </>
              )}
              {hud.combo >= 3 && hud.mode !== 'duel' && (
                <span className="font-mono font-bold text-[#fb923c]">x{hud.combo}</span>
              )}
              {hud.runCores > 0 && <span className="font-mono text-[#d8b4fe]">+{hud.runCores}я</span>}
              {hud.runParts > 0 && <span className="font-mono text-[#fdba74]">+{hud.runParts}д</span>}
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3 flex-wrap">
            {/* Left: HP, XP & Ammo meters */}
            <div className="pointer-events-auto bg-[#161a1e]/88 border border-[#343b43] rounded-xl px-3.5 py-2.5 backdrop-blur-sm min-w-[235px] sm:min-w-[275px] space-y-2">
              {/* HP */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className={lowHp ? 'text-[#f87171]' : 'text-[#d1d5db]'}>
                    Броня {lowHp ? '· КРИТИЧНО' : ''}
                  </span>
                  <span className="font-mono tabular-nums text-[#f3f4f6]">
                    {hud.hp}/{hud.maxHp}
                  </span>
                </div>
                <div className="h-2.5 rounded-md bg-[#272c33] overflow-hidden">
                  <div
                    className="h-full transition-all duration-150 ease-out"
                    style={{
                      width: `${hpPct}%`,
                      backgroundColor: lowHp ? '#ef4444' : hpPct <= 60 ? '#f59e0b' : '#10b981',
                    }}
                  />
                </div>
              </div>

              {/* XP */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#fbbf24] font-semibold">Рівень {hud.level}</span>
                  <span className="font-mono tabular-nums text-[#9ca3af]">
                    {hud.xp}/{hud.xpToNext} досвіду
                  </span>
                </div>
                <div className="h-1.5 rounded-md bg-[#272c33] overflow-hidden">
                  <div
                    className="h-full bg-[#f59e0b] transition-all duration-150 ease-out"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
              </div>

              {/* Magazine / Reload bar */}
              <div className="pt-1 border-t border-[#262b32] flex items-center gap-2">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-[11px] tabular-nums">
                    <span className={hud.reloading ? 'text-[#fbbf24] font-semibold' : 'text-[#cbd5e1]'}>
                      {hud.reloading ? 'ПЕРЕЗАРЯДКА...' : 'Патрони'}
                    </span>
                    <span className="font-mono text-[#f3f4f6]">
                      {hud.reloading ? `${Math.round(hud.reloadProgress * 100)}%` : `${hud.ammo}/${hud.maxAmmo}`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-md bg-[#272c33] overflow-hidden">
                    <div
                      className="h-full transition-all duration-75"
                      style={{
                        width: `${hud.reloading ? hud.reloadProgress * 100 : ammoPct}%`,
                        backgroundColor: hud.reloading
                          ? '#fbbf24'
                          : hud.ammo <= Math.max(2, hud.maxAmmo * 0.25)
                          ? '#ef4444'
                          : '#38bdf8',
                      }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onReloadWeapon}
                  title="Перезарядка (клавіша G)"
                  className="h-7 px-2 rounded-lg border border-[#343b43] bg-[#1f242a] hover:border-[#fbbf24] text-[10px] font-mono text-[#cbd5e1] hover:text-white flex items-center gap-1 shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>G</span>
                </button>
              </div>
            </div>

            {/* Center: Mode telemetry */}
            <div className="bg-[#161a1e]/88 border border-[#343b43] rounded-xl px-4 py-2 backdrop-blur-sm flex items-center gap-4 sm:gap-5 tabular-nums">
              {hud.mode === 'duel' ? (
                <>
                  <div className="text-center">
                    <div className="text-[11px] text-[#fca5a5]">Дуель</div>
                    <div className="font-display text-lg font-bold leading-tight" style={{ color: diffDef.accentColor }}>
                      {diffDef.name}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="text-center">
                    <div className="text-[11px] text-[#9ca3af]">Час</div>
                    <div className="font-display text-xl font-bold text-[#f4f6f8] leading-tight">
                      {Math.floor(hud.elapsedSec / 60)}:{String(hud.elapsedSec % 60).padStart(2, '0')}
                    </div>
                  </div>
                  {hud.duel && (
                    <>
                      <div className="h-7 w-px bg-[#2f353c]" />
                      <div className="text-center">
                        <div className="text-[11px] text-[#6ee7b7]">Приз</div>
                        <div className="font-display text-xl font-bold text-[#34d399] leading-tight">
                          +{hud.duel.rewardCredits} кр.
                        </div>
                      </div>
                    </>
                  )}
                </>
              ) : hud.mode === 'story' && hud.story ? (
                <>
                  <div className="text-center">
                    <div className="text-[11px] text-[#7dd3fc]">Розділ {hud.story.chapterNumber}</div>
                    <div className="font-display text-xl font-bold text-[#38bdf8] leading-tight">
                      {hud.story.levelInChapter}/12
                    </div>
                  </div>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="text-center">
                    <div className="text-[11px] text-[#9ca3af]">
                      {hud.story.objectiveType === 'boss' ? 'Ціль' : 'Знищено'}
                    </div>
                    <div className="font-display text-xl font-bold text-[#fbbf24] leading-tight">
                      {hud.story.objectiveType === 'boss'
                        ? hud.boss?.kind === 'miniboss'
                          ? 'МІНІ-БОС'
                          : 'БОС'
                        : `${Math.min(hud.story.progress, hud.story.target)}/${hud.story.target}`}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="text-center">
                    <div className="text-[11px] text-[#9ca3af]">Складність</div>
                    <div className="font-display text-base font-bold leading-tight" style={{ color: diffDef.accentColor }}>
                      {diffDef.name}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="text-center">
                    <div className="text-[11px] text-[#6ee7b7]">Кредити</div>
                    <div className="font-display text-xl font-bold text-[#34d399] leading-tight">
                      +{hud.runCredits}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-center">
                    <div className="text-[11px] text-[#9ca3af]">Рахунок</div>
                    <div className="font-display text-xl font-bold text-[#f4f6f8] leading-tight">
                      {hud.score}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="text-center">
                    <div className="text-[11px] text-[#9ca3af]">Хвиля</div>
                    <div className="font-display text-xl font-bold text-[#fbbf24] leading-tight">
                      {hud.wave}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="text-center">
                    <div className="text-[11px] text-[#9ca3af]">Складність</div>
                    <div className="font-display text-base font-bold leading-tight" style={{ color: diffDef.accentColor }}>
                      {diffDef.name}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="text-center">
                    <div className="text-[11px] text-[#6ee7b7]">Кредити</div>
                    <div className="font-display text-xl font-bold text-[#34d399] leading-tight">
                      +{hud.runCredits}
                    </div>
                  </div>
                </>
              )}
              {hud.combo >= 3 && hud.mode !== 'duel' && (
                <>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="text-center">
                    <div className="text-[11px] text-[#fb923c]">Серія</div>
                    <div className="font-display text-xl font-bold text-[#fb923c] leading-tight">
                      x{hud.combo}
                    </div>
                  </div>
                </>
              )}
              {(hud.runCores > 0 || hud.runParts > 0) && (
                <>
                  <div className="h-7 w-px bg-[#2f353c]" />
                  <div className="flex items-center gap-2.5 text-center">
                    {hud.runCores > 0 && (
                      <div>
                        <div className="text-[10.5px] text-[#c084fc]">Ядра</div>
                        <div className="font-display text-lg font-bold text-[#d8b4fe] leading-tight">
                          +{hud.runCores}
                        </div>
                      </div>
                    )}
                    {hud.runParts > 0 && (
                      <div>
                        <div className="text-[10.5px] text-[#fb923c]">Деталі</div>
                        <div className="font-display text-lg font-bold text-[#fdba74] leading-tight">
                          +{hud.runParts}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Right: Utility buttons */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleAutoFire}
                className={`h-10 px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  hud.autoFire
                    ? 'bg-[#f59e0b] text-[#14171a] border-[#f59e0b]'
                    : 'bg-[#161a1e]/88 text-[#d1d5db] border-[#343b43] hover:border-[#4b5563] hover:text-white'
                }`}
                title="Авто-вогонь (клавіша F)"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Авто-вогонь</span>
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                className="h-10 w-10 rounded-xl border border-[#343b43] bg-[#161a1e]/88 text-[#d1d5db] hover:text-white hover:border-[#4b5563] flex items-center justify-center transition-colors shrink-0"
                aria-label={hud.muted ? 'Увімкнути звук' : 'Вимкнути звук'}
                title={hud.muted ? 'Увімкнути звук' : 'Вимкнути звук'}
              >
                {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={onTogglePause}
                className="h-10 w-10 rounded-xl border border-[#343b43] bg-[#161a1e]/88 text-[#d1d5db] hover:text-white hover:border-[#4b5563] flex items-center justify-center transition-colors shrink-0"
                aria-label="Пауза"
                title="Пауза (Esc / P)"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Achievement Toast */}
        {hud.toastText && (
          <div className="mx-auto mt-1 bg-[#13221c]/95 border border-[#10b981] rounded-xl px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#6ee7b7] shadow-xl">
            {hud.toastText}
          </div>
        )}

        {/* Duel Rival Bot HP bar */}
        {hud.duel && (
          <div className="mx-auto w-full max-w-lg bg-[#161a1e]/92 border border-[#b91c1c] rounded-xl px-3.5 py-2 backdrop-blur-sm">
            <div className="flex items-center justify-between text-xs mb-1 gap-2">
              <span className="font-display text-sm tracking-wide text-[#fca5a5] font-bold truncate">
                {hud.duel.botName} · {hud.duel.botVehicleName} ({hud.duel.botWeaponName})
              </span>
              <span className="font-mono tabular-nums text-[#f3f4f6] shrink-0">
                {hud.duel.botHp}/{hud.duel.botMaxHp}
                {hud.duel.botShield > 0 && <span className="text-[#38bdf8]"> +{hud.duel.botShield}</span>}
              </span>
            </div>
            <div className="h-2.5 rounded bg-[#2c1517] overflow-hidden">
              <div
                className="h-full bg-[#ef4444] transition-all duration-100"
                style={{ width: `${Math.max(0, Math.min(100, (hud.duel.botHp / Math.max(1, hud.duel.botMaxHp)) * 100))}%` }}
              />
            </div>
          </div>
        )}

        {/* Boss / Mini-boss HP bar */}
        {hud.boss && (
          <div
            className={`mx-auto w-full max-w-lg bg-[#161a1e]/92 rounded-xl px-3.5 py-2 backdrop-blur-sm border ${
              hud.boss.kind === 'miniboss' ? 'border-[#f97316]' : 'border-[#b91c1c]'
            }`}
          >
            <div className="flex items-center justify-between text-xs mb-1 gap-2">
              <span
                className={`font-display text-sm tracking-wide font-bold truncate ${
                  hud.boss.kind === 'miniboss' ? 'text-[#fdba74]' : 'text-[#fca5a5]'
                }`}
              >
                {hud.boss.kind === 'miniboss' ? 'МІНІ-БОС · ' : 'БОС · '}
                {hud.boss.name}
              </span>
              <span className="font-mono tabular-nums text-[#f3f4f6] shrink-0">
                {hud.boss.hp}/{hud.boss.maxHp}
              </span>
            </div>
            <div className="h-2.5 rounded bg-[#2c1517] overflow-hidden">
              <div
                className="h-full transition-all duration-100"
                style={{
                  backgroundColor: hud.boss.kind === 'miniboss' ? '#f97316' : '#ef4444',
                  width: `${Math.max(0, Math.min(100, (hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Boss / Mini-boss speaking radio line */}
        {hud.bossRadioLine && !hud.briefingActive && (
          <StoryRadioToast line={hud.bossRadioLine} />
        )}

        {/* Story radio dispatch */}
        {hud.story?.dispatchText && !hud.bossRadioLine && !hud.briefingActive && (
          <div className="mx-auto mt-1 max-w-xl bg-[#111820]/90 border border-[#0284c7]/70 rounded-xl px-4 py-2 text-xs sm:text-sm text-[#e0f2fe] text-center shadow-lg">
            {hud.story.dispatchText}
          </div>
        )}

        {/* Wave announcement */}
        {hud.waveBannerText &&
          !hud.boss &&
          !hud.duel &&
          !hud.story?.dispatchText &&
          !hud.toastText &&
          !hud.bossRadioLine &&
          !hud.briefingActive && (
            <div className="mx-auto mt-1 bg-[#161a1e]/88 border border-[#f59e0b]/60 rounded-lg px-4 py-1 text-xs sm:text-sm font-display font-semibold tracking-wide text-[#fbbf24]">
              {hud.waveBannerText}
            </div>
          )}
      </div>

      {/* Bottom area */}
      {isPhone ? (
        <div className="flex flex-col gap-2">
          {/* Scrollable weapons strip sitting cleanly above thumb zone */}
          {unlockedWeapons.length > 1 && (
            <div className="pointer-events-auto mx-auto max-w-full overflow-x-auto flex items-center gap-1.5 bg-[#161a1e]/88 border border-[#343b43] rounded-xl p-1.5 backdrop-blur-sm">
              {unlockedWeapons.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectWeapon(w.id)}
                  className={`relative overflow-hidden flex flex-col items-center justify-center rounded-lg px-2.5 py-1.5 min-w-[60px] min-h-[44px] border transition-colors shrink-0 touch-none ${
                    w.active
                      ? 'bg-[#262d35] border-[#f59e0b] text-white'
                      : 'bg-[#1c2127] border-[#2e343c] text-[#b9c1ca]'
                  }`}
                >
                  {w.reloading && (
                    <div
                      className="absolute inset-x-0 bottom-0 bg-[#fbbf24]/25 pointer-events-none"
                      style={{ height: `${Math.round(w.reloadProgress * 100)}%` }}
                    />
                  )}
                  <span className="relative z-10 font-mono text-[9px] leading-none text-[#cbd5e1] self-end tabular-nums">
                    {w.ammo}
                  </span>
                  <WeaponSilhouette
                    id={w.id}
                    className="relative z-10 w-8 h-3.5 my-0.5"
                    color={w.active ? w.color : '#cbd5e1'}
                  />
                  <span className="relative z-10 text-[10px] font-medium whitespace-nowrap leading-none max-w-[54px] truncate">
                    {w.shortName}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Left Joystick + Right Touch Action Pad */}
          <div className="flex items-end justify-between gap-2">
            <VirtualJoystick onVector={onTouchMoveVector} />

            <div className="pointer-events-auto flex items-end gap-2">
              {/* Skills & Reload column */}
              <div className="flex flex-col items-end gap-1.5">
                {/* Skills row */}
                <div className="flex items-center gap-1.5 bg-[#161a1e]/90 border border-[#343b43] rounded-xl p-1.5 backdrop-blur-sm">
                  {hud.uniqueSkill && (
                    <button
                      type="button"
                      disabled={hud.uniqueSkill.kind === 'passive'}
                      onClick={onTriggerUniqueSkill}
                      className={`relative overflow-hidden flex flex-col items-center justify-center rounded-lg min-w-[46px] h-[46px] px-1.5 border touch-none ${
                        hud.uniqueSkill.kind === 'passive'
                          ? 'bg-[#1a2229] border-[#2d4557] text-[#e5e7eb]'
                          : hud.uniqueSkill.activeLeft > 0
                          ? 'bg-[#262d35] text-white'
                          : hud.uniqueSkill.cooldownLeft > 0
                          ? 'bg-[#171b20] border-[#282e35] text-[#6b7280]'
                          : 'bg-[#1c2127] border-[#4b5563] text-[#f3f4f6]'
                      }`}
                      style={{
                        borderColor:
                          hud.uniqueSkill.activeLeft > 0 ||
                          (hud.uniqueSkill.kind === 'active' && hud.uniqueSkill.cooldownLeft <= 0)
                            ? hud.uniqueSkill.color
                            : undefined,
                      }}
                      aria-label={hud.uniqueSkill.name}
                    >
                      {hud.uniqueSkill.kind === 'active' && hud.uniqueSkill.cooldownLeft > 0 && (
                        <div
                          className="absolute inset-x-0 bottom-0 bg-[#0d1013]/80 pointer-events-none"
                          style={{
                            height: `${Math.min(
                              100,
                              (hud.uniqueSkill.cooldownLeft / Math.max(0.1, hud.uniqueSkill.maxCooldown)) * 100
                            )}%`,
                          }}
                        />
                      )}
                      <Sparkles className="relative z-10 w-4 h-4" style={{ color: hud.uniqueSkill.color }} />
                      <span className="relative z-10 text-[9px] font-medium leading-none mt-1 tabular-nums max-w-[42px] truncate">
                        {hud.uniqueSkill.kind === 'active' && hud.uniqueSkill.cooldownLeft > 0
                          ? `${hud.uniqueSkill.cooldownLeft.toFixed(0)}с`
                          : 'Унік.'}
                      </span>
                    </button>
                  )}

                  {hud.skills.map((sk) => {
                    const onCd = sk.cooldownLeft > 0;
                    const cdPct = onCd
                      ? Math.min(100, (sk.cooldownLeft / Math.max(0.1, sk.maxCooldown)) * 100)
                      : 0;
                    const isActive = sk.activeLeft > 0;
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => onTriggerSkill(sk.id)}
                        className={`relative overflow-hidden flex flex-col items-center justify-center rounded-lg min-w-[46px] h-[46px] px-1 border touch-none ${
                          isActive
                            ? 'bg-[#262d35] text-white'
                            : onCd
                            ? 'bg-[#171b20] border-[#282e35] text-[#6b7280]'
                            : 'bg-[#1c2127] border-[#343b43] text-[#e5e7eb]'
                        }`}
                        style={{ borderColor: isActive ? sk.color : undefined }}
                        aria-label={sk.name}
                      >
                        {onCd && (
                          <div
                            className="absolute inset-x-0 bottom-0 bg-[#0d1013]/80 pointer-events-none"
                            style={{ height: `${cdPct}%` }}
                          />
                        )}
                        <div className="relative z-10" style={{ color: onCd ? '#6b7280' : sk.color }}>
                          <SkillIcon id={sk.id} className="w-4 h-4" />
                        </div>
                        <span className="relative z-10 text-[9px] font-medium leading-none mt-1 tabular-nums">
                          {onCd ? `${sk.cooldownLeft.toFixed(0)}с` : sk.name.split('-')[0].split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom-right Reload + Big Fire row */}
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={onReloadWeapon}
                    className={`h-12 px-3.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors touch-none ${
                      hud.reloading
                        ? 'bg-[#2a2212] border-[#f59e0b] text-[#fbbf24]'
                        : 'bg-[#161a1e]/92 border-[#3a424b] text-[#e5e7eb] active:bg-[#272e36]'
                    }`}
                    aria-label="Перезарядка"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Перезар.</span>
                  </button>

                  <TouchFireButton onFiring={onTouchFiring} autoFire={hud.autoFire} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* PC Bottom Dock: Unlocked Weapons + Active Skills + Unique Vehicle Skill */
        <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-2.5">
          {/* Unlocked weapons scrollable dock */}
          <div className="pointer-events-auto max-w-[62vw] sm:max-w-[54vw] overflow-x-auto flex items-center gap-1 bg-[#161a1e]/90 border border-[#343b43] rounded-xl p-1.5 backdrop-blur-sm">
            {unlockedWeapons.map((w, idx) => (
              <button
                key={w.id}
                type="button"
                onClick={() => onSelectWeapon(w.id)}
                title={`${w.name} (Рівень ${w.level}) · ${w.ammo}/${w.maxAmmo}`}
                className={`relative overflow-hidden flex flex-col items-center justify-center rounded-lg px-2 py-1.5 min-w-[58px] sm:min-w-[64px] border transition-colors shrink-0 ${
                  w.active
                    ? 'bg-[#262d35] border-[#f59e0b] text-white'
                    : 'bg-[#1c2127] border-[#2e343c] text-[#b9c1ca] hover:border-[#4b5563] hover:text-white'
                }`}
              >
                {w.reloading && (
                  <div
                    className="absolute inset-x-0 bottom-0 bg-[#fbbf24]/25 pointer-events-none transition-all duration-75"
                    style={{ height: `${Math.round(w.reloadProgress * 100)}%` }}
                  />
                )}
                <span className="relative z-10 self-start font-mono text-[9px] leading-none text-[#9ca3af]">
                  {idx < 10 ? (idx === 9 ? '0' : idx + 1) : '•'}
                </span>
                <span className="relative z-10 absolute top-0.5 right-1 font-mono text-[9px] leading-none text-[#cbd5e1] tabular-nums">
                  {w.ammo}
                </span>
                <WeaponSilhouette
                  id={w.id}
                  className="relative z-10 w-8 h-3.5 mt-1 mb-0.5"
                  color={w.active ? w.color : '#cbd5e1'}
                />
                <span className="relative z-10 text-[10px] font-medium whitespace-nowrap leading-none max-w-[56px] truncate">
                  {w.shortName}
                </span>
              </button>
            ))}
          </div>

          {/* 4 Active Skills + Unique Vehicle Skill */}
          <div className="pointer-events-auto flex items-center gap-1.5 bg-[#161a1e]/90 border border-[#343b43] rounded-xl p-1.5 backdrop-blur-sm">
            {hud.uniqueSkill && (
              <button
                type="button"
                disabled={hud.uniqueSkill.kind === 'passive'}
                onClick={onTriggerUniqueSkill}
                title={`${hud.uniqueSkill.name}: ${hud.uniqueSkill.description}`}
                className={`relative overflow-hidden flex flex-col items-center justify-center rounded-lg px-2.5 py-1.5 min-w-[68px] border transition-colors ${
                  hud.uniqueSkill.kind === 'passive'
                    ? 'bg-[#1a2229] border-[#2d4557] text-[#e5e7eb] cursor-default'
                    : hud.uniqueSkill.activeLeft > 0
                    ? 'bg-[#262d35] text-white'
                    : hud.uniqueSkill.cooldownLeft > 0
                    ? 'bg-[#171b20] border-[#282e35] text-[#6b7280]'
                    : 'bg-[#1c2127] border-[#4b5563] text-[#f3f4f6] hover:border-white'
                }`}
                style={{
                  borderColor:
                    hud.uniqueSkill.activeLeft > 0 ||
                    (hud.uniqueSkill.kind === 'active' && hud.uniqueSkill.cooldownLeft <= 0)
                      ? hud.uniqueSkill.color
                      : undefined,
                }}
              >
                {hud.uniqueSkill.kind === 'active' && hud.uniqueSkill.cooldownLeft > 0 && (
                  <div
                    className="absolute inset-x-0 bottom-0 bg-[#0d1013]/75 pointer-events-none"
                    style={{
                      height: `${Math.min(
                        100,
                        (hud.uniqueSkill.cooldownLeft / Math.max(0.1, hud.uniqueSkill.maxCooldown)) * 100
                      )}%`,
                    }}
                  />
                )}
                <span className="relative z-10 self-start font-mono text-[9.5px] leading-none" style={{ color: hud.uniqueSkill.color }}>
                  {hud.uniqueSkill.kind === 'passive' ? 'ПАС' : hud.uniqueSkill.keyLabel}
                </span>
                <div className="relative z-10 mt-0.5 mb-0.5" style={{ color: hud.uniqueSkill.color }}>
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="relative z-10 text-[10px] font-medium whitespace-nowrap leading-none tabular-nums max-w-[62px] truncate">
                  {hud.uniqueSkill.kind === 'active' && hud.uniqueSkill.cooldownLeft > 0
                    ? `${hud.uniqueSkill.cooldownLeft.toFixed(1)}с`
                    : hud.uniqueSkill.name.split(' ')[0]}
                </span>
              </button>
            )}
            {hud.skills.map((sk) => {
              const onCd = sk.cooldownLeft > 0;
              const cdPct = onCd ? Math.min(100, (sk.cooldownLeft / Math.max(0.1, sk.maxCooldown)) * 100) : 0;
              const isActive = sk.activeLeft > 0;
              return (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => onTriggerSkill(sk.id)}
                  title={`${sk.name} (${sk.keyLabel})`}
                  className={`relative overflow-hidden flex flex-col items-center justify-center rounded-lg px-2.5 py-1.5 min-w-[60px] sm:min-w-[70px] border transition-colors ${
                    isActive
                      ? 'bg-[#262d35] text-white'
                      : onCd
                      ? 'bg-[#171b20] border-[#282e35] text-[#6b7280]'
                      : 'bg-[#1c2127] border-[#343b43] text-[#e5e7eb] hover:border-[#6b7280]'
                  }`}
                  style={{
                    borderColor: isActive ? sk.color : undefined,
                  }}
                >
                  {onCd && (
                    <div
                      className="absolute inset-x-0 bottom-0 bg-[#0d1013]/75 pointer-events-none transition-all duration-75"
                      style={{ height: `${cdPct}%` }}
                    />
                  )}
                  <span className="relative z-10 self-start font-mono text-[10px] leading-none text-[#9ca3af]">
                    {sk.keyLabel}
                  </span>
                  <div className="relative z-10 mt-0.5 mb-0.5" style={{ color: onCd ? '#6b7280' : sk.color }}>
                    <SkillIcon id={sk.id} className="w-4 h-4" />
                  </div>
                  <span className="relative z-10 text-[11px] font-medium whitespace-nowrap leading-none tabular-nums">
                    {onCd ? `${sk.cooldownLeft.toFixed(1)}с` : sk.name.split('-')[0].split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function VirtualJoystick({ onVector }: { onVector: (dx: number, dy: number) => void }) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [thumb, setThumb] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const maxRadius = 38;

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setThumb({ x: dx, y: dy });
    const normX = dx / maxRadius;
    const normY = dy / maxRadius;
    const mag = Math.hypot(normX, normY);
    if (mag < 0.08) {
      onVector(0, 0);
    } else {
      onVector(normX, normY);
    }
  };

  const resetStick = () => {
    activePointerId.current = null;
    setThumb({ x: 0, y: 0 });
    onVector(0, 0);
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        e.preventDefault();
        activePointerId.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        e.preventDefault();
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        resetStick();
      }}
      className="pointer-events-auto relative w-[116px] h-[116px] rounded-full border-2 border-[#4b5563]/80 bg-[#14171c]/75 backdrop-blur-sm touch-none select-none shrink-0 flex items-center justify-center"
      aria-label="Джойстик руху"
    >
      {/* Crosshair guides */}
      <div className="absolute inset-x-4 h-px bg-[#343b43]/60 pointer-events-none" />
      <div className="absolute inset-y-4 w-px bg-[#343b43]/60 pointer-events-none" />
      {/* Draggable thumb */}
      <div
        className="w-12 h-12 rounded-full border-2 border-[#fbbf24] bg-[#2a3139]/95 shadow-lg pointer-events-none"
        style={{
          transform: `translate(${thumb.x}px, ${thumb.y}px)`,
        }}
      />
    </div>
  );
}

function TouchFireButton({
  onFiring,
  autoFire,
}: {
  onFiring: (active: boolean) => void;
  autoFire: boolean;
}) {
  const [pressed, setPressed] = useState(false);

  const release = () => {
    setPressed(false);
    onFiring(false);
  };

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setPressed(true);
        onFiring(true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      className={`w-[78px] h-[78px] rounded-full border-2 flex flex-col items-center justify-center gap-0.5 font-display text-xs font-bold tracking-wide transition-transform touch-none select-none shrink-0 ${
        pressed
          ? 'scale-95 bg-[#fbbf24] border-[#fde68a] text-[#14171a]'
          : autoFire
          ? 'bg-[#2a2212]/90 border-[#f59e0b] text-[#fbbf24]'
          : 'bg-[#b91c1c]/88 border-[#ef4444] text-white'
      }`}
      aria-label="Стріляти"
    >
      <Flame className="w-6 h-6" />
      <span>ВОГОНЬ</span>
    </button>
  );
}
