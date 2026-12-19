import { VEHICLE_ORDER, WEAPON_ORDER } from './catalog';
import { SHOP_SKILL_ORDER } from './skillsShop';
import type {
  AchievementStats,
  DeviceMode,
  GameDifficulty,
  GameMode,
  HighScoreData,
  PermanentStatId,
  VehicleId,
  WeaponId,
} from './types';

const STORAGE_KEY = 'steel_convoy_save_v3';
const VALID_MODES: GameMode[] = ['endless', 'duel', 'story'];
const VALID_DIFFICULTIES: GameDifficulty[] = ['easy', 'normal', 'hard', 'impossible'];



export const DEFAULT_ACHIEVEMENT_STATS: AchievementStats = {
  totalKills: 0,
  bossKills: 0,
  miniBossKills: 0,
  chapterBossKills: 0,
  duelWins: 0,
  hardDuelWins: 0,
  storyCompleted: 0,
  bestWave: 1,
  bestLevel: 1,
  bestScore: 0,
  totalCreditsEarned: 0,
  impossibleRunsWon: 0,
  skillsUsed: 0,
  perfectDuel: 0,
  reloadsCount: 0,
  maxCombo: 0,
  vehiclesOwned: 1,
  weaponsOwned: 1,
  distanceTotalKm: 0,
};

export const DEFAULT_STAT_UPGRADES: Record<PermanentStatId, number> = {
  hp: 0,
  damage: 0,
  fireRate: 0,
  speed: 0,
  ram: 0,
  reload: 0,
};

const DEFAULT_SAVE: HighScoreData = {
  bestScore: 0,
  bestWave: 1,
  bestLevel: 1,
  bestKills: 0,
  muted: false,
  autoFire: false,
  deviceMode: null,
  selectedVehicle: 'kozak',
  credits: 0,
  cores: 0,
  parts: 0,
  statUpgrades: { ...DEFAULT_STAT_UPGRADES },
  vehicleUpgrades: {},
  weaponUpgrades: {},
  unlockedVehicles: ['kozak'],
  selectedWeapon: 'dshk',
  unlockedWeapons: ['dshk'],
  selectedMode: 'endless',
  difficulty: 'normal',
  duelDifficulty: 'normal',
  storyChapter: 1,
  storyUnlockedChapter: 1,
  duelWins: 0,
  unlockedAchievements: [],
  purchasedSkills: [],
  achievementStats: { ...DEFAULT_ACHIEVEMENT_STATS },
};

function sanitizeStats(raw: Partial<AchievementStats> | undefined): AchievementStats {
  const num = (v: unknown, fallback = 0) =>
    Number.isFinite(v) ? Math.max(fallback, Math.floor(v as number)) : fallback;
  return {
    totalKills: num(raw?.totalKills),
    bossKills: num(raw?.bossKills),
    miniBossKills: num(raw?.miniBossKills),
    chapterBossKills: num(raw?.chapterBossKills),
    duelWins: num(raw?.duelWins),
    hardDuelWins: num(raw?.hardDuelWins),
    storyCompleted: num(raw?.storyCompleted),
    bestWave: num(raw?.bestWave, 1),
    bestLevel: num(raw?.bestLevel, 1),
    bestScore: num(raw?.bestScore),
    totalCreditsEarned: num(raw?.totalCreditsEarned),
    impossibleRunsWon: num(raw?.impossibleRunsWon),
    skillsUsed: num(raw?.skillsUsed),
    perfectDuel: num(raw?.perfectDuel),
    reloadsCount: num(raw?.reloadsCount),
    maxCombo: num(raw?.maxCombo),
    vehiclesOwned: num(raw?.vehiclesOwned, 1),
    weaponsOwned: num(raw?.weaponsOwned, 1),
    distanceTotalKm: Number.isFinite(raw?.distanceTotalKm) ? Math.max(0, raw!.distanceTotalKm!) : 0,
  };
}

