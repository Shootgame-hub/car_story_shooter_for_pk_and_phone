import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpCircle,
  BookOpen,
  Cpu,
  Infinity as InfinityIcon,
  Lock,
  Monitor,
  Search,
  Smartphone,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  DIFFICULTIES,
  DIFFICULTY_ORDER,
  DUEL_DIFFICULTIES,
  getVehicleLevelMults,
  getVehicleUpgradeCost,
  getWeaponLevelMults,
  getWeaponUpgradeCost,
  MAX_GEAR_UPGRADE_TIER,
  MODE_ORDER,
  MODES,
  PERMANENT_STAT_ORDER,
  PERMANENT_STATS,
  STORY_ACTS,
  STORY_CHAPTERS,
  STORY_CHARACTERS,
  STORY_LEVELS_PER_CHAPTER,
  VEHICLE_ORDER,
  VEHICLES,
  WEAPON_ORDER,
  WEAPONS,
} from '../game/catalog';
import {
  aggregateShopSkillBonuses,
  SHOP_SKILL_CATEGORIES,
  SHOP_SKILL_ORDER,
  SHOP_SKILLS,
} from '../game/skillsShop';
import type {
  DeviceMode,
  GameDifficulty,
  GameMode,
  HudSnapshot,
  PermanentStatId,
  ShopSkillCategory,
  VehicleId,
  WeaponId,
} from '../game/types';
import { VehiclePreviewSvg, WeaponSilhouette } from './Icons';
import { CharacterPortrait } from './StoryDialogue';

const HERO_ART_SRC = '/src/assets/images/convoy_title_art_1797688986759.jpg';

interface TitleScreenProps {
  hud: HudSnapshot;
  onStart: () => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectDifficulty: (diff: GameDifficulty) => void;
  onSelectStoryChapter: (chapterId: number) => void;
  onSelectVehicle: (id: VehicleId) => void;
  onBuyVehicle: (id: VehicleId) => void;
  onSelectStartWeapon: (id: WeaponId) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onUpgradeStat: (id: PermanentStatId) => void;
  onUpgradeVehicle: (id: VehicleId) => void;
  onUpgradeWeapon: (id: WeaponId) => void;
  onBuyShopSkill: (id: string) => void;
  onToggleMute: () => void;
  onOpenAchievements: () => void;
  onResetProgress: () => void;
  onSetDeviceMode: (mode: DeviceMode) => void;
}

