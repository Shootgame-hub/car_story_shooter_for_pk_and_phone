export type GameMode = 'endless' | 'duel' | 'story';

export type DeviceMode = 'pc' | 'phone';

export type GameDifficulty = 'easy' | 'normal' | 'hard' | 'impossible';
export type DuelDifficulty = GameDifficulty;

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'LEVEL_UP' | 'PAUSED' | 'GAME_OVER' | 'VICTORY';

export type UnlockSource = 'shop' | 'story' | 'achievement';

export type WeaponId = string;

export type SkillId = 'nitro' | 'emp' | 'missiles' | 'overdrive';

export type EnemyType = 'bike' | 'buggy' | 'truck' | 'mortar' | 'apc' | 'boss' | 'duel_bot';

export type VehicleId = string;

export type ChassisStyle =
  | 'suv'
  | 'buggy'
  | 'truck'
  | 'tank'
  | 'interceptor'
  | 'gunship'
  | 'stealth'
  | 'fortress';

export type TurretStyle =
  | 'heavy_mg'
  | 'shotgun'
  | 'minigun'
  | 'twin_acid'
  | 'railgun'
  | 'flak'
  | 'plasma'
  | 'hydra'
  | 'flamer'
  | 'thunder'
  | 'cryo'
  | 'sawblade'
  | 'tesla'
  | 'mortar'
  | 'laser'
  | 'vortex'
  | 'omega';

export type UniqueSkillEffect =
  | 'shield'
  | 'blink'
  | 'stealth'
  | 'orbital'
  | 'timeslow'
  | 'shockwave'
  | 'berserk'
  | 'vampiric'
  | 'aura'
  | 'magnet_coins';

export interface UniqueSkillDef {
  kind: 'passive' | 'active';
  name: string;
  description: string;
  cooldown?: number; // seconds, only for active skills
  color: string;
  effect?: UniqueSkillEffect;
}

export interface VehicleDef {
  id: VehicleId;
  name: string;
  role: string;
  perk: string;
  cost: number;
  unlockSource: UnlockSource;
  unlockHint?: string;
  uniqueSkill?: UniqueSkillDef;
  chassisStyle?: ChassisStyle;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  maxHp: number;
  moveSpeed: number;
  damageMult: number;
  fireRateMult: number;
  ramDamage: number;
  armorRegen: number;
  magnetRadius: number;
  startingDrones: number;
  startingRicochet?: number;
  startingMissileBonus?: number;
  nitroCdMult: number;
  empCdMult: number;
  allSkillCdMult?: number;
  startingWeapons: WeaponId[];
  defaultWeapon: WeaponId;
  bars: {
    armor: number;
    speed: number;
    firepower: number;
    ram: number;
  };
}

export interface WeaponDef {
  id: WeaponId;
  key: string;
  name: string;
  shortName: string;
  role: string;
  cost: number;
  unlockSource: UnlockSource;
  unlockHint?: string;
  uniqueSkill?: UniqueSkillDef;
  turretStyle?: TurretStyle;
  magSize: number;
  reloadTime: number; // seconds
  baseDamage: number;
  baseFireRate: number; // shots per second
  projectileSpeed: number;
  pellets: number;
  spreadRad: number;
  pierce: number;
  splashRadius: number;
  color: string;
  tracerLength: number;
  recoil: number;
  knockback: number;
  spinUp?: boolean;
  burnDps?: number;
  homing?: boolean;
  twinBarrel?: boolean;
  ricochetBonus?: number;
  ignoreShield?: boolean;
  cryoSlow?: number; // 0..1 slow multiplier reduction
  chainLightning?: number; // extra chain targets
  gravityPull?: number; // vortex pull radius
  executeBonus?: number; // extra damage mult vs bosses & <35% HP
}

export interface SkillDef {
  id: SkillId;
  key: string;
  keyLabel: string;
  name: string;
  description: string;
  baseCooldown: number;
  color: string;
}

export type UpgradeCategory = 'weapon_unlock' | 'weapon_upgrade' | 'vehicle' | 'skill' | 'drone';

export interface UpgradeChoice {
  id: string;
  category: UpgradeCategory;
  categoryLabel: string;
  title: string;
  effectText: string;
  currentTier: number;
  maxTier: number;
  accentColor: string;
  weaponId?: WeaponId;
  skillId?: SkillId;
  iconKey: string;
}

export interface HudWeaponState {
  id: WeaponId;
  key: string;
  name: string;
  shortName: string;
  unlocked: boolean;
  level: number;
  active: boolean;
  color: string;
  spinRatio: number;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadProgress: number; // 0..1
  unlockSource: UnlockSource;
}