export function loadSaveData(): HighScoreData {
  try {
    // Also migrate seamlessly from v2 save if v3 doesn't exist yet
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('steel_convoy_save_v2');
    if (!raw) {
      return {
        ...DEFAULT_SAVE,
        statUpgrades: { ...DEFAULT_STAT_UPGRADES },
        vehicleUpgrades: {},
        weaponUpgrades: {},
        unlockedVehicles: ['kozak'],
        unlockedWeapons: ['dshk'],
        unlockedAchievements: [],
        purchasedSkills: [],
        achievementStats: { ...DEFAULT_ACHIEVEMENT_STATS },
      };
    }
    const parsed = JSON.parse(raw) as Partial<HighScoreData>;
    const rawUnlockedVehicles = Array.isArray(parsed.unlockedVehicles) ? parsed.unlockedVehicles : [];
    const unlockedVehicles = Array.from(
      new Set<VehicleId>([
        'kozak',
        ...rawUnlockedVehicles.filter((id): id is VehicleId => VEHICLE_ORDER.includes(id as VehicleId)),
      ])
    );
    const vehicle =
      parsed.selectedVehicle && unlockedVehicles.includes(parsed.selectedVehicle)
        ? parsed.selectedVehicle
        : 'kozak';

    const rawUnlockedWeapons = Array.isArray(parsed.unlockedWeapons) ? parsed.unlockedWeapons : [];
    const unlockedWeapons = Array.from(
      new Set<WeaponId>([
        'dshk',
        ...rawUnlockedWeapons.filter((id): id is WeaponId => WEAPON_ORDER.includes(id as WeaponId)),
      ])
    );
    const weapon =
      parsed.selectedWeapon && unlockedWeapons.includes(parsed.selectedWeapon)
        ? parsed.selectedWeapon
        : 'dshk';

    const selectedMode =
      parsed.selectedMode && VALID_MODES.includes(parsed.selectedMode)
        ? parsed.selectedMode
        : 'endless';
    const difficulty =
      parsed.difficulty && VALID_DIFFICULTIES.includes(parsed.difficulty)
        ? parsed.difficulty
        : parsed.duelDifficulty && VALID_DIFFICULTIES.includes(parsed.duelDifficulty)
        ? parsed.duelDifficulty
        : 'normal';
    const duelDifficulty =
      parsed.duelDifficulty && VALID_DIFFICULTIES.includes(parsed.duelDifficulty)
        ? parsed.duelDifficulty
        : difficulty;
    const storyUnlockedChapter = Number.isFinite(parsed.storyUnlockedChapter)
      ? Math.max(1, Math.min(48, Math.floor(parsed.storyUnlockedChapter!)))
      : 1;
    const rawChapter = Number.isFinite(parsed.storyChapter)
      ? Math.max(1, Math.min(48, Math.floor(parsed.storyChapter!)))
      : 1;
    const storyChapter = Math.min(rawChapter, storyUnlockedChapter);

    const unlockedAchievements = Array.isArray(parsed.unlockedAchievements)
      ? Array.from(new Set(parsed.unlockedAchievements.filter((a): a is string => typeof a === 'string')))
      : [];

    const purchasedSkills = Array.isArray(parsed.purchasedSkills)
      ? Array.from(
          new Set(
            parsed.purchasedSkills.filter(
              (id): id is string => typeof id === 'string' && SHOP_SKILL_ORDER.includes(id)
            )
          )
        )
      : [];

    const sanitizeStatUpgrades = (
      rawMap: Partial<Record<PermanentStatId, number>> | undefined
    ): Record<PermanentStatId, number> => {
      const clamp = (v: unknown) =>
        Number.isFinite(v) ? Math.max(0, Math.min(10, Math.floor(v as number))) : 0;
      return {
        hp: clamp(rawMap?.hp),
        damage: clamp(rawMap?.damage),
        fireRate: clamp(rawMap?.fireRate),
        speed: clamp(rawMap?.speed),
        ram: clamp(rawMap?.ram),
        reload: clamp(rawMap?.reload),
      };
    };

    const sanitizeGearMap = <T extends string>(
      rawMap: Partial<Record<T, number>> | undefined,
      validIds: readonly T[]
    ): Partial<Record<T, number>> => {
      const out: Partial<Record<T, number>> = {};
      if (!rawMap || typeof rawMap !== 'object') return out;
      for (const id of validIds) {
        const val = rawMap[id];
        if (Number.isFinite(val) && (val as number) > 0) {
          out[id] = Math.min(9, Math.floor(val as number));
        }
      }
      return out;
    };

    return {
      bestScore: Number.isFinite(parsed.bestScore) ? Math.max(0, Math.floor(parsed.bestScore!)) : 0,
      bestWave: Number.isFinite(parsed.bestWave) ? Math.max(1, Math.floor(parsed.bestWave!)) : 1,
      bestLevel: Number.isFinite(parsed.bestLevel) ? Math.max(1, Math.floor(parsed.bestLevel!)) : 1,
      bestKills: Number.isFinite(parsed.bestKills) ? Math.max(0, Math.floor(parsed.bestKills!)) : 0,
      muted: Boolean(parsed.muted),
      autoFire: Boolean(parsed.autoFire),
      deviceMode: (parsed.deviceMode === 'pc' || parsed.deviceMode === 'phone' ? parsed.deviceMode : null) as DeviceMode | null,
      selectedVehicle: vehicle,
      credits: Number.isFinite(parsed.credits) ? Math.max(0, Math.floor(parsed.credits!)) : 0,
      cores: Number.isFinite(parsed.cores) ? Math.max(0, Math.floor(parsed.cores!)) : 0,
      parts: Number.isFinite(parsed.parts) ? Math.max(0, Math.floor(parsed.parts!)) : 0,
      statUpgrades: sanitizeStatUpgrades(parsed.statUpgrades),
      vehicleUpgrades: sanitizeGearMap(parsed.vehicleUpgrades, VEHICLE_ORDER),
      weaponUpgrades: sanitizeGearMap(parsed.weaponUpgrades, WEAPON_ORDER),
      unlockedVehicles,
      selectedWeapon: weapon,
      unlockedWeapons,
      selectedMode,
      difficulty,
      duelDifficulty,
      storyChapter,
      storyUnlockedChapter,
      duelWins: Number.isFinite(parsed.duelWins) ? Math.max(0, Math.floor(parsed.duelWins!)) : 0,
      unlockedAchievements,
      purchasedSkills,
      achievementStats: sanitizeStats(parsed.achievementStats),
    };
  } catch {
    return {
      ...DEFAULT_SAVE,
      statUpgrades: { ...DEFAULT_STAT_UPGRADES },
      vehicleUpgrades: {},
      weaponUpgrades: {},
      unlockedVehicles: ['kozak'],
      unlockedWeapons: ['dshk'],
      unlockedAchievements: [],
      purchasedSkills: [],
      achievementStats: { ...DEFAULT_ACHIEVEMENT_STATS },
    };
  }
}

export function persistSaveData(data: HighScoreData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function resetSaveData(): HighScoreData {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('steel_convoy_save_v2');
  } catch {
    // Ignore storage errors
  }
  return {
    ...DEFAULT_SAVE,
    statUpgrades: { ...DEFAULT_STAT_UPGRADES },
    vehicleUpgrades: {},
    weaponUpgrades: {},
    unlockedVehicles: ['kozak'],
    unlockedWeapons: ['dshk'],
    unlockedAchievements: [],
    purchasedSkills: [],
    achievementStats: { ...DEFAULT_ACHIEVEMENT_STATS },
  };
}