export function TitleScreen({
  hud,
  onStart,
  onSelectMode,
  onSelectDifficulty,
  onSelectStoryChapter,
  onSelectVehicle,
  onBuyVehicle,
  onSelectStartWeapon,
  onBuyWeapon,
  onUpgradeStat,
  onUpgradeVehicle,
  onUpgradeWeapon,
  onBuyShopSkill,
  onToggleMute,
  onOpenAchievements,
  onResetProgress,
  onSetDeviceMode,
}: TitleScreenProps) {
  const [step, setStep] = useState<'mode' | 'vehicle' | 'weapon' | 'upgrades' | 'skills'>('mode');
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState<'all' | 'unlocked' | 'shop' | 'exclusive'>('all');
  const [weaponSearch, setWeaponSearch] = useState('');
  const [weaponFilter, setWeaponFilter] = useState<'all' | 'unlocked' | 'shop' | 'exclusive'>('all');
  const [skillSearch, setSkillSearch] = useState('');
  const [skillCategory, setSkillCategory] = useState<'all' | ShopSkillCategory>('all');
  const [skillOwnedFilter, setSkillOwnedFilter] = useState<'all' | 'unowned' | 'owned'>('all');

  const selectedMode = MODES[hud.mode] ?? MODES.endless;
  const selectedDiffDef = DIFFICULTIES[hud.difficulty] ?? DIFFICULTIES.normal;
  const selectedDuelDiff = DUEL_DIFFICULTIES[hud.difficulty] ?? DUEL_DIFFICULTIES.normal;
  const selectedChapter =
    STORY_CHAPTERS.find((c) => c.id === hud.storyChapter) ?? STORY_CHAPTERS[0];
  const [selectedStoryAct, setSelectedStoryAct] = useState<number>(selectedChapter.chapterNumber);

  const selectedVehicle = VEHICLES[hud.selectedVehicle] ?? VEHICLES.kozak;
  const isVehicleUnlocked = hud.unlockedVehicles.includes(selectedVehicle.id);
  const canAffordVehicle = hud.credits >= selectedVehicle.cost;
  const missingVehicle = Math.max(0, selectedVehicle.cost - hud.credits);
  const vehicleIsShop = selectedVehicle.unlockSource === 'shop';
  const selectedVehicleTier = hud.vehicleUpgrades[selectedVehicle.id] ?? 0;
  const selectedVehicleMults = getVehicleLevelMults(selectedVehicleTier);
  const selectedVehicleUpgradeCost = getVehicleUpgradeCost(selectedVehicleTier);
  const canUpgradeVehicle =
    isVehicleUnlocked &&
    selectedVehicleTier < MAX_GEAR_UPGRADE_TIER &&
    hud.parts >= selectedVehicleUpgradeCost;

  const selectedWeapon = WEAPONS[hud.selectedWeapon] ?? WEAPONS.dshk;
  const isWeaponUnlocked = hud.unlockedWeapons.includes(selectedWeapon.id);
  const canAffordWeapon = hud.credits >= selectedWeapon.cost;
  const missingWeapon = Math.max(0, selectedWeapon.cost - hud.credits);
  const weaponIsShop = selectedWeapon.unlockSource === 'shop';
  const selectedWeaponTier = hud.weaponUpgrades[selectedWeapon.id] ?? 0;
  const selectedWeaponMults = getWeaponLevelMults(selectedWeaponTier);
  const selectedWeaponUpgradeCost = getWeaponUpgradeCost(selectedWeaponTier);
  const canUpgradeWeapon =
    isWeaponUnlocked &&
    selectedWeaponTier < MAX_GEAR_UPGRADE_TIER &&
    hud.parts >= selectedWeaponUpgradeCost;

  const vQuery = vehicleSearch.trim().toLowerCase();
  const filteredVehicles = VEHICLE_ORDER.filter((vId) => {
    const v = VEHICLES[vId];
    const unlocked = hud.unlockedVehicles.includes(v.id);
    if (vehicleFilter === 'unlocked' && !unlocked) return false;
    if (vehicleFilter === 'shop' && v.unlockSource !== 'shop') return false;
    if (vehicleFilter === 'exclusive' && v.unlockSource === 'shop') return false;
    if (!vQuery) return true;
    return (
      v.name.toLowerCase().includes(vQuery) ||
      v.role.toLowerCase().includes(vQuery) ||
      v.perk.toLowerCase().includes(vQuery)
    );
  });

  const wQuery = weaponSearch.trim().toLowerCase();
  const filteredWeapons = WEAPON_ORDER.filter((wId) => {
    const w = WEAPONS[wId];
    const unlocked = hud.unlockedWeapons.includes(w.id);
    if (weaponFilter === 'unlocked' && !unlocked) return false;
    if (weaponFilter === 'shop' && w.unlockSource !== 'shop') return false;
    if (weaponFilter === 'exclusive' && w.unlockSource === 'shop') return false;
    if (!wQuery) return true;
    return (
      w.name.toLowerCase().includes(wQuery) ||
      w.shortName.toLowerCase().includes(wQuery) ||
      w.role.toLowerCase().includes(wQuery)
    );
  });

  const sQuery = skillSearch.trim().toLowerCase();
  const filteredShopSkills = SHOP_SKILLS.filter((sk) => {
    const owned = hud.purchasedSkills.includes(sk.id);
    if (skillCategory !== 'all' && sk.category !== skillCategory) return false;
    if (skillOwnedFilter === 'owned' && !owned) return false;
    if (skillOwnedFilter === 'unowned' && owned) return false;
    if (!sQuery) return true;
    return (
      sk.name.toLowerCase().includes(sQuery) ||
      sk.description.toLowerCase().includes(sQuery) ||
      sk.categoryLabel.toLowerCase().includes(sQuery)
    );
  });

  const shopBonuses = aggregateShopSkillBonuses(hud.purchasedSkills);
  const activeBonusSummary: string[] = [];
  if (shopBonuses.damageMultBonus > 0) activeBonusSummary.push(`Шкода +${Math.round(shopBonuses.damageMultBonus * 100)}%`);
  if (shopBonuses.fireRateMultBonus > 0) activeBonusSummary.push(`Темп +${Math.round(shopBonuses.fireRateMultBonus * 100)}%`);
  if (shopBonuses.critChance > 0) activeBonusSummary.push(`Крит ${Math.round(shopBonuses.critChance * 100)}%`);
  if (shopBonuses.bossDamageBonus > 0) activeBonusSummary.push(`По босах +${Math.round(shopBonuses.bossDamageBonus * 100)}%`);
  if (shopBonuses.hpBonus > 0) activeBonusSummary.push(`+${shopBonuses.hpBonus} HP`);
  if (shopBonuses.armorRegenBonus > 0) activeBonusSummary.push(`Реген +${shopBonuses.armorRegenBonus.toFixed(1)}/с`);
  if (shopBonuses.damageReduction > 0) activeBonusSummary.push(`Броня -${Math.round(Math.min(0.55, shopBonuses.damageReduction) * 100)}% шкоди`);
  if (shopBonuses.lifeOnKill > 0) activeBonusSummary.push(`+${shopBonuses.lifeOnKill} HP/вбив.`);
  if (shopBonuses.speedBonus > 0) activeBonusSummary.push(`Швидкість +${shopBonuses.speedBonus}`);
  if (shopBonuses.reloadSpeedBonus > 0) activeBonusSummary.push(`Перезарядка -${Math.round(Math.min(0.55, shopBonuses.reloadSpeedBonus) * 100)}%`);
  if (shopBonuses.magSizeBonusPct > 0) activeBonusSummary.push(`Магазин +${Math.round(shopBonuses.magSizeBonusPct * 100)}%`);
  if (shopBonuses.skillCdReduction > 0) activeBonusSummary.push(`Кулдаун -${Math.round(Math.min(0.55, shopBonuses.skillCdReduction) * 100)}%`);
  if (shopBonuses.startingDrones > 0) activeBonusSummary.push(`Дрони +${shopBonuses.startingDrones}`);
  if (shopBonuses.creditMultBonus > 0) activeBonusSummary.push(`Кредити +${Math.round(shopBonuses.creditMultBonus * 100)}%`);
  if (shopBonuses.xpMultBonus > 0) activeBonusSummary.push(`XP +${Math.round(shopBonuses.xpMultBonus * 100)}%`);

  const goToWeapons = () => {
    if (!isVehicleUnlocked) return;
    setStep('weapon');
  };

  const handleSelectStoryLevel = (chapterId: number) => {
    const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
    if (ch) setSelectedStoryAct(ch.chapterNumber);
    onSelectStoryChapter(chapterId);
  };

  const activeActMeta =
    STORY_ACTS.find((a) => a.chapterNumber === selectedStoryAct) ?? STORY_ACTS[0];
  const visibleStoryLevels = STORY_CHAPTERS.filter(
    (c) => c.chapterNumber === selectedStoryAct
  );

  const startLabel =
    hud.mode === 'duel'
      ? 'Почати дуель'
      : hud.mode === 'story'
      ? `Р${selectedChapter.chapterNumber}·${selectedChapter.levelInChapter} · У бій`
      : 'Почати бій';

  const getChapterUnlockLabel = (ch: (typeof STORY_CHAPTERS)[number]) =>
    ch.unlockKind === 'vehicle' && ch.unlockVehicleId
      ? VEHICLES[ch.unlockVehicleId].name
      : ch.unlockKind === 'weapon' && ch.unlockWeaponId
      ? WEAPONS[ch.unlockWeaponId].shortName
      : '';

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#14171a]/74 backdrop-blur-[2px] p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-6xl rounded-2xl border border-[#3a4048] bg-[#1a1e22]/96 shadow-2xl overflow-hidden my-auto">
        {/* Top split: Title, Wallet & Hero Key Art */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-[#2d333a]">
          <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              {/* 3-Step tabs */}
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#14171b] border border-[#2d333a] overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setStep('mode')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    step === 'mode'
                      ? 'bg-[#2a3139] text-[#fbbf24]'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  1. Режим
                </button>
                <button
                  type="button"
                  onClick={() => setStep('vehicle')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    step === 'vehicle'
                      ? 'bg-[#2a3139] text-[#fbbf24]'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  2. Машина ({hud.unlockedVehicles.length}/{VEHICLE_ORDER.length})
                </button>
                <button
                  type="button"
                  disabled={!isVehicleUnlocked}
                  onClick={goToWeapons}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    step === 'weapon'
                      ? 'bg-[#2a3139] text-[#fbbf24]'
                      : isVehicleUnlocked
                      ? 'text-[#9ca3af] hover:text-white'
                      : 'text-[#525a64] cursor-not-allowed'
                  }`}
                >
                  3. Кулемет ({hud.unlockedWeapons.length}/{WEAPON_ORDER.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStep('upgrades')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    step === 'upgrades'
                      ? 'bg-[#2a3139] text-[#c084fc]'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  4. Прокачка
                </button>
                <button
                  type="button"
                  onClick={() => setStep('skills')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    step === 'skills'
                      ? 'bg-[#2a3139] text-[#34d399]'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  5. Навички ({hud.purchasedSkills.length}/{SHOP_SKILL_ORDER.length})
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={onOpenAchievements}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252c34] border border-[#f59e0b]/45 hover:border-[#fbbf24] text-xs font-semibold text-[#fbbf24] transition-colors tabular-nums"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>
                    Досягнення {hud.unlockedAchievements.length}/{ACHIEVEMENTS.length}
                  </span>
                </button>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#12211b] border border-[#1f4d3b] text-xs tabular-nums">
                  <span className="text-[#6ee7b7]">Баланс:</span>
                  <strong className="font-mono text-sm text-[#34d399]">{hud.credits} кр.</strong>
                </div>
                <div
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#20162c] border border-[#5b21b6]/70 text-xs tabular-nums"
                  title="Енерго-Ядра (5% шанс випадіння з ворогів) — для прокачки статистик"
                >
                  <Cpu className="w-3.5 h-3.5 text-[#c084fc]" />
                  <strong className="font-mono text-sm text-[#d8b4fe]">{hud.cores}</strong>
                  <span className="text-[#c084fc] hidden sm:inline">яд.</span>
                </div>
                <div
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2a1b12] border border-[#9a3412]/70 text-xs tabular-nums"
                  title="Деталі (10% шанс випадіння з ворогів) — для підвищення рівня машин і кулеметів"
                >
                  <Wrench className="w-3.5 h-3.5 text-[#fb923c]" />
                  <strong className="font-mono text-sm text-[#fdba74]">{hud.parts}</strong>
                  <span className="text-[#fb923c] hidden sm:inline">дет.</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSetDeviceMode(hud.deviceMode === 'phone' ? 'pc' : 'phone')}
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border transition-colors text-xs font-medium shrink-0 ${
                    hud.deviceMode === 'phone'
                      ? 'border-[#10b981]/60 bg-[#12221c] text-[#6ee7b7] hover:border-[#34d399]'
                      : 'border-[#333940] bg-[#22272d] text-[#d5dbe2] hover:text-white hover:border-[#4b535d]'
                  }`}
                  title="Перемкнути керування: Телефон / ПК"
                >
                  {hud.deviceMode === 'phone' ? (
                    <Smartphone className="w-3.5 h-3.5" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5" />
                  )}
                  <span>{hud.deviceMode === 'phone' ? 'Телефон' : 'ПК'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="p-2 rounded-lg border border-[#333940] bg-[#22272d] text-[#d5dbe2] hover:text-white hover:border-[#4b535d] transition-colors shrink-0"
                  aria-label={hud.muted ? 'Увімкнути звук' : 'Вимкнути звук'}
                  title={hud.muted ? 'Увімкнути звук' : 'Вимкнути звук'}
                >
                  {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#4c2629] bg-[#261719] text-[#fca5a5] hover:text-white hover:border-[#ef4444] transition-colors text-xs font-medium shrink-0"
                  aria-label="Скинути весь прогрес"
                  title="Скинути весь прогрес"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Скинути прогрес</span>
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#f4f6f8] leading-[1.0]">
                Сталевий Конвой
              </h1>
              <p className="text-xs sm:text-sm text-[#c2c9d1] max-w-2xl">
                {step === 'mode'
                  ? 'Крок 1: обери режим бою та рівень складності. У сюжеті 4 розділи по 12 рівнів у кожному (48 етапів).'
                  : step === 'vehicle'
                  ? `Крок 2 (${selectedMode.name} · ${selectedDiffDef.name}): обери, купи або покращ машину за деталі.`
                  : step === 'weapon'
                  ? `Крок 3 (${selectedMode.name} · ${selectedDiffDef.name}): обери або покращ кулемет для ${selectedVehicle.name}.`
                  : step === 'upgrades'
                  ? 'Постійна прокачка характеристик за Енерго-Ядра (5% шанс із кожного ворога, гарантовано з босів).'
                  : 'Елітний магазин бойових навичок: 50 постійних пасивних модулів за кредити.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[#a5aeb8] tabular-nums">
              {hud.deviceMode === 'phone' ? (
                <>
                  <span><strong className="text-[#34d399]">Джойстик зліва</strong> рух</span>
                  <span><strong className="text-[#fbbf24]">ВОГОНЬ справа</strong> стрільба (автоприціл)</span>
                  <span><strong className="text-[#cbd5e1]">Торк екрану</strong> ручне наведення</span>
                </>
              ) : (
                <>
                  <span><kbd className="font-mono text-[#f1f3f5] bg-[#262c33] px-1.5 py-0.5 rounded border border-[#3a424b]">WASD</kbd> їзда</span>
                  <span><kbd className="font-mono text-[#f1f3f5] bg-[#262c33] px-1.5 py-0.5 rounded border border-[#3a424b]">ЛКМ / F</kbd> вогонь</span>
                  <span><kbd className="font-mono text-[#f1f3f5] bg-[#262c33] px-1.5 py-0.5 rounded border border-[#3a424b]">G</kbd> перезарядка</span>
                  <span><kbd className="font-mono text-[#f1f3f5] bg-[#262c33] px-1.5 py-0.5 rounded border border-[#3a424b]">C</kbd> спец. навичка</span>
                  <span><kbd className="font-mono text-[#f1f3f5] bg-[#262c33] px-1.5 py-0.5 rounded border border-[#3a424b]">Shift Q E R</kbd> навички</span>
                </>
              )}
              {hud.bestScore > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Рекорд: <strong className="text-[#fbbf24] font-mono">{hud.bestScore}</strong></span>
                </>
              )}
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4 relative bg-[#24292f] overflow-hidden min-h-[145px]">
            {!imgFailed ? (
              <img
                src={HERO_ART_SRC}
                alt="Броньований автомобіль із турельним кулеметом на шосе пустелі"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#3a4a2e] via-[#8b6336] to-[#23272c]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1a1e22]/90 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>

        {/* STEP 1: GAME MODE & DIFFICULTY SELECTION */}
        {step === 'mode' && (
          <div className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {MODE_ORDER.map((mId) => {
                const m = MODES[mId];
                const active = hud.mode === mId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMode(m.id)}
                    className={`text-left rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all duration-150 ${
                      active
                        ? 'bg-[#252c34] border-[#f59e0b]'
                        : 'bg-[#1f242a] border-[#313840] hover:border-[#4b5563] hover:bg-[#232930]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="w-9 h-9 rounded-lg border flex items-center justify-center bg-[#14171b]"
                          style={{ borderColor: active ? m.accentColor : '#2c333b', color: m.accentColor }}
                        >
                          {m.id === 'endless' && <InfinityIcon className="w-5 h-5" />}
                          {m.id === 'duel' && <Swords className="w-5 h-5" />}
                          {m.id === 'story' && <BookOpen className="w-5 h-5" />}
                        </div>
                        <span className="text-[11px] font-medium" style={{ color: active ? m.accentColor : '#9ca3af' }}>
                          {m.tagline}
                        </span>
                      </div>

                      <div>
                        <div className="font-display text-2xl font-bold text-[#f4f6f8] leading-tight">
                          {m.name}
                        </div>
                        <p className="text-xs text-[#aeb6bf] mt-1 leading-relaxed">
                          {m.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#2d333a] flex items-center justify-between text-xs tabular-nums">
                      <span className="text-[#34d399] font-medium">{m.rewardHint}</span>
                      {m.id === 'endless' && hud.bestWave > 1 && (
                        <span className="text-[#9ca3af]">Макс. хвиля {hud.bestWave}</span>
                      )}
                      {m.id === 'duel' && hud.duelWins > 0 && (
                        <span className="text-[#9ca3af]">Перемог: {hud.duelWins}</span>
                      )}
                      {m.id === 'story' && (
                        <span className="text-[#9ca3af]">
                          Відкрито {hud.storyUnlockedChapter}/{STORY_CHAPTERS.length}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 4 Difficulty levels for ALL modes */}
            <div className="rounded-xl border border-[#2d333a] bg-[#15181c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#cbd5e1]">
                  Рівень складності ({selectedMode.name})
                </span>
                <span className="text-[#9ca3af] tabular-nums">
                  Множник нагород: <strong className="font-mono text-[#34d399]">×{selectedDiffDef.rewardMult.toFixed(2)}</strong>
                </span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                {DIFFICULTY_ORDER.map((dId) => {
                  const d = DIFFICULTIES[dId];
                  const duelInfo = DUEL_DIFFICULTIES[dId];
                  const active = hud.difficulty === dId;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onSelectDifficulty(d.id)}
                      className={`text-left rounded-lg border px-3 py-2.5 transition-colors ${
                        active
                          ? 'bg-[#252c34] border-[#f59e0b]'
                          : 'bg-[#1c2127] border-[#2e343c] hover:border-[#4b5563]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-base font-bold" style={{ color: d.accentColor }}>
                          {d.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#34d399] tabular-nums">
                          {hud.mode === 'duel' ? `+${duelInfo.rewardCredits} кр.` : `×${d.rewardMult}`}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-[#9ca3af] mt-0.5 truncate">
                        {hud.mode === 'duel'
                          ? `${duelInfo.botName} · ${VEHICLES[duelInfo.botVehicle].name}`
                          : d.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4 Story Chapters × 12 Levels */}
            {hud.mode === 'story' && (
              <div className="rounded-xl border border-[#2d333a] bg-[#15181c] p-3.5 space-y-3">
                <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                  <span className="font-semibold text-[#cbd5e1]">
                    Сюжетна кампанія · 4 розділи × 12 рівнів
                  </span>
                  <span className="text-[#fbbf24] font-mono tabular-nums">
                    {hud.storyUnlockedChapter}/{STORY_CHAPTERS.length}
                  </span>
                </div>

                {/* 4 chapter tabs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {STORY_ACTS.map((act) => {
                    const actStartId = (act.chapterNumber - 1) * STORY_LEVELS_PER_CHAPTER + 1;
                    const actUnlocked = actStartId <= hud.storyUnlockedChapter;
                    const actClearedCount = Math.max(
                      0,
                      Math.min(
                        STORY_LEVELS_PER_CHAPTER,
                        hud.storyUnlockedChapter - (actStartId - 1)
                      )
                    );
                    const isActiveAct = selectedStoryAct === act.chapterNumber;
                    return (
                      <button
                        key={act.chapterNumber}
                        type="button"
                        onClick={() => setSelectedStoryAct(act.chapterNumber)}
                        className={`text-left rounded-lg border px-2.5 py-2 transition-colors ${
                          isActiveAct
                            ? 'bg-[#252c34] border-[#f59e0b]'
                            : actUnlocked
                            ? 'bg-[#1c2127] border-[#2e343c] hover:border-[#4b5563]'
                            : 'bg-[#14171b] border-[#23282e] opacity-70 hover:border-[#374151]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10.5px]">
                          <span className="font-mono" style={{ color: act.accentColor }}>
                            Розділ {act.chapterNumber}
                          </span>
                          {actUnlocked ? (
                            <span className="font-mono text-[#9ca3af] tabular-nums">
                              {actClearedCount}/{STORY_LEVELS_PER_CHAPTER}
                            </span>
                          ) : (
                            <Lock className="w-3 h-3 text-[#6b7280]" aria-label="Заблоковано" />
                          )}
                        </div>
                        <div className="font-display text-sm font-bold text-[#f4f6f8] leading-tight mt-0.5 truncate">
                          {act.title}
                        </div>
                        <div className="text-[10px] text-[#9ca3af] truncate mt-0.5">
                          {act.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 12 levels in active chapter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#9ca3af]">
                    <span>
                      <strong style={{ color: activeActMeta.accentColor }}>
                        Розділ {activeActMeta.chapterNumber}: {activeActMeta.title}
                      </strong>{' '}
                      · 12 рівнів
                    </span>
                    <span className="tabular-nums">
                      {activeActMeta.chapterNumber === 1
                        ? 'Ексклюзивні машини й кулемети'
                        : 'Бонус кредитів + боси'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-[210px] overflow-y-auto pr-1">
                    {visibleStoryLevels.map((ch) => {
                      const unlocked = ch.id <= hud.storyUnlockedChapter;
                      const active = ch.id === hud.storyChapter;
                      const unlockName = getChapterUnlockLabel(ch);
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => handleSelectStoryLevel(ch.id)}
                          className={`text-left rounded-lg border px-2.5 py-2 transition-colors ${
                            active
                              ? 'bg-[#252c34] border-[#f59e0b]'
                              : unlocked
                              ? 'bg-[#1c2127] border-[#2e343c] hover:border-[#4b5563]'
                              : 'bg-[#14171b] border-[#23282e] opacity-60 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10.5px] font-mono text-[#9ca3af]">
                              Рівень {ch.levelInChapter}
                            </span>
                            {unlocked ? (
                              <span className="text-[10.5px] font-mono text-[#34d399] tabular-nums">
                                +{Math.round(ch.rewardCredits * selectedDiffDef.rewardMult)} кр.
                              </span>
                            ) : (
                              <Lock className="w-3 h-3 text-[#6b7280]" aria-label="Заблоковано" />
                            )}
                          </div>
                          <div className="font-display text-sm font-bold text-[#f4f6f8] leading-tight mt-0.5 truncate">
                            {ch.title}
                          </div>
                          <div className="text-[10px] text-[#9ca3af] truncate mt-0.5">
                            {ch.isChapterBoss ? (
                              <span className="text-[#f87171] font-semibold">БОС</span>
                            ) : ch.isMiniBoss ? (
                              <span className="text-[#fb923c] font-semibold">МІНІ-БОС</span>
                            ) : (
                              `${ch.targetKills} цілей`
                            )}{' '}
                            ·{' '}
                            {ch.unlockKind === 'vehicle' ? (
                              <span className="text-[#facc15]">Машина: {unlockName}</span>
                            ) : ch.unlockKind === 'weapon' ? (
                              <span className="text-[#38bdf8]">Зброя: {unlockName}</span>
                            ) : (
                              <span className="text-[#34d399]">Кредити</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#2d333a]">
              <div className="flex items-start gap-3 min-w-0">
                {hud.mode === 'story' && selectedChapter.dialogue[0] && (
                  <CharacterPortrait speakerId={selectedChapter.dialogue[0].speakerId} size={44} className="hidden sm:flex" />
                )}
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-[#f4f6f8]">
                    <span style={{ color: selectedMode.accentColor }}>{selectedMode.name}</span>
                    <span className="text-[#4b5563]">·</span>
                    <span className="text-xs font-semibold" style={{ color: selectedDiffDef.accentColor }}>
                      {selectedDiffDef.name}
                    </span>
                    {hud.mode === 'duel' && (
                      <>
                        <span className="text-[#4b5563]">·</span>
                        <span className="text-xs font-normal text-[#cbd5e1]">
                          {selectedDuelDiff.botName} ({WEAPONS[selectedDuelDiff.botWeapon].shortName})
                        </span>
                      </>
                    )}
                    {hud.mode === 'story' && (
                      <>
                        <span className="text-[#4b5563]">·</span>
                        <span className="text-xs font-normal text-[#cbd5e1]">
                          Розділ {selectedChapter.chapterNumber} · Рівень {selectedChapter.levelInChapter}: «{selectedChapter.title}»
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-xs text-[#aeb6bf]">
                    {hud.mode === 'story' && selectedChapter.dialogue[0] ? (
                      <>
                        <strong style={{ color: STORY_CHARACTERS[selectedChapter.dialogue[0].speakerId].accentColor }}>
                          {STORY_CHARACTERS[selectedChapter.dialogue[0].speakerId].name}:
                        </strong>{' '}
                        «{selectedChapter.dialogue[0].text}»
                      </>
                    ) : hud.mode === 'story' ? (
                      selectedChapter.dispatch
                    ) : (
                      selectedMode.description
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('vehicle')}
                className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.99] text-[#14171a] font-display text-xl font-bold tracking-wide transition-all whitespace-nowrap flex items-center justify-center gap-2 shrink-0"
              >
                <span>Далі: машини</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: VEHICLE GARAGE (100 vehicles) */}
        {step === 'vehicle' && (
          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="text-xs text-[#9ca3af]">
                Режим:{' '}
                <strong className="font-semibold" style={{ color: selectedMode.accentColor }}>
                  {selectedMode.name}
                </strong>{' '}
                · <strong style={{ color: selectedDiffDef.accentColor }}>{selectedDiffDef.name}</strong>
                {hud.mode === 'story' &&
                  ` · Розділ ${selectedChapter.chapterNumber} · Рівень ${selectedChapter.levelInChapter}`}
              </div>
              <button
                type="button"
                onClick={() => setStep('mode')}
                className="flex items-center gap-1.5 text-xs font-medium text-[#b9c1ca] hover:text-white px-3 py-1.5 rounded-lg border border-[#333940] bg-[#21262c] hover:border-[#4b5563] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Назад до режимів</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-[#8e97a3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={vehicleSearch}
                  onChange={(e) => setVehicleSearch(e.target.value)}
                  placeholder="Пошук машини за назвою або роллю..."
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-[#14171b] border border-[#2d333a] focus:border-[#f59e0b] focus:outline-none text-xs text-[#f4f6f8] placeholder:text-[#6b7280]"
                />
                {vehicleSearch && (
                  <button
                    type="button"
                    onClick={() => setVehicleSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8e97a3] hover:text-white"
                    aria-label="Очистити пошук"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#14171b] border border-[#2d333a]">
                  {(
                    [
                      { id: 'all', label: 'Усі' },
                      { id: 'unlocked', label: 'Відкриті' },
                      { id: 'shop', label: 'Крамниця' },
                      { id: 'exclusive', label: 'Ексклюзиви' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setVehicleFilter(f.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        vehicleFilter === f.id
                          ? 'bg-[#2a3139] text-[#fbbf24]'
                          : 'text-[#9ca3af] hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono text-[#9ca3af] tabular-nums">
                  {filteredVehicles.length}/{VEHICLE_ORDER.length}
                </span>
              </div>
            </div>

            {filteredVehicles.length === 0 ? (
              <div className="h-[220px] rounded-xl border border-[#2d333a] bg-[#15181c] flex flex-col items-center justify-center gap-2 text-xs text-[#9ca3af]">
                <span>За вашим запитом машин не знайдено.</span>
                <button
                  type="button"
                  onClick={() => {
                    setVehicleSearch('');
                    setVehicleFilter('all');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#3a424b] bg-[#21262c] text-[#f4f6f8] hover:border-[#f59e0b]"
                >
                  Скинути фільтр
                </button>
              </div>
            ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
              {filteredVehicles.map((vId) => {
                const v = VEHICLES[vId];
                const unlocked = hud.unlockedVehicles.includes(v.id);
                const isSelected = v.id === selectedVehicle.id;
                const affordable = hud.credits >= v.cost;

                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onSelectVehicle(v.id)}
                    className={`relative text-left rounded-xl border p-2.5 flex flex-col gap-2 transition-all duration-150 ${
                      isSelected
                        ? 'bg-[#252c34] border-[#f59e0b]'
                        : unlocked
                        ? 'bg-[#1f242a] border-[#313840] hover:border-[#4b5563] hover:bg-[#232930]'
                        : 'bg-[#171b20] border-[#282e35] hover:border-[#3d4650]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-10 h-12 shrink-0 rounded-lg bg-[#14171b] border border-[#2c333b] flex items-center justify-center p-0.5 ${
                          unlocked ? '' : 'opacity-70'
                        }`}
                      >
                        <VehiclePreviewSvg id={v.id} className="w-9 h-11" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display text-sm sm:text-base font-bold text-[#f4f6f8] leading-tight truncate">
                            {v.name}
                          </span>
                          {!unlocked && (
                            <Lock className="w-3.5 h-3.5 shrink-0 text-[#9ca3af]" aria-label="Заблоковано" />
                          )}
                        </div>
                        <div className="text-[10.5px] text-[#9ca3af] truncate">{v.role}</div>
                        <div className="text-[10.5px] font-mono tabular-nums mt-0.5 truncate">
                          {unlocked ? (
                            <span style={{ color: v.accentColor }}>
                              Рів. {(hud.vehicleUpgrades[v.id] ?? 0) + 1}/{MAX_GEAR_UPGRADE_TIER + 1}
                            </span>
                          ) : v.unlockSource === 'story' ? (
                            <span className="text-[#38bdf8]">Сюжет</span>
                          ) : v.unlockSource === 'achievement' ? (
                            <span className="text-[#c084fc]">Досягнення</span>
                          ) : (
                            <span className={affordable ? 'text-[#34d399] font-semibold' : 'text-[#9ca3af]'}>
                              {v.cost} кр.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9.5px] tabular-nums">
                      <MiniBar label="HP" value={v.bars.armor} color="#10b981" />
                      <MiniBar label="Шв." value={v.bars.speed} color="#38bdf8" />
                      <MiniBar label="Вогонь" value={v.bars.firepower} color="#fbbf24" />
                      <MiniBar label="Таран" value={v.bars.ram} color="#f97316" />
                    </div>
                  </button>
                );
              })}
            </div>
            )}

            <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#2d333a]">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm font-semibold text-[#f4f6f8]">
                  <span style={{ color: selectedVehicle.accentColor }}>{selectedVehicle.name}</span>
                  {isVehicleUnlocked && (
                    <span className="text-xs font-mono text-[#fdba74] tabular-nums">
                      Рів. {selectedVehicleTier + 1}/{MAX_GEAR_UPGRADE_TIER + 1}
                    </span>
                  )}
                  <span aria-hidden="true" className="text-[#4b5563]">·</span>
                  <span className="text-xs font-normal text-[#cbd5e1] tabular-nums">
                    {Math.round(selectedVehicle.maxHp * selectedVehicleMults.hpMult)} HP · Швидк.{' '}
                    {Math.round(selectedVehicle.moveSpeed * selectedVehicleMults.speedMult)} · Вогонь{' '}
                    {Math.round(selectedVehicle.damageMult * selectedVehicleMults.dmgMult * selectedVehicle.fireRateMult * 100)}% · Таран{' '}
                    {Math.round(selectedVehicle.ramDamage * selectedVehicleMults.ramMult)}
                  </span>
                </div>
                <div className="text-xs text-[#aeb6bf]">{selectedVehicle.perk}</div>
                {selectedVehicle.uniqueSkill && (
                  <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: selectedVehicle.uniqueSkill.color }}>
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {selectedVehicle.uniqueSkill.kind === 'active' ? 'Активна (C)' : 'Пасивна'}:{' '}
                      {selectedVehicle.uniqueSkill.name} — {selectedVehicle.uniqueSkill.description}
                    </span>
                  </div>
                )}
              </div>

              <div className="w-full sm:w-auto flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
                {isVehicleUnlocked ? (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    {selectedVehicleTier < MAX_GEAR_UPGRADE_TIER ? (
                      <button
                        type="button"
                        disabled={!canUpgradeVehicle}
                        onClick={() => onUpgradeVehicle(selectedVehicle.id)}
                        className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap tabular-nums flex items-center justify-center gap-1.5 border ${
                          canUpgradeVehicle
                            ? 'bg-[#2a1b12] border-[#f97316] text-[#fdba74] hover:bg-[#3a2315] hover:text-white'
                            : 'bg-[#1f242a] border-[#313840] text-[#7c8591] cursor-not-allowed'
                        }`}
                        title="Покращує броню (+8%), швидкість (+3%), вогонь (+5%) та таран (+8%)"
                      >
                        <ArrowUpCircle className="w-4 h-4 shrink-0" />
                        <span>Рів. +1 · {selectedVehicleUpgradeCost} дет.</span>
                      </button>
                    ) : (
                      <span className="px-3 py-2 rounded-xl border border-[#f59e0b]/50 bg-[#2a2212] text-xs font-semibold text-[#fbbf24] text-center">
                        Макс. рівень
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={goToWeapons}
                      className="px-7 py-3 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.99] text-[#14171a] font-display text-xl font-bold tracking-wide transition-all whitespace-nowrap flex items-center justify-center gap-2"
                    >
                      <span>Далі: кулемети</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                ) : vehicleIsShop ? (
                  <>
                    <button
                      type="button"
                      disabled={!canAffordVehicle}
                      onClick={() => onBuyVehicle(selectedVehicle.id)}
                      className={`px-8 py-3 rounded-xl font-display text-xl font-bold tracking-wide transition-all whitespace-nowrap tabular-nums ${
                        canAffordVehicle
                          ? 'bg-[#10b981] hover:bg-[#34d399] text-[#0c1411] active:scale-[0.99]'
                          : 'bg-[#252b32] text-[#7c8591] border border-[#343b43] cursor-not-allowed'
                      }`}
                    >
                      Купити за {selectedVehicle.cost} кр.
                    </button>
                    {!canAffordVehicle && (
                      <span className="text-[11px] text-[#9ca3af] text-center sm:text-right tabular-nums">
                        Бракує ще {missingVehicle} кр.
                      </span>
                    )}
                  </>
                ) : (
                  <div className="px-4 py-2.5 rounded-xl border border-[#3d4650] bg-[#1e242b] text-xs text-[#e5e7eb] max-w-[260px] text-center sm:text-right">
                    <div className="font-semibold text-[#fbbf24]">Не продається за кредити</div>
                    <div className="text-[#9ca3af] mt-0.5">{selectedVehicle.unlockHint}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: WEAPON ARSENAL (100 weapons) */}
        {step === 'weapon' && (
          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5 text-sm">
                <div className="w-7 h-9 rounded bg-[#14171b] border border-[#2c333b] flex items-center justify-center p-0.5">
                  <VehiclePreviewSvg id={selectedVehicle.id} className="w-6 h-8" />
                </div>
                <div>
                  <span className="text-[#9ca3af] text-xs">Обрана машина: </span>
                  <strong className="font-display text-base" style={{ color: selectedVehicle.accentColor }}>
                    {selectedVehicle.name}
                  </strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('vehicle')}
                className="flex items-center gap-1.5 text-xs font-medium text-[#b9c1ca] hover:text-white px-3 py-1.5 rounded-lg border border-[#333940] bg-[#21262c] hover:border-[#4b5563] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Назад до машин</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-[#8e97a3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={weaponSearch}
                  onChange={(e) => setWeaponSearch(e.target.value)}
                  placeholder="Пошук кулемета за назвою або типом..."
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-[#14171b] border border-[#2d333a] focus:border-[#f59e0b] focus:outline-none text-xs text-[#f4f6f8] placeholder:text-[#6b7280]"
                />
                {weaponSearch && (
                  <button
                    type="button"
                    onClick={() => setWeaponSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8e97a3] hover:text-white"
                    aria-label="Очистити пошук"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#14171b] border border-[#2d333a]">
                  {(
                    [
                      { id: 'all', label: 'Усі' },
                      { id: 'unlocked', label: 'Відкриті' },
                      { id: 'shop', label: 'Крамниця' },
                      { id: 'exclusive', label: 'Ексклюзиви' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setWeaponFilter(f.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        weaponFilter === f.id
                          ? 'bg-[#2a3139] text-[#fbbf24]'
                          : 'text-[#9ca3af] hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono text-[#9ca3af] tabular-nums">
                  {filteredWeapons.length}/{WEAPON_ORDER.length}
                </span>
              </div>
            </div>

            {filteredWeapons.length === 0 ? (
              <div className="h-[220px] rounded-xl border border-[#2d333a] bg-[#15181c] flex flex-col items-center justify-center gap-2 text-xs text-[#9ca3af]">
                <span>За вашим запитом кулеметів не знайдено.</span>
                <button
                  type="button"
                  onClick={() => {
                    setWeaponSearch('');
                    setWeaponFilter('all');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#3a424b] bg-[#21262c] text-[#f4f6f8] hover:border-[#f59e0b]"
                >
                  Скинути фільтр
                </button>
              </div>
            ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 max-h-[340px] overflow-y-auto pr-1">
              {filteredWeapons.map((wId) => {
                const w = WEAPONS[wId];
                const unlocked = hud.unlockedWeapons.includes(w.id);
                const isSelected = w.id === selectedWeapon.id;
                const affordable = hud.credits >= w.cost;

                const dmgPct = Math.min(100, (w.baseDamage * w.pellets) / 1.15);
                const ratePct = Math.min(100, (w.baseFireRate / 16.5) * 100);

                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onSelectStartWeapon(w.id)}
                    className={`relative text-left rounded-xl border p-2 flex flex-col justify-between gap-1.5 transition-all duration-150 ${
                      isSelected
                        ? 'bg-[#252c34] border-[#f59e0b]'
                        : unlocked
                        ? 'bg-[#1f242a] border-[#313840] hover:border-[#4b5563] hover:bg-[#232930]'
                        : 'bg-[#171b20] border-[#282e35] hover:border-[#3d4650]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[9.5px] text-[#9ca3af]">{w.magSize}/{w.reloadTime}с</span>
                        {!unlocked ? (
                          <Lock className="w-3 h-3 text-[#9ca3af]" aria-label="Заблоковано" />
                        ) : (
                          <span className="text-[9.5px] font-mono tabular-nums" style={{ color: w.color }}>
                            Рів. {(hud.weaponUpgrades[w.id] ?? 0) + 1}
                          </span>
                        )}
                      </div>

                      <div className="h-8 rounded-lg bg-[#14171b] border border-[#2c333b] flex items-center justify-center px-1">
                        <WeaponSilhouette
                          id={w.id}
                          className="w-12 h-5"
                          color={unlocked || isSelected ? w.color : '#6b7280'}
                        />
                      </div>

                      <div className="font-display text-sm font-bold text-[#f4f6f8] leading-tight truncate">
                        {w.shortName}
                      </div>
                    </div>

                    <div className="space-y-1 text-[9px] tabular-nums">
                      <MiniBar label="Шкода" value={dmgPct} color={w.color} />
                      <MiniBar label="Темп" value={ratePct} color="#38bdf8" />
                      <div className="pt-1 border-t border-[#2c333b] font-mono text-[10px] truncate">
                        {unlocked ? (
                          <span className="text-[#cbd5e1]">{isSelected ? 'Обрано' : 'Відкрито'}</span>
                        ) : w.unlockSource === 'story' ? (
                          <span className="text-[#38bdf8]">Сюжет</span>
                        ) : w.unlockSource === 'achievement' ? (
                          <span className="text-[#c084fc]">Досягнення</span>
                        ) : (
                          <span className={affordable ? 'text-[#34d399] font-semibold' : 'text-[#9ca3af]'}>
                            {w.cost} кр.
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            )}

            <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#2d333a]">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm font-semibold text-[#f4f6f8]">
                  <span style={{ color: selectedWeapon.color }}>{selectedWeapon.name}</span>
                  {isWeaponUnlocked && (
                    <span className="text-xs font-mono text-[#fdba74] tabular-nums">
                      Рів. {selectedWeaponTier + 1}/{MAX_GEAR_UPGRADE_TIER + 1}
                    </span>
                  )}
                  <span aria-hidden="true" className="text-[#4b5563]">·</span>
                  <span className="text-xs font-normal text-[#cbd5e1] tabular-nums">
                    Шкода {Math.round(selectedWeapon.baseDamage * selectedWeaponMults.dmgMult)}
                    {selectedWeapon.pellets > 1 ? `×${selectedWeapon.pellets}` : ''} ·{' '}
                    {(selectedWeapon.baseFireRate * selectedWeaponMults.rateMult).toFixed(1)} пост./с · Маг.{' '}
                    {selectedWeapon.magSize + selectedWeaponMults.magBonus} · Перезаряд.{' '}
                    {(selectedWeapon.reloadTime * selectedWeaponMults.reloadMult).toFixed(2)}с
                  </span>
                </div>
                <div className="text-xs text-[#aeb6bf]">{selectedWeapon.role}</div>
                {selectedWeapon.uniqueSkill && (
                  <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: selectedWeapon.uniqueSkill.color }}>
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Пасивна навичка: {selectedWeapon.uniqueSkill.name} — {selectedWeapon.uniqueSkill.description}
                    </span>
                  </div>
                )}
              </div>

              <div className="w-full sm:w-auto flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
                {isWeaponUnlocked ? (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    {selectedWeaponTier < MAX_GEAR_UPGRADE_TIER ? (
                      <button
                        type="button"
                        disabled={!canUpgradeWeapon}
                        onClick={() => onUpgradeWeapon(selectedWeapon.id)}
                        className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap tabular-nums flex items-center justify-center gap-1.5 border ${
                          canUpgradeWeapon
                            ? 'bg-[#2a1b12] border-[#f97316] text-[#fdba74] hover:bg-[#3a2315] hover:text-white'
                            : 'bg-[#1f242a] border-[#313840] text-[#7c8591] cursor-not-allowed'
                        }`}
                        title="Покращує шкоду (+9%), темп (+4%), магазин (+1) та перезарядку (-3%)"
                      >
                        <ArrowUpCircle className="w-4 h-4 shrink-0" />
                        <span>Рів. +1 · {selectedWeaponUpgradeCost} дет.</span>
                      </button>
                    ) : (
                      <span className="px-3 py-2 rounded-xl border border-[#f59e0b]/50 bg-[#2a2212] text-xs font-semibold text-[#fbbf24] text-center">
                        Макс. рівень
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={onStart}
                      className="px-9 py-3 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.99] text-[#14171a] font-display text-xl font-bold tracking-wide transition-all whitespace-nowrap"
                    >
                      {startLabel}
                    </button>
                  </div>
                ) : weaponIsShop ? (
                  <>
                    <button
                      type="button"
                      disabled={!canAffordWeapon}
                      onClick={() => onBuyWeapon(selectedWeapon.id)}
                      className={`px-8 py-3 rounded-xl font-display text-xl font-bold tracking-wide transition-all whitespace-nowrap tabular-nums ${
                        canAffordWeapon
                          ? 'bg-[#10b981] hover:bg-[#34d399] text-[#0c1411] active:scale-[0.99]'
                          : 'bg-[#252b32] text-[#7c8591] border border-[#343b43] cursor-not-allowed'
                      }`}
                    >
                      Купити за {selectedWeapon.cost} кр.
                    </button>
                    {!canAffordWeapon && (
                      <span className="text-[11px] text-[#9ca3af] text-center sm:text-right tabular-nums">
                        Бракує ще {missingWeapon} кр.
                      </span>
                    )}
                  </>
                ) : (
                  <div className="px-4 py-2.5 rounded-xl border border-[#3d4650] bg-[#1e242b] text-xs text-[#e5e7eb] max-w-[260px] text-center sm:text-right">
                    <div className="font-semibold text-[#fbbf24]">Не продається за кредити</div>
                    <div className="text-[#9ca3af] mt-0.5">{selectedWeapon.unlockHint}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PERMANENT STAT UPGRADES (Energy Cores, 5% drop) */}
        {step === 'upgrades' && (
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#f4f6f8] flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#c084fc]" />
                  <span>Постійна прокачка статистик</span>
                </div>
                <p className="text-xs text-[#9ca3af]">
                  <strong className="text-[#d8b4fe]">Енерго-Ядра</strong>: <strong className="text-[#e9d5ff]">5% шанс</strong> із кожного ворога; <strong className="text-[#fdba74]">Деталі</strong>: <strong className="text-[#fed7aa]">10% шанс</strong> із ворогів і гарантовано з босів — для покращення машин і кулеметів у вкладках 2 і 3.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs tabular-nums shrink-0">
                <div className="px-3 py-1.5 rounded-lg bg-[#20162c] border border-[#5b21b6]/70 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#c084fc]" />
                  <span className="text-[#d8b4fe] font-mono font-bold">{hud.cores} яд.</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-[#2a1b12] border border-[#9a3412]/70 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-[#fb923c]" />
                  <span className="text-[#fdba74] font-mono font-bold">{hud.parts} дет.</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PERMANENT_STAT_ORDER.map((statId) => {
                const st = PERMANENT_STATS[statId];
                const cur = hud.statUpgrades[statId] ?? 0;
                const isMax = cur >= st.maxLevel;
                const cost = isMax ? 0 : (st.costs[cur] ?? st.costs[st.costs.length - 1]);
                const canAfford = !isMax && hud.cores >= cost;

                const totalBonusText =
                  statId === 'hp'
                    ? `+${cur * 12} HP`
                    : statId === 'damage'
                    ? `+${cur * 6}%`
                    : statId === 'fireRate'
                    ? `+${cur * 5}%`
                    : statId === 'speed'
                    ? `+${cur * 14}`
                    : statId === 'ram'
                    ? `+${cur * 15}%`
                    : `-${cur * 5}%`;

                return (
                  <div
                    key={st.id}
                    className="rounded-xl border border-[#313840] bg-[#1f242a] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-lg font-bold text-[#f4f6f8] leading-tight">
                            {st.name}
                          </div>
                          <div className="text-[11px] font-medium mt-0.5" style={{ color: st.color }}>
                            {st.perLevelLabel} за рівень
                          </div>
                        </div>
                        <span className="font-mono text-xs text-[#e5e7eb] tabular-nums">
                          {cur}/{st.maxLevel}
                        </span>
                      </div>

                      <p className="text-xs text-[#9ca3af] leading-relaxed">{st.description}</p>

                      {/* Level segment bar */}
                      <div className="grid grid-cols-10 gap-1 pt-0.5">
                        {Array.from({ length: st.maxLevel }).map((_, idx) => (
                          <div
                            key={idx}
                            className="h-1.5 rounded-sm transition-colors"
                            style={{
                              backgroundColor: idx < cur ? st.color : '#14171b',
                            }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <span className="text-[#8e97a3]">Поточний бонус:</span>
                        <span className="font-mono font-semibold" style={{ color: cur > 0 ? st.color : '#9ca3af' }}>
                          {totalBonusText}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isMax || !canAfford}
                      onClick={() => onUpgradeStat(st.id)}
                      className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold transition-colors tabular-nums flex items-center justify-center gap-1.5 ${
                        isMax
                          ? 'bg-[#2a2212] border border-[#f59e0b]/45 text-[#fbbf24] cursor-default'
                          : canAfford
                          ? 'bg-[#7c3aed] hover:bg-[#8b5cf6] text-white'
                          : 'bg-[#171b20] border border-[#2e343c] text-[#6b7280] cursor-not-allowed'
                      }`}
                    >
                      {isMax ? (
                        <span>Максимум</span>
                      ) : (
                        <>
                          <Cpu className="w-3.5 h-3.5 shrink-0" />
                          <span>Покращити за {cost} яд.</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-[#2d333a]">
              <button
                type="button"
                onClick={() => setStep('vehicle')}
                className="flex items-center gap-1.5 text-xs font-medium text-[#b9c1ca] hover:text-white px-3.5 py-2 rounded-lg border border-[#333940] bg-[#21262c] hover:border-[#4b5563] transition-colors"
              >
                <Wrench className="w-3.5 h-3.5 text-[#fb923c]" />
                <span>Покращити машини за деталі</span>
              </button>

              <button
                type="button"
                onClick={onStart}
                disabled={!isVehicleUnlocked || !isWeaponUnlocked}
                className={`w-full sm:w-auto px-8 py-3 rounded-xl font-display text-xl font-bold tracking-wide transition-all whitespace-nowrap ${
                  isVehicleUnlocked && isWeaponUnlocked
                    ? 'bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.99] text-[#14171a]'
                    : 'bg-[#252b32] text-[#7c8591] cursor-not-allowed'
                }`}
              >
                {startLabel}
              </button>
            </div>
          </div>
        )}
        {/* STEP 5: SKILL SHOP (50 expensive credit skills) */}
        {step === 'skills' && (
          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#f4f6f8] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#34d399]" />
                  <span>Магазин бойових навичок</span>
                </div>
                <p className="text-xs text-[#9ca3af]">
                  Кожна куплена навичка діє постійно у всіх режимах на будь-якій машині та підсумовується з прокачкою.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs tabular-nums shrink-0">
                <span className="text-[#9ca3af]">
                  Вивчено:{' '}
                  <strong className="font-mono text-[#f4f6f8]">
                    {hud.purchasedSkills.length}/{SHOP_SKILL_ORDER.length}
                  </strong>
                </span>
                <div className="px-3 py-1.5 rounded-lg bg-[#12211b] border border-[#1f4d3b] flex items-center gap-1.5">
                  <span className="text-[#6ee7b7]">Баланс:</span>
                  <strong className="font-mono text-[#34d399]">{hud.credits.toLocaleString('uk-UA')} кр.</strong>
                </div>
              </div>
            </div>

            {activeBonusSummary.length > 0 && (
              <div className="px-3 py-2 rounded-lg bg-[#14171b] border border-[#2d333a] text-[11px] text-[#c2c9d1] flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                <span className="font-semibold text-[#34d399]">Активні бонуси:</span>
                {activeBonusSummary.map((item, idx) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="text-[#525a64]" aria-hidden="true">·</span>}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Search & filters */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2">
              <div className="flex items-center gap-1 flex-wrap">
                {SHOP_SKILL_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSkillCategory(cat.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      skillCategory === cat.id
                        ? 'bg-[#2a3139] text-[#34d399] border border-[#34d399]/50'
                        : 'bg-[#14171b] text-[#9ca3af] border border-[#2d333a] hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#14171b] border border-[#2d333a]">
                  {(
                    [
                      { id: 'all', label: 'Усі' },
                      { id: 'unowned', label: 'Доступні' },
                      { id: 'owned', label: 'Куплені' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSkillOwnedFilter(f.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        skillOwnedFilter === f.id
                          ? 'bg-[#2a3139] text-[#f4f6f8]'
                          : 'text-[#8e97a3] hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 sm:w-52">
                  <Search className="w-3.5 h-3.5 text-[#7c8591] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={skillSearch}
                    onChange={(e) => setSkillSearch(e.target.value)}
                    placeholder="Пошук навички..."
                    className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#14171b] border border-[#2d333a] text-xs text-[#f4f6f8] placeholder-[#6b7280] focus:outline-none focus:border-[#34d399]"
                  />
                  {skillSearch && (
                    <button
                      type="button"
                      onClick={() => setSkillSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7c8591] hover:text-white"
                      aria-label="Очистити пошук"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {filteredShopSkills.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#9ca3af] border border-[#2d333a] rounded-xl bg-[#14171b]">
                За вашим фільтром навичок не знайдено.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                {filteredShopSkills.map((sk) => {
                  const owned = hud.purchasedSkills.includes(sk.id);
                  const canAfford = !owned && hud.credits >= sk.cost;
                  const missing = Math.max(0, sk.cost - hud.credits);
                  const romanTier = ['I', 'II', 'III', 'IV', 'V'][sk.tier - 1] ?? String(sk.tier);

                  return (
                    <div
                      key={sk.id}
                      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                        owned
                          ? 'border-[#10b981]/50 bg-[#14221d]'
                          : 'border-[#313840] bg-[#1f242a]'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-medium" style={{ color: sk.color }}>
                            {sk.categoryLabel} · Тир {romanTier}
                          </span>
                          {owned && (
                            <span className="font-mono font-semibold text-[#34d399]">Активна</span>
                          )}
                        </div>
                        <div className="font-display text-base font-bold text-[#f4f6f8] leading-snug">
                          {sk.name}
                        </div>
                        <p className="text-xs text-[#9ca3af] leading-relaxed">{sk.description}</p>
                      </div>

                      <button
                        type="button"
                        disabled={owned || !canAfford}
                        onClick={() => onBuyShopSkill(sk.id)}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-colors tabular-nums flex items-center justify-center gap-1.5 whitespace-nowrap ${
                          owned
                            ? 'bg-[#103025] border border-[#10b981]/45 text-[#6ee7b7] cursor-default'
                            : canAfford
                            ? 'bg-[#10b981] hover:bg-[#34d399] text-[#0c1411]'
                            : 'bg-[#171b20] border border-[#2e343c] text-[#7c8591] cursor-not-allowed'
                        }`}
                      >
                        {owned ? (
                          <span>Придбано</span>
                        ) : canAfford ? (
                          <span className="font-mono">Купити за {sk.cost.toLocaleString('uk-UA')} кр.</span>
                        ) : (
                          <span className="font-mono">
                            {sk.cost.toLocaleString('uk-UA')} кр. (ще {missing.toLocaleString('uk-UA')})
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-[#2d333a]">
              <button
                type="button"
                onClick={() => setStep('mode')}
                className="flex items-center gap-1.5 text-xs font-medium text-[#b9c1ca] hover:text-white px-3.5 py-2 rounded-lg border border-[#333940] bg-[#21262c] hover:border-[#4b5563] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>До вибору режиму</span>
              </button>

              <button
                type="button"
                onClick={onStart}
                disabled={!isVehicleUnlocked || !isWeaponUnlocked}
                className={`w-full sm:w-auto px-8 py-3 rounded-xl font-display text-xl font-bold tracking-wide transition-all whitespace-nowrap ${
                  isVehicleUnlocked && isWeaponUnlocked
                    ? 'bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.99] text-[#14171a]'
                    : 'bg-[#252b32] text-[#7c8591] cursor-not-allowed'
                }`}
              >
                {startLabel}
              </button>
            </div>
          </div>
        )}
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1014]/82 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#5c282c] bg-[#1a1e22] p-6 shadow-2xl space-y-5 text-center">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-bold text-[#f4f6f8]">
                Скинути весь прогрес?
              </h2>
              <p className="text-xs sm:text-sm text-[#b9c1ca] leading-relaxed">
                Буде видалено всі кредити, Енерго-Ядра, Деталі, постійну прокачку, куплені навички, рівні машин і кулеметів, відкриту техніку, сюжет, рекорди та всі 100 досягнень. Цю дію не можна скасувати.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#343b43] bg-[#22272d] hover:bg-[#2a3138] text-[#f1f3f5] text-sm font-semibold transition-colors"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  setSelectedStoryAct(1);
                  setStep('mode');
                  onResetProgress();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#ef4444] hover:bg-[#f87171] text-white text-sm font-bold transition-colors"
              >
                Так, скинути
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[#8e97a3] w-[32px] shrink-0">{label}</span>
      <div className="h-1 flex-1 rounded bg-[#111418] overflow-hidden">
        <div
          className="h-full"
          style={{ width: `${Math.min(100, Math.max(8, value))}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