export interface HudSkillState {
  id: SkillId;
  keyLabel: string;
  name: string;
  cooldownLeft: number;
  maxCooldown: number;
  activeLeft: number;
  color: string;
}

export interface HudUniqueSkillState {
  kind: 'passive' | 'active';
  name: string;
  description: string;
  keyLabel: string;
  cooldownLeft: number;
  maxCooldown: number;
  activeLeft: number;
  color: string;
}

export interface ModeDef {
  id: GameMode;
  name: string;
  tagline: string;
  description: string;
  accentColor: string;
  rewardHint: string;
}

export interface DifficultyDef {
  id: GameDifficulty;
  name: string;
  description: string;
  enemyHpMult: number;
  enemyDmgMult: number;
  enemyRateMult: number;
  rewardMult: number;
  accentColor: string;
}

export interface DuelDifficultyDef {
  id: GameDifficulty;
  name: string;
  botName: string;
  botVehicle: VehicleId;
  botWeapon: WeaponId;
  hpMult: number;
  damageMult: number;
  fireRateMult: number;
  rewardCredits: number;
  dodgeChance: number;
  accentColor: string;
}

export type StorySpeakerId = 'voron' | 'iskra' | 'hrom' | 'mrak' | 'chancellor';

export interface StoryCharacterDef {
  id: StorySpeakerId;
  name: string;
  role: string;
  faction: 'ally' | 'enemy';
  accentColor: string;
  bgColor: string;
}

export interface StoryDialogueLine {
  speakerId: StorySpeakerId;
  text: string;
}

export type PermanentStatId = 'hp' | 'damage' | 'fireRate' | 'speed' | 'ram' | 'reload';

export interface PermanentStatDef {
  id: PermanentStatId;
  name: string;
  description: string;
  perLevelLabel: string;
  maxLevel: number;
  costs: number[];
  color: string;
}

export interface StoryChapterDef {
  id: number;
  chapterNumber: number; // 1..4
  levelInChapter: number; // 1..12
  chapterTitle: string;
  act: string;
  title: string;
  location: string;
  dispatch: string;
  dialogue: StoryDialogueLine[];
  bossIntroLine?: StoryDialogueLine;
  objectiveType: 'kills' | 'boss';
  isMiniBoss?: boolean;
  isChapterBoss?: boolean;
  targetKills: number;
  bossName?: string;
  bossHpScale?: number;
  enemyPool: Exclude<EnemyType, 'boss' | 'duel_bot'>[];
  spawnRateMult: number;
  waveScale: number;
  rewardCredits: number;
  unlockKind: 'vehicle' | 'weapon' | 'credits';
  unlockVehicleId?: VehicleId;
  unlockWeaponId?: WeaponId;
  sandColor: string;
  duneColor: string;
  shoulderColor: string;
  accentColor: string;
}

export type AchievementTier = 'easy' | 'medium' | 'hard';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  tier: AchievementTier;
  tierLabel: string;
  goal: number;
  rewardCredits: number;
  statKey?: keyof AchievementStats;
  unlockVehicleId?: VehicleId;
  unlockWeaponId?: WeaponId;
  accentColor: string;
}

export interface AchievementStats {
  totalKills: number;
  bossKills: number;
  miniBossKills: number;
  chapterBossKills: number;
  duelWins: number;
  hardDuelWins: number;
  storyCompleted: number;
  bestWave: number;
  bestLevel: number;
  bestScore: number;
  totalCreditsEarned: number;
  impossibleRunsWon: number;
  skillsUsed: number;
  perfectDuel: number; // 1 if won a duel with >=80% HP
  reloadsCount: number;
  maxCombo: number;
  vehiclesOwned: number;
  weaponsOwned: number;
  distanceTotalKm: number;
}

export interface DuelHudState {
  botName: string;
  botVehicleName: string;
  botWeaponName: string;
  botHp: number;
  botMaxHp: number;
  botShield: number;
  rewardCredits: number;
  difficultyName: string;
}

export interface StoryHudState {
  chapterId: number;
  chapterNumber: number;
  levelInChapter: number;
  chapterTitle: string;
  totalChapters: number;
  act: string;
  title: string;
  location: string;
  objectiveType: 'kills' | 'boss';
  progress: number;
  target: number;
  rewardCredits: number;
  dispatchText: string | null;
  unlockLabel: string;
}

export interface BossHudState {
  name: string;
  hp: number;
  maxHp: number;
  kind: 'miniboss' | 'boss';
}

export type ShopSkillCategory = 'combat' | 'defense' | 'mobility' | 'tactics' | 'economy';

