import { Monitor, Smartphone } from 'lucide-react';
import { ACHIEVEMENTS, DIFFICULTIES, MODES, STORY_CHAPTERS, STORY_LEVELS_PER_CHAPTER, VEHICLES } from '../game/catalog';
import type { DeviceMode, HudSnapshot } from '../game/types';

interface PauseModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
  onSetDeviceMode: (mode: DeviceMode) => void;
}

export function PauseModal({ hud, onResume, onRestart, onMenu, onSetDeviceMode }: PauseModalProps) {
  const vehicle = VEHICLES[hud.selectedVehicle] ?? VEHICLES.kozak;
  const modeDef = MODES[hud.mode] ?? MODES.endless;
  const diffDef = DIFFICULTIES[hud.difficulty] ?? DIFFICULTIES.normal;
  const storyCh = STORY_CHAPTERS.find((c) => c.id === hud.storyChapter) ?? STORY_CHAPTERS[0];
  const isPhone = hud.deviceMode === 'phone';
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0f1215]/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-sm rounded-2xl border border-[#3a4048] bg-[#1a1e22] p-6 sm:p-7 shadow-2xl space-y-5 text-center my-auto">
        <div className="space-y-1">
          <h2 className="font-display text-4xl font-bold text-[#f4f6f8]">Пауза</h2>
          <div className="text-xs text-[#9ca3af] tabular-nums">
            {modeDef.name} ({diffDef.name}) · {vehicle.name} ·{' '}
            {hud.mode === 'story'
              ? `Розділ ${storyCh.chapterNumber} · ${storyCh.levelInChapter}/${STORY_LEVELS_PER_CHAPTER}`
              : hud.mode === 'duel'
              ? '1×1'
              : `Хвиля ${hud.wave}`}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#14171a] font-display text-lg font-bold tracking-wide transition-colors"
          >
            Продовжити
          </button>
          <button
            type="button"
            onClick={() => onSetDeviceMode(isPhone ? 'pc' : 'phone')}
            className="w-full py-2.5 rounded-xl border border-[#343b43] bg-[#22272d] hover:bg-[#2a3138] text-[#f1f3f5] text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isPhone ? <Smartphone className="w-4 h-4 text-[#34d399]" /> : <Monitor className="w-4 h-4 text-[#fbbf24]" />}
            <span>Керування: {isPhone ? 'Телефон' : 'ПК'} (змінити)</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 rounded-xl border border-[#343b43] bg-[#22272d] hover:bg-[#2a3138] text-[#f1f3f5] text-sm font-semibold transition-colors"
          >
            Почати спочатку
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="w-full py-2.5 rounded-xl text-[#9ca3af] hover:text-white text-sm font-medium transition-colors"
          >
            Головне меню
          </button>
        </div>
      </div>
    </div>
  );
}

interface VictoryModalProps {
  hud: HudSnapshot;
  onNextChapter: () => void;
  onRestart: () => void;
  onMenu: () => void;
}

export function VictoryModal({ hud, onNextChapter, onRestart, onMenu }: VictoryModalProps) {
  const vehicle = VEHICLES[hud.selectedVehicle] ?? VEHICLES.kozak;
  const minutes = Math.floor(hud.elapsedSec / 60);
  const seconds = hud.elapsedSec % 60;
  const timeText = `${minutes}:${String(seconds).padStart(2, '0')}`;
  const newAchDefs = hud.newAchievements
    .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0f1215]/82 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-2xl border border-[#1f4d3b] bg-[#1a1e22] p-7 sm:p-8 shadow-2xl space-y-5 text-center my-auto">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[#34d399]">
            {hud.victorySubtitle ?? `${vehicle.name} · Ціль виконано`}
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#f4f6f8] tracking-tight">
            {hud.victoryTitle ?? 'Перемога!'}
          </h2>
        </div>

        {hud.victoryUnlockText && (
          <div className="rounded-xl border border-[#f59e0b]/70 bg-[#2a2212] px-4 py-2.5 text-sm font-semibold text-[#fbbf24]">
            {hud.victoryUnlockText}
          </div>
        )}

        {newAchDefs.length > 0 && (
          <div className="rounded-xl border border-[#10b981]/60 bg-[#13221c] px-4 py-2.5 text-left space-y-1">
            <div className="text-[11px] font-semibold text-[#34d399]">
              Нові досягнення ({newAchDefs.length}):
            </div>
            {newAchDefs.map((a) => (
              <div key={a.id} className="text-xs text-[#e5e7eb] flex items-center justify-between gap-2">
                <span>{a.title}</span>
                {a.rewardCredits > 0 && (
                  <span className="font-mono text-[#34d399]">+{a.rewardCredits} кр.</span>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-left border-y border-[#2d333a] py-4 tabular-nums">
          <div className="bg-[#21262c] rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-[#9ca3af]">Рахунок</div>
            <div className="font-display text-2xl font-bold text-[#fbbf24]">{hud.score}</div>
          </div>
          <div className="bg-[#21262c] rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-[#9ca3af]">Час бою</div>
            <div className="font-display text-2xl font-bold text-[#f4f6f8]">{timeText}</div>
          </div>
          <div className="bg-[#21262c] rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-[#9ca3af]">Знищено</div>
            <div className="font-display text-2xl font-bold text-[#f4f6f8]">{hud.kills}</div>
          </div>
          <div className="bg-[#21262c] rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-[#9ca3af]">Рівень</div>
            <div className="font-display text-2xl font-bold text-[#f4f6f8]">{hud.level}</div>
          </div>
        </div>

        <div className="rounded-xl border border-[#1f4d3b] bg-[#13221c] px-4 py-3 flex items-center justify-between text-xs tabular-nums">
          <div className="text-left space-y-0.5">
            <div className="text-[#6ee7b7] font-semibold">
              Нагорода: +{hud.runCredits + hud.runBonusCredits} кр.
            </div>
            <div className="text-[#86a69a]">
              Монети: +{hud.runCredits} · Приз режиму: +{hud.runBonusCredits}
            </div>
            {(hud.runCores > 0 || hud.runParts > 0) && (
              <div className="flex items-center gap-2 pt-0.5 text-[11px] font-medium">
                {hud.runCores > 0 && (
                  <span className="text-[#c084fc]">Ядра: +{hud.runCores}</span>
                )}
                {hud.runParts > 0 && (
                  <span className="text-[#fb923c]">Деталі: +{hud.runParts}</span>
                )}
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-[#86a69a]">Баланс</div>
            <div className="font-display text-xl font-bold text-[#34d399]">{hud.credits} кр.</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {hud.hasNextChapter ? (
            <button
              type="button"
              onClick={onNextChapter}
              className="flex-1 py-3 rounded-xl bg-[#10b981] hover:bg-[#34d399] text-[#0c1411] font-display text-lg font-bold tracking-wide transition-colors whitespace-nowrap"
            >
              Наступний рівень
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestart}
              className="flex-1 py-3 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#14171a] font-display text-lg font-bold tracking-wide transition-colors whitespace-nowrap"
            >
              {hud.mode === 'duel' ? 'Реванш' : 'Грати ще раз'}
            </button>
          )}
          <button
            type="button"
            onClick={onMenu}
            className="py-3 px-5 rounded-xl border border-[#343b43] bg-[#22272d] hover:bg-[#2a3138] text-[#f1f3f5] text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Меню
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  hud: HudSnapshot;
  onRestart: () => void;
  onMenu: () => void;
}

export function GameOverModal({ hud, onRestart, onMenu }: GameOverModalProps) {
  const vehicle = VEHICLES[hud.selectedVehicle] ?? VEHICLES.kozak;
  const storyCh = STORY_CHAPTERS.find((c) => c.id === hud.storyChapter) ?? STORY_CHAPTERS[0];
  const minutes = Math.floor(hud.elapsedSec / 60);
  const seconds = hud.elapsedSec % 60;
  const timeText = `${minutes}:${String(seconds).padStart(2, '0')}`;
  const newAchDefs = hud.newAchievements
    .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const heading =
    hud.mode === 'duel' ? 'Дуель програно' : hud.mode === 'story' ? 'Місію провалено' : 'Кінець бою';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0f1215]/82 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-2xl border border-[#3e444c] bg-[#1a1e22] p-7 sm:p-8 shadow-2xl space-y-5 text-center my-auto">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[#ef4444]">
            {hud.isNewBest ? 'Новий рекорд заїзду!' : `${vehicle.name} · Броня знищена`}
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#f4f6f8] tracking-tight">
            {heading}
          </h2>
        </div>

        {newAchDefs.length > 0 && (
          <div className="rounded-xl border border-[#10b981]/60 bg-[#13221c] px-4 py-2.5 text-left space-y-1">
            <div className="text-[11px] font-semibold text-[#34d399]">
              Отримано досягнення ({newAchDefs.length}):
            </div>
            {newAchDefs.map((a) => (
              <div key={a.id} className="text-xs text-[#e5e7eb] flex items-center justify-between gap-2">
                <span>{a.title}</span>
                {a.rewardCredits > 0 && (
                  <span className="font-mono text-[#34d399]">+{a.rewardCredits} кр.</span>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-left border-y border-[#2d333a] py-4 tabular-nums">
          <div className="bg-[#21262c] rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-[#9ca3af]">Рахунок</div>
            <div className="font-display text-2xl font-bold text-[#fbbf24]">{hud.score}</div>
          </div>
          <div className="bg-[#21262c] rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-[#9ca3af]">
              {hud.mode === 'story' ? 'Розділ · Рівень' : 'Хвиля / Рівень'}
            </div>
            <div className="font-display text-2xl font-bold text-[#f4f6f8]">
              {hud.mode === 'story'
                ? `Р${storyCh.chapterNumber} · ${storyCh.levelInChapter}/${STORY_LEVELS_PER_CHAPTER}`
                : `${hud.wave} / ${hud.level}`}
            </div>
          </div>
          <div className="bg-[#21262c] rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-[#9ca3af]">Знищено ворогів</div>
            <div className="font-display text-2xl font-bold text-[#f4f6f8]">{hud.kills}</div>
          </div>
          <div className="bg-[#21262c] rounded-lg px-3.5 py-2.5">
            <div className="text-xs text-[#9ca3af]">Час / Дистанція</div>
            <div className="font-display text-2xl font-bold text-[#f4f6f8]">
              {timeText} · {hud.distanceKm.toFixed(1)} км
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#1f4d3b] bg-[#13221c] px-4 py-3 flex items-center justify-between text-xs tabular-nums">
          <div className="text-left space-y-0.5">
            <div className="text-[#6ee7b7] font-semibold">
              Зароблено за заїзд: +{hud.runCredits + hud.runBonusCredits} кр.
            </div>
            <div className="text-[#86a69a]">
              Монети: +{hud.runCredits} · Бонус: +{hud.runBonusCredits}
            </div>
            {(hud.runCores > 0 || hud.runParts > 0) && (
              <div className="flex items-center gap-2 pt-0.5 text-[11px] font-medium">
                {hud.runCores > 0 && (
                  <span className="text-[#c084fc]">Ядра: +{hud.runCores}</span>
                )}
                {hud.runParts > 0 && (
                  <span className="text-[#fb923c]">Деталі: +{hud.runParts}</span>
                )}
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-[#86a69a]">Баланс</div>
            <div className="font-display text-xl font-bold text-[#34d399]">{hud.credits} кр.</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 py-3 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#14171a] font-display text-lg font-bold tracking-wide transition-colors whitespace-nowrap"
          >
            Грати знову
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="py-3 px-5 rounded-xl border border-[#343b43] bg-[#22272d] hover:bg-[#2a3138] text-[#f1f3f5] text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Меню
          </button>
        </div>
      </div>
    </div>
  );
}