export interface ShopSkillEffect {
  hpBonus?: number;
  armorRegenBonus?: number;
  damageMultBonus?: number;
  fireRateMultBonus?: number;
  speedBonus?: number;
  ramMultBonus?: number;
  magnetBonus?: number;
  reloadSpeedBonus?: number;
  magSizeBonusPct?: number;
  skillCdReduction?: number;
  ricochetBonus?: number;
  pierceBonus?: number;
  extraPellets?: number;
  startingDrones?: number;
  startingMissiles?: number;
  creditMultBonus?: number;
  xpMultBonus?: number;
  critChance?: number;
  damageReduction?: number;
  lifeOnKill?: number;
  bossDamageBonus?: number;
  empRadiusBonus?: number;
  overdriveHealBonus?: number;
}

export interface ShopSkillDef {
  id: string;
  tier: 1 | 2 | 3 | 4 | 5;
  category: ShopSkillCategory;
  categoryLabel: string;
  name: string;
  description: string;
  cost: number;
  color: string;
  effect: ShopSkillEffect;
}

export interface HudSnapshot {
  gameState: GameState;
  mode: GameMode;
  difficulty: GameDifficulty;
  duelDifficulty: GameDifficulty;
  storyChapter: number;
  storyUnlockedChapter: number;
  duelWins: number;
  duel: DuelHudState | null;
  story: StoryHudState | null;
  victoryTitle: string | null;
  victorySubtitle: string | null;
  victoryUnlockText: string | null;
  hasNextChapter: boolean;
  hp: number;
  maxHp: number;
  xp: number;
  xpToNext: number;
  level: number;
  score: number;
  kills: number;
  wave: number;
  elapsedSec: number;
  distanceKm: number;
  combo: number;
  activeWeapon: WeaponId;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadProgress: number;
  weapons: HudWeaponState[];
  skills: HudSkillState[];
  uniqueSkill: HudUniqueSkillState | null;
  levelUpChoices: UpgradeChoice[];
  boss: BossHudState | null;
  briefingActive: boolean;
  briefingLines: StoryDialogueLine[];
  briefingIndex: number;
  bossRadioLine: StoryDialogueLine | null;
  muted: boolean;
  autoFire: boolean;
  deviceMode: DeviceMode | null;
  drones: number;
  waveBannerText: string | null;
  toastText: string | null;
  isNewBest: boolean;
  bestScore: number;
  bestWave: number;
  bestLevel: number;
  bestKills: number;
  selectedVehicle: VehicleId;
  credits: number;
  runCredits: number;
  runBonusCredits: number;
  cores: number;
  parts: number;
  runCores: number;
  runParts: number;
  statUpgrades: Record<PermanentStatId, number>;
  vehicleUpgrades: Partial<Record<VehicleId, number>>;
  weaponUpgrades: Partial<Record<WeaponId, number>>;
  purchasedSkills: string[];
  unlockedVehicles: VehicleId[];
  selectedWeapon: WeaponId;
  unlockedWeapons: WeaponId[];
  unlockedAchievements: string[];
  achievementStats: AchievementStats;
  newAchievements: string[];
}

export interface HighScoreData {
  bestScore: number;
  bestWave: number;
  bestLevel: number;
  bestKills: number;
  muted: boolean;
  autoFire: boolean;
  deviceMode: DeviceMode | null;
  selectedVehicle: VehicleId;
  credits: number;
  cores: number;
  parts: number;
  statUpgrades: Record<PermanentStatId, number>;
  vehicleUpgrades: Partial<Record<VehicleId, number>>;
  weaponUpgrades: Partial<Record<WeaponId, number>>;
  purchasedSkills: string[];
  unlockedVehicles: VehicleId[];
  selectedWeapon: WeaponId;
  unlockedWeapons: WeaponId[];
  selectedMode: GameMode;
  difficulty: GameDifficulty;
  duelDifficulty: GameDifficulty;
  storyChapter: number;
  storyUnlockedChapter: number;
  duelWins: number;
  unlockedAchievements: string[];
  achievementStats: AchievementStats;
}

export interface PlayerStats {
  maxHp: number;
  armorRegen: number;
  moveSpeed: number;
  damageMult: number;
  fireRateMult: number;
  magnetRadius: number;
  ramDamage: number;
  ricochet: number;
  pierceBonus: number;
  extraPellets: number;
  drones: number;
  spreadMult: number;
}

export interface SkillStats {
  nitroCdMult: number;
  nitroDurationBonus: number;
  nitroFireTrail: number;
  empCdMult: number;
  empRadiusBonus: number;
  empDamage: number;
  missileCdMult: number;
  missileCount: number;
  missileDamage: number;
  overdriveCdMult: number;
  overdriveDurationBonus: number;
  overdriveHeal: number;
}
