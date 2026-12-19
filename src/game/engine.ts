import { soundEngine } from './audio';
import {
  ACHIEVEMENTS,
  CORE_DROP_CHANCE,
  CREDIT_REWARD_MULT,
  DIFFICULTIES,
  DUEL_DIFFICULTIES,
  getAchievementProgress,
  getVehicleLevelMults,
  getVehicleUpgradeCost,
  getWeaponLevelMults,
  getWeaponUpgradeCost,
  MAX_GEAR_UPGRADE_TIER,
  PART_DROP_CHANCE,
  PERMANENT_STATS,
  rollLevelUpChoices,
  SKILL_ORDER,
  SKILLS,
  STORY_CHAPTERS,
  VEHICLES,
  WEAPON_ORDER,
  WEAPONS,
} from './catalog';
import { aggregateShopSkillBonuses, SHOP_SKILLS_BY_ID } from './skillsShop';
import { loadSaveData, persistSaveData, resetSaveData } from './storage';
import type {
  DeviceMode,
  EnemyType,
  GameDifficulty,
  GameMode,
  GameState,
  HighScoreData,
  HudSnapshot,
  PermanentStatId,
  PlayerStats,
  SkillId,
  SkillStats,
  StoryChapterDef,
  StoryDialogueLine,
  UpgradeChoice,
  VehicleId,
  WeaponId,
} from './types';

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  damage: number;
  pierceLeft: number;
  ricochetLeft: number;
  splashRadius: number;
  burnDps: number;
  knockback: number;
  color: string;
  length: number;
  radius: number;
  life: number;
  weaponId: WeaponId | 'drone' | 'missile';
  hitIds: Set<number>;
  isMissile?: boolean;
  targetId?: number | null;
  ignoreShield?: boolean;
  cryoSlow?: number;
  chainLightning?: number;
  gravityPull?: number;
  executeBonus?: number;
}

interface EnemyBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  life: number;
  kind: 'tracer' | 'rocket';
  targetX?: number;
  targetY?: number;
  startX?: number;
  startY?: number;
  flightTime?: number;
  maxFlightTime?: number;
  blastRadius?: number;
}

interface Enemy {
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  angle: number;
  turretAngle: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  speed: number;
  damage: number;
  xpValue: number;
  scoreValue: number;
  fireTimer: number;
  phase: number;
  hitFlash: number;
  stunTimer: number;
  burnTimer: number;
  burnDps: number;
  cryoTimer: number;
  telegraphTimer: number;
  laneTargetX: number;
  ramming: boolean;
  bossBurstCount?: number;
  bossName?: string;
  isMiniBoss?: boolean;
  // Duel bot metadata
  botName?: string;
  botVehicleId?: VehicleId;
  botWeaponId?: WeaponId;
  botDashTimer?: number;
  botDashCooldown?: number;
  botSkillTimer?: number;
  botDodgeDir?: number;
  botDodgeTimer?: number;
  botFireRateMult?: number;
  botDodgeChance?: number;
  botRecoil?: number;
  botMuzzleTimer?: number;
  botBurstCount?: number;
}

interface Pickup {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'xp' | 'xp_big' | 'repair' | 'magnet' | 'coin' | 'core' | 'part';
  value: number;
  life: number;
  spin: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  sizeEnd: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  drag?: number;
  kind?: 'circle' | 'spark' | 'smoke' | 'ring';
}

interface ShellCasing {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  life: number;
  maxLife: number;
  color: string;
}

interface SkidMark {
  x: number;
  y: number;
  width: number;
  length: number;
  alpha: number;
}

interface Crater {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

interface RoadProp {
  side: -1 | 1;
  offsetX: number;
  y: number;
  kind: 'rock' | 'cactus' | 'bush' | 'mesa' | 'milepost';
  size: number;
  seed: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface EmpWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

export class ConvoyEngine {
  private static readonly ENEMY_POWER_MULT = 3;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private roadLeft = 260;
  private roadRight = 1020;
  private roadWidth = 760;

  private rafId: number | null = null;
  private lastFrameTime = 0;
  private hudEmitTimer = 0;
  private nextEntityId = 1;

  private save: HighScoreData;
  private gameState: GameState = 'TITLE_MENU';

  // World scroll & pacing
  private scrollY = 0;
  private baseRoadSpeed = 320;
  private roadSpeed = 320;
  private elapsedSec = 0;
  private distanceKm = 0;
  private wave = 1;
  private waveTimer = 0;
  private waveDuration = 28;
  private waveBannerText: string | null = null;
  private waveBannerTimer = 0;
  private spawnTimer = 0;
  private bossSpawnedForWave = 0;

  // Mode state
  private activeMode: GameMode = 'endless';
  private activeDifficulty: GameDifficulty = 'normal';
  private activeDuelDifficulty: GameDifficulty = 'normal';
  private activeStoryChapter = 1;
  private storyKills = 0;
  private storyBossSpawned = false;
  private storyDispatchText: string | null = null;
  private storyDispatchTimer = 0;
  private briefingActive = false;
  private briefingLines: StoryDialogueLine[] = [];
  private briefingIndex = 0;
  private bossRadioLine: StoryDialogueLine | null = null;
  private bossRadioTimer = 0;
  private duelSupplyTimer = 0;
  private victoryTitle: string | null = null;
  private victorySubtitle: string | null = null;
  private victoryUnlockText: string | null = null;
  private toastText: string | null = null;
  private toastTimer = 0;
  private runNewAchievements: string[] = [];

  // Player state
  private px = 640;
  private py = 540;
  private pvx = 0;
  private pvy = 0;
  private pTilt = 0;
  private hp = 120;
  private xp = 0;
  private xpToNext = 60;
  private level = 1;
  private score = 0;
  private kills = 0;
  private runCredits = 0;
  private runBonusCredits = 0;
  private runCores = 0;
  private runParts = 0;
  private previewVehicle: VehicleId = 'kozak';
  private previewWeapon: WeaponId = 'dshk';
  private combo = 0;
  private comboTimer = 0;
  private isNewBest = false;
  private invulnTimer = 0;
  private hitFlash = 0;
  private recoilOffset = 0;
  private muzzleFlashTimer = 0;
  private muzzleAngle = -Math.PI / 2;
  private turretAngle = -Math.PI / 2;
  private fireCooldown = 0;
  private vulcanSpin = 0;
  private droneFireTimers: number[] = [0, 0, 0];
  private droneOrbitAngle = 0;
  private nitroFireTimer = 0;

  // Reload & Unique Vehicle Skill state
  private magSizeMult = 1;
  private reloadMult = 1;
  private weaponAmmo: Record<WeaponId, number> = this.createInitialWeaponAmmo();
  private reloading = false;
  private reloadTimer = 0;
  private reloadDuration = 1;
  private uniqueCooldown = 0;
  private uniqueActive = 0;
  private stealthActive = 0;
  private timeSlowActive = 0;
  private auraTimer = 0;

  // Weapons & Upgrades
  private activeWeapon: WeaponId = 'dshk';
  private unlockedWeapons = new Set<WeaponId>(['dshk']);
  private weaponLevels: Record<WeaponId, number> = this.createEmptyWeaponLevels();
  private upgradeTiers: Record<string, number> = {};
  private levelUpChoices: UpgradeChoice[] = [];
  private stats: PlayerStats = this.defaultPlayerStats();
  private skillStats: SkillStats = this.defaultSkillStats();

  // Skill cooldowns & active timers
  private skillCooldowns: Record<SkillId, number> = {
    nitro: 0,
    emp: 0,
    missiles: 0,
    overdrive: 0,
  };
  private skillActive: Record<SkillId, number> = {
    nitro: 0,
    emp: 0,
    missiles: 0,
    overdrive: 0,
  };

  // Screen shake
  private shakeTime = 0;
  private shakeIntensity = 0;
  private damageVignette = 0;

  // Entities
  private bullets: Bullet[] = [];
  private enemyBullets: EnemyBullet[] = [];
  private enemies: Enemy[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private casings: ShellCasing[] = [];
  private skids: SkidMark[] = [];
  private craters: Crater[] = [];
  private props: RoadProp[] = [];
  private floatingTexts: FloatingText[] = [];
  private empWaves: EmpWave[] = [];
  private lightningArcs: { x1: number; y1: number; x2: number; y2: number; life: number; maxLife: number; color: string }[] = [];
  private skidTimer = 0;
  private dustTimer = 0;

  // Input state
  private keys = new Set<string>();
  private mouseX = 640;
  private mouseY = 260;
  private mouseDown = false;
  private touchActive = false;
  private touchId: number | null = null;
  private touchOffsetX = 0;
  private touchOffsetY = 0;
  private joyX = 0;
  private joyY = 0;
  private touchFireButton = false;
  private touchAimActive = false;

  // Cracks cache for asphalt texture
  private roadCracks: { relX: number; y: number; len: number; angle: number }[] = [];

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;

    this.save = loadSaveData();
    soundEngine.setMuted(this.save.muted);
    this.previewVehicle = this.save.selectedVehicle;
    this.previewWeapon = this.save.selectedWeapon;
    this.activeWeapon = this.save.selectedWeapon;
    this.activeMode = this.save.selectedMode;
    this.activeDifficulty = this.save.difficulty;
    this.activeDuelDifficulty = this.save.difficulty;
    this.activeStoryChapter = this.save.storyChapter;
    this.weaponAmmo = this.createInitialWeaponAmmo();

    this.resize();
    this.initScenery();
    this.resetPlayerPosition();
    this.bindEvents();
    this.emitHud(true);
    this.startLoop();
  }

  private createEmptyWeaponLevels(): Record<WeaponId, number> {
    const out = {} as Record<WeaponId, number>;
    for (const id of WEAPON_ORDER) out[id] = 0;
    return out;
  }

  private getShopBonuses() {
    return aggregateShopSkillBonuses(this.save?.purchasedSkills ?? []);
  }

  private getEffectiveMagSize(weaponId: WeaponId): number {
    const tier = this.save?.weaponUpgrades?.[weaponId] ?? 0;
    const bonus = getWeaponLevelMults(tier).magBonus;
    const magPct = this.getShopBonuses().magSizeBonusPct;
    return Math.max(1, Math.round((WEAPONS[weaponId].magSize + bonus) * (this.magSizeMult + magPct)));
  }

  private getEffectiveReloadTime(weaponId: WeaponId): number {
    const tier = this.save?.weaponUpgrades?.[weaponId] ?? 0;
    const weaponReloadMult = getWeaponLevelMults(tier).reloadMult;
    const statReloadMult = Math.max(0.45, 1 - (this.save?.statUpgrades?.reload ?? 0) * 0.05);
    const skillReloadMult = Math.max(0.45, 1 - this.getShopBonuses().reloadSpeedBonus);
    return Math.max(
      0.25,
      WEAPONS[weaponId].reloadTime * this.reloadMult * weaponReloadMult * statReloadMult * skillReloadMult
    );
  }

  private createInitialWeaponAmmo(): Record<WeaponId, number> {
    const out = {} as Record<WeaponId, number>;
    for (const id of WEAPON_ORDER) {
      out[id] = this.getEffectiveMagSize(id);
    }
    return out;
  }

  public selectMode(mode: GameMode): void {
    this.save.selectedMode = mode;
    this.activeMode = mode;
    persistSaveData(this.save);
    soundEngine.playWeaponSwitch();
    this.emitHud(true);
  }

  public selectDifficulty(diff: GameDifficulty): void {
    this.save.difficulty = diff;
    this.save.duelDifficulty = diff;
    this.activeDifficulty = diff;
    this.activeDuelDifficulty = diff;
    persistSaveData(this.save);
    soundEngine.playWeaponSwitch();
    this.emitHud(true);
  }

  public selectDuelDifficulty(diff: GameDifficulty): void {
    this.selectDifficulty(diff);
  }

  public selectStoryChapter(chapterId: number): void {
    const clamped = Math.max(1, Math.min(this.save.storyUnlockedChapter, Math.floor(chapterId)));
    this.save.storyChapter = clamped;
    this.activeStoryChapter = clamped;
    persistSaveData(this.save);
    soundEngine.playWeaponSwitch();
    this.emitHud(true);
  }

  public startNextStoryChapter(): void {
    const next = Math.min(STORY_CHAPTERS.length, this.activeStoryChapter + 1);
    this.save.selectedMode = 'story';
    this.activeMode = 'story';
    this.save.storyChapter = next;
    this.activeStoryChapter = next;
    persistSaveData(this.save);
    this.startNewGame();
  }

  public selectVehicle(vehicleId: VehicleId): void {
    if (!VEHICLES[vehicleId]) return;
    this.previewVehicle = vehicleId;
    const isUnlocked = this.save.unlockedVehicles.includes(vehicleId);
    if (isUnlocked) {
      this.save.selectedVehicle = vehicleId;
      persistSaveData(this.save);
    }
    soundEngine.playWeaponSwitch();
    this.emitHud(true);
  }

  public buyVehicle(vehicleId: VehicleId): boolean {
    const def = VEHICLES[vehicleId];
    if (!def) return false;
    if (this.save.unlockedVehicles.includes(vehicleId)) {
      this.selectVehicle(vehicleId);
      return true;
    }
    if (def.unlockSource !== 'shop') return false;
    if (this.save.credits < def.cost) return false;

    this.save.credits -= def.cost;
    this.save.unlockedVehicles = [...this.save.unlockedVehicles, vehicleId];
    this.save.selectedVehicle = vehicleId;
    this.previewVehicle = vehicleId;
    this.checkAchievements();
    persistSaveData(this.save);
    soundEngine.playPurchase();
    this.emitHud(true);
    return true;
  }

  public selectStartWeapon(weaponId: WeaponId): void {
    if (!WEAPONS[weaponId]) return;
    this.previewWeapon = weaponId;
    const isUnlocked = this.save.unlockedWeapons.includes(weaponId);
    if (isUnlocked) {
      this.save.selectedWeapon = weaponId;
      persistSaveData(this.save);
    }
    if (this.gameState === 'TITLE_MENU') {
      this.activeWeapon = weaponId;
    }
    soundEngine.playWeaponSwitch();
    this.emitHud(true);
  }

  public buyWeapon(weaponId: WeaponId): boolean {
    const def = WEAPONS[weaponId];
    if (!def) return false;
    if (this.save.unlockedWeapons.includes(weaponId)) {
      this.selectStartWeapon(weaponId);
      return true;
    }
    if (def.unlockSource !== 'shop') return false;
    if (this.save.credits < def.cost) return false;

    this.save.credits -= def.cost;
    this.save.unlockedWeapons = [...this.save.unlockedWeapons, weaponId];
    this.save.selectedWeapon = weaponId;
    this.previewWeapon = weaponId;
    if (this.gameState === 'TITLE_MENU') {
      this.activeWeapon = weaponId;
    }
    this.checkAchievements();
    persistSaveData(this.save);
    soundEngine.playPurchase();
    this.emitHud(true);
    return true;
  }

  public upgradePermanentStat(statId: PermanentStatId): boolean {
    const def = PERMANENT_STATS[statId];
    if (!def) return false;
    const cur = this.save.statUpgrades[statId] ?? 0;
    if (cur >= def.maxLevel) return false;
    const cost = def.costs[cur] ?? def.costs[def.costs.length - 1];
    if (this.save.cores < cost) return false;

    this.save.cores -= cost;
    this.save.statUpgrades = {
      ...this.save.statUpgrades,
      [statId]: cur + 1,
    };
    this.stats = this.defaultPlayerStats();
    persistSaveData(this.save);
    soundEngine.playPurchase();
    this.emitHud(true);
    return true;
  }

  public upgradeVehicle(vehicleId: VehicleId): boolean {
    if (!VEHICLES[vehicleId]) return false;
    if (!this.save.unlockedVehicles.includes(vehicleId)) return false;
    const cur = this.save.vehicleUpgrades[vehicleId] ?? 0;
    if (cur >= MAX_GEAR_UPGRADE_TIER) return false;
    const cost = getVehicleUpgradeCost(cur);
    if (this.save.parts < cost) return false;

    this.save.parts -= cost;
    this.save.vehicleUpgrades = {
      ...this.save.vehicleUpgrades,
      [vehicleId]: cur + 1,
    };
    this.stats = this.defaultPlayerStats();
    persistSaveData(this.save);
    soundEngine.playPurchase();
    this.emitHud(true);
    return true;
  }

  public upgradeWeapon(weaponId: WeaponId): boolean {
    if (!WEAPONS[weaponId]) return false;
    if (!this.save.unlockedWeapons.includes(weaponId)) return false;
    const cur = this.save.weaponUpgrades[weaponId] ?? 0;
    if (cur >= MAX_GEAR_UPGRADE_TIER) return false;
    const cost = getWeaponUpgradeCost(cur);
    if (this.save.parts < cost) return false;

    this.save.parts -= cost;
    this.save.weaponUpgrades = {
      ...this.save.weaponUpgrades,
      [weaponId]: cur + 1,
    };
    persistSaveData(this.save);
    soundEngine.playPurchase();
    this.emitHud(true);
    return true;
  }

  public buyShopSkill(skillId: string): boolean {
    const def = SHOP_SKILLS_BY_ID[skillId];
    if (!def) return false;
    if (this.save.purchasedSkills.includes(skillId)) return false;
    if (this.save.credits < def.cost) return false;

    this.save.credits -= def.cost;
    this.save.purchasedSkills = [...this.save.purchasedSkills, skillId];
    this.stats = this.defaultPlayerStats();
    this.skillStats = this.defaultSkillStats();
    persistSaveData(this.save);
    soundEngine.playPurchase();
    this.emitHud(true);
    return true;
  }

  private defaultPlayerStats(): PlayerStats {
    const v = VEHICLES[this.save?.selectedVehicle ?? 'kozak'];
    const vMults = getVehicleLevelMults(this.save?.vehicleUpgrades?.[v.id] ?? 0);
    const st = this.save?.statUpgrades;
    const sb = this.getShopBonuses();
    return {
      maxHp: Math.round(v.maxHp * vMults.hpMult) + (st?.hp ?? 0) * 12 + sb.hpBonus,
      armorRegen: v.armorRegen + sb.armorRegenBonus,
      moveSpeed: Math.round(v.moveSpeed * vMults.speedMult) + (st?.speed ?? 0) * 14 + sb.speedBonus,
      damageMult: v.damageMult * vMults.dmgMult * (1 + (st?.damage ?? 0) * 0.06 + sb.damageMultBonus),
      fireRateMult: v.fireRateMult * (1 + (st?.fireRate ?? 0) * 0.05 + sb.fireRateMultBonus),
      magnetRadius: v.magnetRadius + sb.magnetBonus,
      ramDamage: Math.round(v.ramDamage * vMults.ramMult * (1 + (st?.ram ?? 0) * 0.15 + sb.ramMultBonus)),
      ricochet: (v.startingRicochet ?? 0) + sb.ricochetBonus,
      pierceBonus: sb.pierceBonus,
      extraPellets: sb.extraPellets,
      drones: v.startingDrones + sb.startingDrones,
      spreadMult: 1,
    };
  }

  private defaultSkillStats(): SkillStats {
    const v = VEHICLES[this.save?.selectedVehicle ?? 'kozak'];
    const sb = this.getShopBonuses();
    const skillCdFactor = Math.max(0.45, 1 - sb.skillCdReduction);
    const allCd = (v.allSkillCdMult ?? 1) * skillCdFactor;
    return {
      nitroCdMult: v.nitroCdMult * allCd,
      nitroDurationBonus: 0,
      nitroFireTrail: 0,
      empCdMult: v.empCdMult * allCd,
      empRadiusBonus: sb.empRadiusBonus,
      empDamage: 45,
      missileCdMult: allCd,
      missileCount: 4 + (v.startingMissileBonus ?? 0) + sb.startingMissiles,
      missileDamage: 90,
      overdriveCdMult: allCd,
      overdriveDurationBonus: 0,
      overdriveHeal: 25 + sb.overdriveHealBonus,
    };
  }

  public startNewGame(): void {
    soundEngine.unlock();
    this.gameState = 'PLAYING';
    this.elapsedSec = 0;
    this.distanceKm = 0;
    this.wave = 1;
    this.activeMode = this.save.selectedMode;
    this.activeDifficulty = this.save.difficulty;
    this.activeDuelDifficulty = this.save.difficulty;
    this.activeStoryChapter = Math.min(this.save.storyChapter, this.save.storyUnlockedChapter);
    this.storyKills = 0;
    this.storyBossSpawned = false;
    this.storyDispatchText = null;
    this.storyDispatchTimer = 0;
    this.briefingActive = false;
    this.briefingLines = [];
    this.briefingIndex = 0;
    this.bossRadioLine = null;
    this.bossRadioTimer = 0;
    this.duelSupplyTimer = 7.5;
    this.victoryTitle = null;
    this.victorySubtitle = null;
    this.victoryUnlockText = null;
    this.toastText = null;
    this.toastTimer = 0;
    this.runNewAchievements = [];

    const diffLabel = DIFFICULTIES[this.activeDifficulty].name;
    if (this.activeMode === 'duel') {
      const diff = DUEL_DIFFICULTIES[this.activeDuelDifficulty];
      this.waveBannerText = `Дуель: ${diff.botName} (${diff.name})`;
      this.waveBannerTimer = 2.8;
    } else if (this.activeMode === 'story') {
      const ch = this.getActiveChapter();
      this.waveBannerText = `Розділ ${ch.chapterNumber} · Рівень ${ch.levelInChapter}: ${ch.title} · ${diffLabel}`;
      this.waveBannerTimer = 2.6;
      this.storyDispatchText = ch.dispatch;
      this.storyDispatchTimer = 4.2;
      if (ch.dialogue && ch.dialogue.length > 0) {
        this.briefingActive = true;
        this.briefingLines = ch.dialogue;
        this.briefingIndex = 0;
      }
    } else {
      this.waveBannerText = `Хвиля 1 — ${diffLabel}`;
      this.waveBannerTimer = 2.6;
    }
    this.spawnTimer = 0.8;
    this.bossSpawnedForWave = 0;

    if (!this.save.unlockedVehicles.includes(this.save.selectedVehicle)) {
      this.save.selectedVehicle = 'kozak';
    }
    if (!this.save.unlockedWeapons.includes(this.save.selectedWeapon)) {
      this.save.selectedWeapon = 'dshk';
    }
    this.previewVehicle = this.save.selectedVehicle;
    this.previewWeapon = this.save.selectedWeapon;

    this.score = 0;
    this.kills = 0;
    this.runCredits = 0;
    this.runBonusCredits = 0;
    this.runCores = 0;
    this.runParts = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.isNewBest = false;
    this.invulnTimer = 0.6;
    this.hitFlash = 0;
    this.damageVignette = 0;

    // Reset all in-run level-up upgrades, weapon levels, ammo, reload modifiers & skill timers
    this.resetRunUpgrades();

    this.bullets = [];
    this.enemyBullets = [];
    this.enemies = [];
    this.pickups = [];
    this.particles = [];
    this.casings = [];
    this.skids = [];
    this.craters = [];
    this.floatingTexts = [];
    this.empWaves = [];
    this.lightningArcs = [];

    this.resetPlayerPosition();
    this.turretAngle = -Math.PI / 2;
    this.mouseX = this.px;
    this.mouseY = Math.max(80, this.py - 220);

    if (this.activeMode === 'duel') {
      this.spawnDuelBot();
    } else if (this.activeMode === 'story' && !this.briefingActive) {
      const ch = this.getActiveChapter();
      if (ch.objectiveType === 'boss') {
        this.storyBossSpawned = true;
        this.spawnBoss(ch.bossName ?? 'Сталевий Тиран', ch.bossHpScale ?? 1.85, Boolean(ch.isMiniBoss), ch.bossIntroLine);
      }
    }

    this.emitHud(true);
  }

  public advanceBriefing(): void {
    if (!this.briefingActive) return;
    if (this.briefingIndex < this.briefingLines.length - 1) {
      this.briefingIndex += 1;
      soundEngine.playWeaponSwitch();
      this.emitHud(true);
      return;
    }
    this.finishBriefing();
  }

  public skipBriefing(): void {
    if (!this.briefingActive) return;
    this.finishBriefing();
  }

  private finishBriefing(): void {
    this.briefingActive = false;
    this.lastFrameTime = performance.now();
    if (this.activeMode === 'story') {
      const ch = this.getActiveChapter();
      if (ch.objectiveType === 'boss' && !this.storyBossSpawned) {
        this.storyBossSpawned = true;
        this.spawnBoss(ch.bossName ?? 'Сталевий Тиран', ch.bossHpScale ?? 1.85, Boolean(ch.isMiniBoss), ch.bossIntroLine);
      }
    }
    this.emitHud(true);
  }

  private resetRunUpgrades(): void {
    this.stats = this.defaultPlayerStats();
    this.skillStats = this.defaultSkillStats();
    this.hp = this.stats.maxHp;
    this.xp = 0;
    this.xpToNext = 60;
    this.level = 1;
    this.upgradeTiers = {};
    this.levelUpChoices = [];
    this.recoilOffset = 0;
    this.muzzleFlashTimer = 0;
    this.vulcanSpin = 0;
    this.fireCooldown = 0;
    this.magSizeMult = 1;
    this.reloadMult = 1;
    this.reloading = false;
    this.reloadTimer = 0;
    this.reloadDuration = 1;
    this.uniqueCooldown = 0;
    this.uniqueActive = 0;
    this.stealthActive = 0;
    this.timeSlowActive = 0;
    this.auraTimer = 0;

    if (!this.save.unlockedWeapons.includes(this.save.selectedWeapon)) {
      this.save.selectedWeapon = 'dshk';
    }
    this.activeWeapon = this.save.selectedWeapon;
    this.unlockedWeapons = new Set<WeaponId>(this.save.unlockedWeapons);
    this.weaponLevels = this.createEmptyWeaponLevels();
    for (const wId of this.save.unlockedWeapons) {
      this.weaponLevels[wId] = 1;
    }
    this.weaponAmmo = this.createInitialWeaponAmmo();

    this.skillCooldowns = { nitro: 0, emp: 0, missiles: 0, overdrive: 0 };
    this.skillActive = { nitro: 0, emp: 0, missiles: 0, overdrive: 0 };
    this.joyX = 0;
    this.joyY = 0;
    this.touchFireButton = false;
    this.touchAimActive = false;
  }

  private getActiveChapter(): StoryChapterDef {
    return STORY_CHAPTERS.find((c) => c.id === this.activeStoryChapter) ?? STORY_CHAPTERS[0];
  }

  public togglePause(): void {
    if (this.gameState === 'PLAYING') {
      this.gameState = 'PAUSED';
      this.mouseDown = false;
      this.joyX = 0;
      this.joyY = 0;
      this.touchFireButton = false;
      this.touchAimActive = false;
      this.emitHud(true);
    } else if (this.gameState === 'PAUSED') {
      this.gameState = 'PLAYING';
      this.lastFrameTime = performance.now();
      this.emitHud(true);
    }
  }

  public returnToTitle(): void {
    this.gameState = 'TITLE_MENU';
    this.mouseDown = false;
    this.briefingActive = false;
    this.briefingLines = [];
    this.briefingIndex = 0;
    this.bossRadioLine = null;
    this.bossRadioTimer = 0;
    this.resetRunUpgrades();
    this.enemies = [];
    this.bullets = [];
    this.enemyBullets = [];
    this.pickups = [];
    this.empWaves = [];
    this.lightningArcs = [];
    this.resetPlayerPosition();
    this.emitHud(true);
  }

  public resetAllProgress(): void {
    this.save = resetSaveData();
    this.gameState = 'TITLE_MENU';
    this.mouseDown = false;
    this.activeMode = this.save.selectedMode;
    this.activeDifficulty = this.save.difficulty;
    this.activeDuelDifficulty = this.save.difficulty;
    this.activeStoryChapter = 1;
    this.previewVehicle = 'kozak';
    this.previewWeapon = 'dshk';
    this.storyKills = 0;
    this.storyBossSpawned = false;
    this.storyDispatchText = null;
    this.storyDispatchTimer = 0;
    this.briefingActive = false;
    this.briefingLines = [];
    this.briefingIndex = 0;
    this.bossRadioLine = null;
    this.bossRadioTimer = 0;
    this.score = 0;
    this.kills = 0;
    this.wave = 1;
    this.elapsedSec = 0;
    this.distanceKm = 0;
    this.runCredits = 0;
    this.runBonusCredits = 0;
    this.runCores = 0;
    this.runParts = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.isNewBest = false;
    this.runNewAchievements = [];
    this.toastText = null;
    this.toastTimer = 0;
    this.waveBannerText = null;
    this.waveBannerTimer = 0;
    this.victoryTitle = null;
    this.victorySubtitle = null;
    this.victoryUnlockText = null;
    this.enemies = [];
    this.bullets = [];
    this.enemyBullets = [];
    this.pickups = [];
    this.empWaves = [];
    this.lightningArcs = [];
    soundEngine.setMuted(false);
    this.resetRunUpgrades();
    this.resetPlayerPosition();
    this.emitHud(true);
  }

  public toggleMute(): void {
    this.save.muted = !this.save.muted;
    soundEngine.setMuted(this.save.muted);
    persistSaveData(this.save);
    this.emitHud(true);
  }

  public toggleAutoFire(): void {
    this.save.autoFire = !this.save.autoFire;
    persistSaveData(this.save);
    this.emitHud(true);
  }

  public setDeviceMode(mode: DeviceMode): void {
    this.save.deviceMode = mode;
    this.joyX = 0;
    this.joyY = 0;
    this.touchFireButton = false;
    this.touchAimActive = false;
    this.touchActive = false;
    this.touchId = null;
    this.mouseDown = false;
    persistSaveData(this.save);
    soundEngine.unlock();
    soundEngine.playWeaponSwitch();
    this.emitHud(true);
  }

  public setTouchMoveVector(dx: number, dy: number): void {
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      this.joyX = dx / mag;
      this.joyY = dy / mag;
    } else {
      this.joyX = dx;
      this.joyY = dy;
    }
  }

  public setTouchFiring(active: boolean): void {
    if (active) soundEngine.unlock();
    this.touchFireButton = active;
  }

  public selectWeapon(weaponId: WeaponId): void {
    if (!this.unlockedWeapons.has(weaponId)) return;
    if (this.activeWeapon === weaponId) return;
    this.activeWeapon = weaponId;
    this.reloading = false;
    this.reloadTimer = 0;
    this.fireCooldown = Math.min(this.fireCooldown, 0.08);
    this.vulcanSpin = 0.25;
    if (this.weaponAmmo[weaponId] <= 0) {
      this.reloadWeapon();
    }
    soundEngine.playWeaponSwitch();
    this.spawnFloatingText(this.px, this.py - 46, WEAPONS[weaponId].shortName, WEAPONS[weaponId].color, 13);
    this.emitHud(true);
  }

  public reloadWeapon(): void {
    if (this.gameState !== 'PLAYING') return;
    if (this.reloading) return;
    const maxAmmo = this.getEffectiveMagSize(this.activeWeapon);
    if (this.weaponAmmo[this.activeWeapon] >= maxAmmo) return;
    this.reloading = true;
    this.reloadDuration = this.getEffectiveReloadTime(this.activeWeapon);
    this.reloadTimer = this.reloadDuration;
    soundEngine.playReloadStart();
    this.spawnFloatingText(this.px, this.py - 46, 'ПЕРЕЗАРЯДКА...', '#e5e7eb', 12);
    this.emitHud(true);
  }

  public triggerUniqueSkill(): void {
    if (this.gameState !== 'PLAYING') return;
    const vDef = VEHICLES[this.save.selectedVehicle];
    const us = vDef.uniqueSkill;
    if (!us || us.kind !== 'active') return;
    if (this.uniqueCooldown > 0) return;

    soundEngine.unlock();
    const cd = us.cooldown ?? 14;
    this.uniqueCooldown = cd;
    this.save.achievementStats.skillsUsed += 1;

    const eff =
      us.effect ??
      (vDef.id === 'bastion'
        ? 'shield'
        : vDef.id === 'mirage'
        ? 'blink'
        : vDef.id === 'spectre'
        ? 'stealth'
        : vDef.id === 'aegis'
        ? 'orbital'
        : vDef.id === 'hyperion'
        ? 'timeslow'
        : 'shockwave');

    if (eff === 'shield') {
      this.uniqueActive = 4.0;
      this.invulnTimer = Math.max(this.invulnTimer, 4.0);
      soundEngine.playSkill('emp');
      this.addShake(0.25, 6);
      this.spawnFloatingText(this.px, this.py - 56, `${us.name.toUpperCase()}!`, us.color, 16);
      for (const e of this.enemies) {
        const d = Math.hypot(e.x - this.px, e.y - this.py);
        if (d < 220) {
          const ang = Math.atan2(e.y - this.py, e.x - this.px);
          e.x += Math.cos(ang) * 95;
          e.y += Math.sin(ang) * 65;
          this.damageEnemy(e, 38 * this.stats.damageMult, us.color);
        }
      }
      this.enemyBullets = this.enemyBullets.filter((b) => Math.hypot(b.x - this.px, b.y - this.py) > 200);
    } else if (eff === 'blink') {
      this.uniqueActive = 0.7;
      this.invulnTimer = Math.max(this.invulnTimer, 1.0);
      this.spawnSparks(this.px, this.py, us.color, 18);
      this.py = Math.max(115, this.py - 185);
      this.enemyBullets = this.enemyBullets.filter((b) => Math.hypot(b.x - this.px, b.y - this.py) > 190);
      this.spawnSparks(this.px, this.py, us.color, 20);
      soundEngine.playSkill('nitro');
      this.addShake(0.18, 5);
      this.spawnFloatingText(this.px, this.py - 52, `${us.name.toUpperCase()}!`, us.color, 15);
    } else if (eff === 'stealth') {
      this.stealthActive = 3.5;
      this.uniqueActive = 3.5;
      this.invulnTimer = Math.max(this.invulnTimer, 3.5);
      soundEngine.playSkill('emp');
      this.spawnFloatingText(this.px, this.py - 54, `${us.name.toUpperCase()} +55% УРОНУ`, us.color, 15);
    } else if (eff === 'orbital') {
      this.uniqueActive = 1.2;
      soundEngine.playSkill('missiles');
      this.addShake(0.45, 9);
      this.spawnFloatingText(this.px, this.py - 56, `${us.name.toUpperCase()}!`, us.color, 16);
      for (let i = 0; i < 7; i++) {
        const target = this.enemies[i % Math.max(1, this.enemies.length)];
        const tx = target ? target.x + (Math.random() - 0.5) * 40 : this.roadLeft + 80 + Math.random() * (this.roadWidth - 160);
        const ty = target ? target.y + (Math.random() - 0.5) * 30 : 120 + Math.random() * 280;
        this.triggerSplashDamage(tx, ty, 118, 165 * this.stats.damageMult, 20, us.color, 0);
        this.spawnExplosion(tx, ty, 1.35);
      }
    } else if (eff === 'timeslow') {
      this.timeSlowActive = 4.5;
      this.uniqueActive = 4.5;
      soundEngine.playSkill('overdrive');
      this.addShake(0.22, 5);
      this.spawnFloatingText(this.px, this.py - 56, `${us.name.toUpperCase()}!`, us.color, 16);
    } else if (eff === 'shockwave') {
      this.uniqueActive = 1.0;
      soundEngine.playSkill('emp');
      this.addShake(0.32, 7);
      this.empWaves.push({ x: this.px, y: this.py, radius: 10, maxRadius: 270, life: 0.45, maxLife: 0.45 });
      this.spawnFloatingText(this.px, this.py - 56, `${us.name.toUpperCase()}!`, us.color, 16);
      this.enemyBullets = this.enemyBullets.filter((b) => Math.hypot(b.x - this.px, b.y - this.py) > 260);
      for (const e of this.enemies) {
        if (Math.hypot(e.x - this.px, e.y - this.py) < 270) {
          e.stunTimer = Math.max(e.stunTimer, 1.6);
          this.damageEnemy(e, 75 * this.stats.damageMult, us.color);
        }
      }
    } else if (eff === 'berserk') {
      this.uniqueActive = 4.0;
      this.skillActive.overdrive = Math.max(this.skillActive.overdrive, 3.6);
      this.hp = Math.min(this.stats.maxHp, this.hp + 25);
      soundEngine.playSkill('overdrive');
      this.addShake(0.2, 5);
      this.spawnFloatingText(this.px, this.py - 56, `${us.name.toUpperCase()}!`, us.color, 16);
    }

    this.checkAchievements();
    this.emitHud(true);
  }

  public triggerSkill(skillId: SkillId): void {
    if (this.gameState !== 'PLAYING') return;
    if (this.skillCooldowns[skillId] > 0) return;

    const def = SKILLS[skillId];
    soundEngine.unlock();
    this.save.achievementStats.skillsUsed += 1;

    if (skillId === 'nitro') {
      const duration = 1.65 + this.skillStats.nitroDurationBonus;
      this.skillActive.nitro = duration;
      this.skillCooldowns.nitro = def.baseCooldown * this.skillStats.nitroCdMult;
      this.invulnTimer = Math.max(this.invulnTimer, duration + 0.15);
      this.addShake(0.28, 7);
      soundEngine.playSkill('nitro');
      this.spawnFloatingText(this.px, this.py - 52, 'НІТРО!', '#f97316', 16);
      for (let i = 0; i < 18; i++) {
        this.particles.push({
          x: this.px + (Math.random() - 0.5) * 26,
          y: this.py + 28,
          vx: (Math.random() - 0.5) * 90,
          vy: 160 + Math.random() * 200,
          size: 8 + Math.random() * 6,
          sizeEnd: 2,
          color: i % 2 === 0 ? '#f97316' : '#fde047',
          alpha: 1,
          life: 0.35 + Math.random() * 0.2,
          maxLife: 0.55,
          kind: 'circle',
        });
      }
    } else if (skillId === 'emp') {
      const maxRadius = 285 + this.skillStats.empRadiusBonus;
      this.skillCooldowns.emp = def.baseCooldown * this.skillStats.empCdMult;
      this.empWaves.push({
        x: this.px,
        y: this.py,
        radius: 18,
        maxRadius,
        life: 0.55,
        maxLife: 0.55,
      });
      soundEngine.playSkill('emp');
      this.addShake(0.22, 6);
      this.spawnFloatingText(this.px, this.py - 52, 'ЕМІ-ХВИЛЯ!', '#38bdf8', 16);

      // Erase enemy projectiles inside EMP radius
      this.enemyBullets = this.enemyBullets.filter((b) => {
        const dist = Math.hypot(b.x - this.px, b.y - this.py);
        if (dist <= maxRadius) {
          this.spawnSparks(b.x, b.y, '#38bdf8', 4);
          return false;
        }
        return true;
      });

      // Stun, strip shields, and damage enemies
      for (const e of this.enemies) {
        const dist = Math.hypot(e.x - this.px, e.y - this.py);
        if (dist <= maxRadius + Math.max(e.width, e.height) * 0.4) {
          if (e.shield > 0) {
            e.shield = 0;
            this.spawnFloatingText(e.x, e.y - 26, 'ЩИТ ЗНЯТО', '#38bdf8', 12);
          }
          e.stunTimer = Math.max(e.stunTimer, e.type === 'boss' ? 1.1 : 2.6);
          this.damageEnemy(e, this.skillStats.empDamage, '#38bdf8');
        }
      }
    } else if (skillId === 'missiles') {
      this.skillCooldowns.missiles = def.baseCooldown * this.skillStats.missileCdMult;
      soundEngine.playSkill('missiles');
      const count = this.skillStats.missileCount;
      this.spawnFloatingText(this.px, this.py - 52, `ЗАЛП x${count}!`, '#ef4444', 16);

      for (let i = 0; i < count; i++) {
        const spreadAngle = -Math.PI / 2 + ((i - (count - 1) / 2) / Math.max(1, count - 1)) * 1.4;
        const target = this.pickMissileTarget(i);
        this.bullets.push({
          x: this.px + (i % 2 === 0 ? -20 : 20),
          y: this.py,
          vx: Math.cos(spreadAngle) * 320,
          vy: Math.sin(spreadAngle) * 320,
          angle: spreadAngle,
          damage: this.skillStats.missileDamage * this.stats.damageMult,
          pierceLeft: 1,
          ricochetLeft: 0,
          splashRadius: 92,
          burnDps: 0,
          knockback: 120,
          color: '#ef4444',
          length: 16,
          radius: 7,
          life: 3.4,
          weaponId: 'missile',
          hitIds: new Set(),
          isMissile: true,
          targetId: target ? target.id : null,
        });
      }
    } else if (skillId === 'overdrive') {
      const duration = 5.0 + this.skillStats.overdriveDurationBonus;
      this.skillActive.overdrive = duration;
      this.skillCooldowns.overdrive = def.baseCooldown * this.skillStats.overdriveCdMult;
      // Overdrive instantly refills the active magazine!
      this.reloading = false;
      this.reloadTimer = 0;
      this.weaponAmmo[this.activeWeapon] = this.getEffectiveMagSize(this.activeWeapon);
      const healAmount = this.skillStats.overdriveHeal;
      this.hp = Math.min(this.stats.maxHp, this.hp + healAmount);
      soundEngine.playSkill('overdrive');
      this.spawnFloatingText(this.px, this.py - 52, `ФОРСАЖ +${Math.round(healAmount)} HP`, '#10b981', 16);
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        this.particles.push({
          x: this.px + Math.cos(a) * 28,
          y: this.py + Math.sin(a) * 28,
          vx: Math.cos(a) * 65,
          vy: Math.sin(a) * 65,
          size: 5,
          sizeEnd: 1,
          color: '#10b981',
          alpha: 0.9,
          life: 0.45,
          maxLife: 0.45,
          kind: 'circle',
        });
      }
    }

    this.checkAchievements();
    this.emitHud(true);
  }

  public applyUpgrade(choiceId: string): void {
    if (this.gameState !== 'LEVEL_UP') return;
    const choice = this.levelUpChoices.find((c) => c.id === choiceId);
    if (!choice) return;

    soundEngine.unlock();

    if (choice.category === 'weapon_unlock' && choice.weaponId) {
      this.unlockedWeapons.add(choice.weaponId);
      this.weaponLevels[choice.weaponId] = 1;
      this.activeWeapon = choice.weaponId;
      this.vulcanSpin = 0.25;
      soundEngine.playWeaponSwitch();
      this.spawnFloatingText(this.px, this.py - 56, `НОВИЙ: ${WEAPONS[choice.weaponId].shortName}`, WEAPONS[choice.weaponId].color, 17);
    } else if (choice.id === 'fallback_repair') {
      this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.maxHp * 0.5);
      this.score += 250;
    } else {
      this.upgradeTiers[choice.id] = (this.upgradeTiers[choice.id] ?? 0) + 1;
      if (choice.category === 'weapon_upgrade' && choice.weaponId) {
        this.weaponLevels[choice.weaponId] = (this.weaponLevels[choice.weaponId] ?? 1) + 1;
      } else {
        switch (choice.id) {
          case 'mod_caliber':
          this.stats.damageMult += 0.16;
          break;
        case 'mod_firerate':
          this.stats.fireRateMult += 0.14;
          break;
        case 'mod_loader':
          this.reloadMult *= 0.8;
          this.magSizeMult *= 1.2;
          this.reloading = false;
          this.reloadTimer = 0;
          this.weaponAmmo[this.activeWeapon] = this.getEffectiveMagSize(this.activeWeapon);
          break;
        case 'mod_ricochet':
          this.stats.ricochet += 1;
          break;
        case 'mod_stabilizer':
          this.stats.spreadMult *= 0.78;
          this.stats.pierceBonus += 1;
          break;
        case 'veh_armor':
          this.stats.maxHp += 35;
          this.hp = Math.min(this.stats.maxHp, this.hp + 35);
          break;
        case 'veh_regen':
          this.stats.armorRegen += 2.2;
          break;
        case 'veh_engine':
          this.stats.moveSpeed *= 1.14;
          this.skillStats.nitroCdMult *= 0.88;
          break;
        case 'veh_magnet':
          this.stats.magnetRadius *= 1.45;
          break;
        case 'veh_spikes':
          this.stats.ramDamage *= 1.6;
          this.skillStats.nitroFireTrail += 1;
          break;
        case 'sk_emp':
          this.skillStats.empRadiusBonus += 90;
          this.skillStats.empDamage += 35;
          this.skillStats.empCdMult *= 0.85;
          break;
        case 'sk_missiles':
          this.skillStats.missileCount += 2;
          this.skillStats.missileDamage *= 1.25;
          break;
        case 'sk_overdrive':
          this.skillStats.overdriveDurationBonus += 2.0;
          this.skillStats.overdriveHeal += 15;
          break;
        case 'sk_nitro':
          this.skillStats.nitroCdMult *= 0.8;
          this.skillStats.nitroDurationBonus += 0.45;
          break;
          case 'drone_wingman':
            this.stats.drones = Math.min(3, this.stats.drones + 1);
            break;
        }
      }
      this.spawnFloatingText(this.px, this.py - 56, choice.title, choice.accentColor, 15);
    }

    this.levelUpChoices = [];
    this.gameState = 'PLAYING';
    this.invulnTimer = Math.max(this.invulnTimer, 0.8);
    this.lastFrameTime = performance.now();
    this.emitHud(true);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.unbindEvents();
  }

  private resize = (): void => {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    this.width = Math.max(360, Math.floor(rect?.width ?? window.innerWidth));
    this.height = Math.max(400, Math.floor(rect?.height ?? window.innerHeight));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    // Keep comfortable road width with scenic desert shoulders on desktop
    this.roadWidth = Math.min(820, Math.max(Math.min(this.width - 28, 340), Math.floor(this.width * 0.64)));
    this.roadLeft = Math.floor((this.width - this.roadWidth) / 2);
    this.roadRight = this.roadLeft + this.roadWidth;

    this.px = Math.max(this.roadLeft + 34, Math.min(this.roadRight - 34, this.px));
    const bottomPad = this.save?.deviceMode === 'phone' ? 188 : 130;
    this.py = Math.max(120, Math.min(this.height - bottomPad, this.py));
  };

  private resetPlayerPosition(): void {
    this.px = this.width / 2;
    const targetY = this.save?.deviceMode === 'phone' ? this.height * 0.62 : this.height * 0.72;
    const bottomPad = this.save?.deviceMode === 'phone' ? 210 : 175;
    this.py = Math.min(this.height - bottomPad, targetY);
    this.pvx = 0;
    this.pvy = 0;
    this.pTilt = 0;
  }

  private initScenery(): void {
    this.props = [];
    for (let i = 0; i < 36; i++) {
      this.spawnProp(Math.random() * (this.height + 240) - 120);
    }
    this.roadCracks = [];
    for (let i = 0; i < 42; i++) {
      this.roadCracks.push({
        relX: 0.08 + Math.random() * 0.84,
        y: Math.random() * (this.height + 200),
        len: 16 + Math.random() * 34,
        angle: (Math.random() - 0.5) * 1.4,
      });
    }
  }

  private spawnProp(y: number): void {
    const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
    const roll = Math.random();
    let kind: RoadProp['kind'] = 'rock';
    if (roll < 0.08) kind = 'milepost';
    else if (roll < 0.24) kind = 'mesa';
    else if (roll < 0.48) kind = 'cactus';
    else if (roll < 0.74) kind = 'bush';

    const offsetX = kind === 'milepost' ? 22 + Math.random() * 10 : 48 + Math.random() * 260;
    this.props.push({
      side,
      offsetX,
      y,
      kind,
      size: kind === 'mesa' ? 44 + Math.random() * 38 : 14 + Math.random() * 18,
      seed: Math.random() * 100,
    });
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    soundEngine.unlock();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (this.gameState === 'PLAYING' && this.briefingActive) {
      if (e.code === 'Escape') {
        this.skipBriefing();
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        this.advanceBriefing();
        return;
      }
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (this.gameState === 'PLAYING' || this.gameState === 'PAUSED') {
        this.togglePause();
        return;
      }
    }

    if (this.gameState === 'LEVEL_UP') {
      if (e.code === 'Digit1' && this.levelUpChoices[0]) this.applyUpgrade(this.levelUpChoices[0].id);
      if (e.code === 'Digit2' && this.levelUpChoices[1]) this.applyUpgrade(this.levelUpChoices[1].id);
      if (e.code === 'Digit3' && this.levelUpChoices[2]) this.applyUpgrade(this.levelUpChoices[2].id);
      return;
    }

    this.keys.add(e.code);

    if (this.gameState === 'PLAYING') {
      const unlockedList = WEAPON_ORDER.filter((id) => this.unlockedWeapons.has(id));
      if (e.code.startsWith('Digit')) {
        const digit = e.code === 'Digit0' ? 9 : Number(e.code.replace('Digit', '')) - 1;
        if (!Number.isNaN(digit) && digit >= 0 && digit < unlockedList.length) {
          this.selectWeapon(unlockedList[digit]);
        }
      } else if (e.code === 'BracketLeft' || e.code === 'BracketRight') {
        if (unlockedList.length > 1) {
          const idx = unlockedList.indexOf(this.activeWeapon);
          const dir = e.code === 'BracketRight' ? 1 : -1;
          this.selectWeapon(unlockedList[(idx + dir + unlockedList.length) % unlockedList.length]);
        }
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.triggerSkill('nitro');
      else if (e.code === 'KeyQ') this.triggerSkill('emp');
      else if (e.code === 'KeyE') this.triggerSkill('missiles');
      else if (e.code === 'KeyR') this.triggerSkill('overdrive');
      else if (e.code === 'KeyG') this.reloadWeapon();
      else if (e.code === 'KeyC') this.triggerUniqueSkill();
      else if (e.code === 'KeyF') this.toggleAutoFire();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onMouseMove = (e: MouseEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = e.clientX - rect.left;
    this.mouseY = e.clientY - rect.top;
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (e.button !== 0) return;
    soundEngine.unlock();
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = e.clientX - rect.left;
    this.mouseY = e.clientY - rect.top;
    if (this.gameState === 'PLAYING') {
      this.mouseDown = true;
    }
  };

  private onMouseUp = (): void => {
    this.mouseDown = false;
  };

  private onWheel = (e: WheelEvent): void => {
    if (this.gameState !== 'PLAYING') return;
    const unlocked = WEAPON_ORDER.filter((id) => this.unlockedWeapons.has(id));
    if (unlocked.length <= 1) return;
    const idx = unlocked.indexOf(this.activeWeapon);
    const dir = e.deltaY > 0 ? 1 : -1;
    const next = unlocked[(idx + dir + unlocked.length) % unlocked.length];
    this.selectWeapon(next);
  };

  private onTouchStart = (e: TouchEvent): void => {
    if (this.gameState !== 'PLAYING') return;
    soundEngine.unlock();
    const t = e.changedTouches[0];
    if (!t) return;
    const rect = this.canvas.getBoundingClientRect();
    const tx = t.clientX - rect.left;
    const ty = t.clientY - rect.top;

    if (this.save.deviceMode === 'phone') {
      // On Phone mode, virtual joystick handles movement; touching the playfield aims & fires there
      this.touchId = t.identifier;
      this.touchAimActive = true;
      this.mouseX = tx;
      this.mouseY = ty;
      return;
    }

    this.touchActive = true;
    this.touchId = t.identifier;
    this.touchOffsetX = this.px - tx;
    this.touchOffsetY = this.py - ty;
    this.mouseDown = true;
  };

  private onTouchMove = (e: TouchEvent): void => {
    if (this.gameState !== 'PLAYING') return;
    if (this.save.deviceMode === 'phone') {
      if (!this.touchAimActive) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.touchId) {
          e.preventDefault();
          const rect = this.canvas.getBoundingClientRect();
          this.mouseX = t.clientX - rect.left;
          this.mouseY = t.clientY - rect.top;
          break;
        }
      }
      return;
    }
    if (!this.touchActive) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.touchId) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        this.px = Math.max(this.roadLeft + 30, Math.min(this.roadRight - 30, t.clientX - rect.left + this.touchOffsetX));
        this.py = Math.max(100, Math.min(this.height - 135, t.clientY - rect.top + this.touchOffsetY));
        break;
      }
    }
  };

  private onTouchEnd = (e: TouchEvent): void => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === this.touchId) {
        this.touchActive = false;
        this.touchAimActive = false;
        this.touchId = null;
        this.mouseDown = false;
        break;
      }
    }
  };

  private onBlur = (): void => {
    this.keys.clear();
    this.mouseDown = false;
    this.joyX = 0;
    this.joyY = 0;
    this.touchFireButton = false;
    this.touchAimActive = false;
    this.touchActive = false;
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.resize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: true });
    this.canvas.addEventListener('touchstart', this.onTouchStart, { passive: true });
    this.canvas.addEventListener('touchmove', this.onTouchMove, { passive: false });
    window.addEventListener('touchend', this.onTouchEnd);
  }

  private unbindEvents(): void {
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
    this.canvas.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
  }

  private startLoop(): void {
    this.lastFrameTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dt: number): void {
    if (this.gameState === 'TITLE_MENU') {
      // Gentle living highway backdrop behind title screen
      this.scrollY += 220 * dt;
      this.updateScenery(dt, 220);
      this.turretAngle = -Math.PI / 2 + Math.sin(performance.now() * 0.0007) * 0.45;
      return;
    }

    if (this.gameState !== 'PLAYING') {
      return;
    }

    if (this.briefingActive) {
      // Gently scroll the highway while characters speak in the pre-level briefing
      this.scrollY += 160 * dt;
      this.updateScenery(dt, 160);
      this.turretAngle = -Math.PI / 2 + Math.sin(performance.now() * 0.001) * 0.16;
      return;
    }

    this.elapsedSec += dt;

    // Road speed scales slightly with wave and Nitro boost
    const nitroBoost = this.skillActive.nitro > 0 ? 270 : 0;
    const throttleBoost = this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 70 : this.keys.has('KeyS') || this.keys.has('ArrowDown') ? -70 : 0;
    this.baseRoadSpeed = 320 + Math.min(180, (this.wave - 1) * 18);
    const targetSpeed = Math.max(200, this.baseRoadSpeed + nitroBoost + throttleBoost);
    this.roadSpeed += (targetSpeed - this.roadSpeed) * Math.min(1, dt * 6);
    this.scrollY += this.roadSpeed * dt;
    const distDelta = (this.roadSpeed * dt) / 1800;
    this.distanceKm += distDelta;
    this.save.achievementStats.distanceTotalKm += distDelta;

    // Wave / story dispatch progression
    if (this.activeMode === 'endless') {
      this.waveTimer += dt;
      const hasBoss = this.enemies.some((e) => e.type === 'boss');
      if (this.waveTimer >= this.waveDuration && !hasBoss) {
        this.wave += 1;
        this.waveTimer = 0;
        this.waveBannerText = this.wave % 4 === 0 ? `Хвиля ${this.wave} — БОС НАБЛИЖАЄТЬСЯ!` : `Хвиля ${this.wave}`;
        this.waveBannerTimer = 2.8;
      }
    }
    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer -= dt;
      if (this.waveBannerTimer <= 0) this.waveBannerText = null;
    }
    if (this.storyDispatchTimer > 0) {
      this.storyDispatchTimer -= dt;
      if (this.storyDispatchTimer <= 0) this.storyDispatchText = null;
    }
    if (this.bossRadioTimer > 0) {
      this.bossRadioTimer -= dt;
      if (this.bossRadioTimer <= 0) this.bossRadioLine = null;
    }

    // Skill timers
    for (const sid of SKILL_ORDER) {
      if (this.skillCooldowns[sid] > 0) this.skillCooldowns[sid] = Math.max(0, this.skillCooldowns[sid] - dt);
      if (this.skillActive[sid] > 0) this.skillActive[sid] = Math.max(0, this.skillActive[sid] - dt);
    }
    if (this.uniqueCooldown > 0) this.uniqueCooldown = Math.max(0, this.uniqueCooldown - dt);
    if (this.uniqueActive > 0) this.uniqueActive = Math.max(0, this.uniqueActive - dt);
    if (this.stealthActive > 0) this.stealthActive = Math.max(0, this.stealthActive - dt);
    if (this.timeSlowActive > 0) this.timeSlowActive = Math.max(0, this.timeSlowActive - dt);
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }

    // Apocalypse & aura-skill vehicles: passive burn aura around vehicle
    if (
      this.save.selectedVehicle === 'apocalypse' ||
      VEHICLES[this.save.selectedVehicle]?.uniqueSkill?.effect === 'aura'
    ) {
      this.auraTimer += dt;
      if (this.auraTimer >= 0.35) {
        this.auraTimer = 0;
        for (const e of this.enemies) {
          if (Math.hypot(e.x - this.px, e.y - this.py) < 135) {
            this.damageEnemy(e, 14 * this.stats.damageMult, '#f97316', true);
            e.burnTimer = Math.max(e.burnTimer, 2.2);
            e.burnDps = Math.max(e.burnDps, 20);
          }
        }
      }
    }

    // Passive armor regeneration
    if (this.stats.armorRegen > 0 && this.hp < this.stats.maxHp) {
      this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.armorRegen * dt);
    }

    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 5);
    if (this.damageVignette > 0) this.damageVignette = Math.max(0, this.damageVignette - dt * 2.4);
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    if (this.recoilOffset > 0) this.recoilOffset = Math.max(0, this.recoilOffset - dt * 45);
    if (this.muzzleFlashTimer > 0) this.muzzleFlashTimer = Math.max(0, this.muzzleFlashTimer - dt);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].life -= dt;
      if (this.lightningArcs[i].life <= 0) this.lightningArcs.splice(i, 1);
    }

    const enemyDt = this.timeSlowActive > 0 ? dt * 0.35 : dt;

    this.updateScenery(dt, this.roadSpeed);
    this.updatePlayer(dt);
    this.updateWeaponAndDrones(dt);
    this.updateSpawning(enemyDt);
    this.updateEnemies(enemyDt);
    this.updateBullets(dt);
    this.updateEnemyBullets(enemyDt);
    this.updatePickups(dt);
    this.updateEmpWaves(dt);
    this.updateParticles(dt);
    this.updateCasings(dt);
    this.updateFloatingTexts(dt);

    // Emit HUD at ~18fps during combat
    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.055) {
      this.hudEmitTimer = 0;
      this.emitHud(false);
    }
  }

  private updateScenery(dt: number, speed: number): void {
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      p.y += speed * dt;
      if (p.y > this.height + 120) {
        this.props.splice(i, 1);
        this.spawnProp(-90 - Math.random() * 80);
      }
    }

    for (const c of this.roadCracks) {
      c.y += speed * dt;
      if (c.y > this.height + 80) {
        c.y = -40 - Math.random() * 140;
        c.relX = 0.08 + Math.random() * 0.84;
      }
    }

    for (let i = this.skids.length - 1; i >= 0; i--) {
      const s = this.skids[i];
      s.y += speed * dt;
      s.alpha -= dt * 0.35;
      if (s.y > this.height + 40 || s.alpha <= 0) this.skids.splice(i, 1);
    }

    for (let i = this.craters.length - 1; i >= 0; i--) {
      const c = this.craters[i];
      c.y += speed * dt;
      c.alpha -= dt * 0.14;
      if (c.y > this.height + 80 || c.alpha <= 0) this.craters.splice(i, 1);
    }
  }

  private updatePlayer(dt: number): void {
    let ax = this.joyX;
    let ay = this.joyY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ax -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ax += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ay -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ay += 1;

    const aMag = Math.hypot(ax, ay);
    if (aMag > 1) {
      ax /= aMag;
      ay /= aMag;
    }

    const speed = this.stats.moveSpeed * (this.skillActive.nitro > 0 ? 1.38 : 1);
    this.pvx += (ax * speed - this.pvx) * Math.min(1, dt * 11);
    this.pvy += (ay * speed - this.pvy) * Math.min(1, dt * 11);

    if (!this.touchActive) {
      this.px += this.pvx * dt;
      this.py += this.pvy * dt;
    }

    // Clamp to road
    const marginX = 32;
    const bottomPad = this.save.deviceMode === 'phone' ? 188 : 130;
    this.px = Math.max(this.roadLeft + marginX, Math.min(this.roadRight - marginX, this.px));
    this.py = Math.max(92, Math.min(this.height - bottomPad, this.py));

    const targetTilt = (this.pvx / Math.max(200, speed)) * 0.18;
    this.pTilt += (targetTilt - this.pTilt) * Math.min(1, dt * 12);

    // Tire skid marks & rear dust
    this.skidTimer += dt;
    if (this.skidTimer >= 0.04) {
      this.skidTimer = 0;
      const skidAlpha = Math.abs(this.pvx) > 120 || this.skillActive.nitro > 0 ? 0.35 : 0.16;
      this.skids.push({ x: this.px - 17, y: this.py + 22, width: 7, length: 16, alpha: skidAlpha });
      this.skids.push({ x: this.px + 17, y: this.py + 22, width: 7, length: 16, alpha: skidAlpha });
    }

    this.dustTimer += dt;
    if (this.dustTimer >= 0.055) {
      this.dustTimer = 0;
      const onShoulder = this.px < this.roadLeft + 52 || this.px > this.roadRight - 52;
      this.particles.push({
        x: this.px + (Math.random() < 0.5 ? -16 : 16) + (Math.random() - 0.5) * 6,
        y: this.py + 30,
        vx: (Math.random() - 0.5) * 32,
        vy: this.roadSpeed * 0.45 + Math.random() * 40,
        size: onShoulder ? 8 : 5,
        sizeEnd: onShoulder ? 22 : 14,
        color: onShoulder ? '#d6b485' : '#8b8f94',
        alpha: onShoulder ? 0.55 : 0.25,
        life: 0.42,
        maxLife: 0.42,
        kind: 'smoke',
      });
    }

    // Nitro flames & optional fire trail
    if (this.skillActive.nitro > 0) {
      for (let i = 0; i < 2; i++) {
        this.particles.push({
          x: this.px + (i === 0 ? -11 : 11) + (Math.random() - 0.5) * 4,
          y: this.py + 34,
          vx: (Math.random() - 0.5) * 30,
          vy: 240 + Math.random() * 140,
          size: 7 + Math.random() * 4,
          sizeEnd: 2,
          color: Math.random() < 0.5 ? '#f97316' : '#fde047',
          alpha: 0.95,
          life: 0.22,
          maxLife: 0.22,
          kind: 'circle',
        });
      }
      if (this.skillStats.nitroFireTrail > 0) {
        this.nitroFireTimer += dt;
        if (this.nitroFireTimer >= 0.08) {
          this.nitroFireTimer = 0;
          for (const e of this.enemies) {
            if (e.y > this.py && Math.abs(e.x - this.px) < 48 && e.y - this.py < 180) {
              this.damageEnemy(e, 10 + this.skillStats.nitroFireTrail * 8, '#f97316');
              e.burnTimer = Math.max(e.burnTimer, 2);
              e.burnDps = Math.max(e.burnDps, 12);
            }
          }
        }
      }
    }

    // Aim turret toward mouse, manual touch-aim, or nearest enemy on phone/auto-fire
    const isPhone = this.save.deviceMode === 'phone';
    if (isPhone && this.touchAimActive) {
      this.turretAngle = Math.atan2(this.mouseY - this.py, this.mouseX - this.px);
    } else if (isPhone || this.touchActive || (this.save.autoFire && !this.mouseDown)) {
      const target = this.findNearestEnemy(this.px, this.py);
      if (target) {
        this.turretAngle = Math.atan2(target.y - this.py, target.x - this.px);
      } else {
        this.turretAngle = -Math.PI / 2;
      }
    } else {
      this.turretAngle = Math.atan2(this.mouseY - this.py, this.mouseX - this.px);
    }
  }

  private updateWeaponAndDrones(dt: number): void {
    const def = WEAPONS[this.activeWeapon];
    const wLvl = Math.max(1, this.weaponLevels[this.activeWeapon] || 1);
    const wantsFire =
      this.mouseDown ||
      this.touchFireButton ||
      this.touchAimActive ||
      this.keys.has('Space') ||
      this.save.autoFire;

    // Reload timer
    if (this.reloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.reloading = false;
        this.reloadTimer = 0;
        this.weaponAmmo[this.activeWeapon] = this.getEffectiveMagSize(this.activeWeapon);
        this.save.achievementStats.reloadsCount += 1;
        this.checkAchievements();
        soundEngine.playReloadDone();
        this.emitHud(true);
      }
    }

    // Vulcan spin-up feel
    if (def.spinUp) {
      if (wantsFire && !this.reloading) {
        this.vulcanSpin = Math.min(1, this.vulcanSpin + dt * 1.9);
      } else {
        this.vulcanSpin = Math.max(0, this.vulcanSpin - dt * 1.35);
      }
    } else {
      this.vulcanSpin = 0;
    }

    this.fireCooldown -= dt;
    if (!this.reloading && wantsFire && this.fireCooldown <= 0) {
      const currentAmmo = this.weaponAmmo[this.activeWeapon] ?? this.getEffectiveMagSize(this.activeWeapon);
      if (currentAmmo <= 0) {
        this.reloadWeapon();
      } else {
        const overdriveMult = this.skillActive.overdrive > 0 ? 1.85 : 1;
        const lvlRateBonus = this.activeWeapon === 'vulcan' ? 1 + (wLvl - 1) * 0.16 : 1 + (wLvl - 1) * 0.06;
        const spinMult = def.spinUp ? 0.35 + this.vulcanSpin * 0.65 : 1;
        const wMetaRate = getWeaponLevelMults(this.save.weaponUpgrades[this.activeWeapon] ?? 0).rateMult;
        const effectiveRate = def.baseFireRate * this.stats.fireRateMult * overdriveMult * lvlRateBonus * spinMult * wMetaRate;
        this.fireCooldown = 1 / Math.max(0.5, effectiveRate);

        this.fireActiveWeapon(def, wLvl);
        this.weaponAmmo[this.activeWeapon] = Math.max(0, currentAmmo - 1);
        if (this.weaponAmmo[this.activeWeapon] <= 0 && !overdriveMult) {
          this.reloadWeapon();
        } else if (this.weaponAmmo[this.activeWeapon] <= 0) {
          this.reloadWeapon();
        }
      }
    }

    // Autonomous wingman drones
    this.droneOrbitAngle += dt * 1.9;
    for (let i = 0; i < this.stats.drones; i++) {
      this.droneFireTimers[i] = (this.droneFireTimers[i] ?? 0) - dt;
      if (this.droneFireTimers[i] <= 0 && this.enemies.length > 0) {
        const orbitA = this.droneOrbitAngle + (Math.PI * 2 * i) / this.stats.drones;
        const dx = this.px + Math.cos(orbitA) * 72;
        const dy = this.py + Math.sin(orbitA) * 58;
        const target = this.findNearestEnemy(dx, dy);
        if (target && Math.hypot(target.x - dx, target.y - dy) < 520) {
          this.droneFireTimers[i] = 0.42;
          const a = Math.atan2(target.y - dy, target.x - dx);
          this.bullets.push({
            x: dx,
            y: dy,
            vx: Math.cos(a) * 860,
            vy: Math.sin(a) * 860,
            angle: a,
            damage: 14 * this.stats.damageMult,
            pierceLeft: 1,
            ricochetLeft: 0,
            splashRadius: 0,
            burnDps: 0,
            knockback: 18,
            color: '#38bdf8',
            length: 12,
            radius: 3.5,
            life: 0.95,
            weaponId: 'drone',
            hitIds: new Set(),
          });
        }
      }
    }
  }

  private fireActiveWeapon(def: (typeof WEAPONS)[WeaponId], wLvl: number): void {
    const overdrive = this.skillActive.overdrive > 0;
    const muzzleDist =
      def.id === 'dshk' || def.turretStyle === 'heavy_mg'
        ? 38
        : def.id === 'railgun' || def.turretStyle === 'railgun' || def.turretStyle === 'laser'
        ? 40
        : 32;
    const mx = this.px + Math.cos(this.turretAngle) * muzzleDist;
    const my = this.py + Math.sin(this.turretAngle) * muzzleDist;

    const wMetaDmg = getWeaponLevelMults(this.save.weaponUpgrades[def.id] ?? 0).dmgMult;
    let dmg = def.baseDamage * this.stats.damageMult * wMetaDmg * (this.stealthActive > 0 ? 1.55 : 1);
    let pellets = def.pellets + this.stats.extraPellets;
    let pierce = def.pierce + this.stats.pierceBonus;
    let splash = def.splashRadius;
    let burnDps = def.burnDps ?? 0;
    let spread = def.spreadRad * this.stats.spreadMult * (overdrive ? 0.45 : 1);

    if (def.id === 'dshk') {
      dmg *= 1 + (wLvl - 1) * 0.24;
      pierce += Math.floor((wLvl - 1) / 1);
    } else if (def.id === 'shotgun') {
      dmg *= 1 + (wLvl - 1) * 0.18;
      pellets += (wLvl - 1) * 2;
      spread = Math.min(0.55, spread + (wLvl - 1) * 0.02);
    } else if (def.id === 'vulcan') {
      dmg *= 1 + (wLvl - 1) * 0.2;
    } else if (def.id === 'viper') {
      dmg *= 1 + (wLvl - 1) * 0.22;
      burnDps *= 1 + (wLvl - 1) * 0.3;
    } else if (def.id === 'railgun') {
      dmg *= 1 + (wLvl - 1) * 0.28;
      pierce += (wLvl - 1) * 2;
    } else if (def.id === 'flak') {
      dmg *= 1 + (wLvl - 1) * 0.22;
      splash *= 1 + (wLvl - 1) * 0.2;
    } else if (def.id === 'plasma') {
      dmg *= 1 + (wLvl - 1) * 0.2;
      splash *= 1 + (wLvl - 1) * 0.24;
      burnDps *= 1 + (wLvl - 1) * 0.25;
    } else if (def.id === 'hydra') {
      pellets += wLvl - 1;
      dmg *= 1 + (wLvl - 1) * 0.18;
      splash *= 1 + (wLvl - 1) * 0.12;
    } else if (def.id === 'solar') {
      pellets += wLvl - 1;
      burnDps *= 1 + (wLvl - 1) * 0.3;
      spread = Math.min(0.55, spread + (wLvl - 1) * 0.02);
    } else if (def.id === 'thunder') {
      dmg *= 1 + (wLvl - 1) * 0.26;
      pierce += wLvl - 1;
      splash *= 1 + (wLvl - 1) * 0.18;
    } else if (def.id === 'gauss') {
      dmg *= 1 + (wLvl - 1) * 0.26;
      pierce += wLvl - 1;
    } else if (def.id === 'cryo') {
      dmg *= 1 + (wLvl - 1) * 0.22;
    } else if (def.id === 'sawblade') {
      dmg *= 1 + (wLvl - 1) * 0.24;
    } else if (def.id === 'tesla') {
      dmg *= 1 + (wLvl - 1) * 0.24;
    } else if (def.id === 'mortar_mg') {
      dmg *= 1 + (wLvl - 1) * 0.24;
      splash *= 1 + (wLvl - 1) * 0.15;
    } else if (def.id === 'laser') {
      dmg *= 1 + (wLvl - 1) * 0.24;
      burnDps *= 1 + (wLvl - 1) * 0.25;
    } else if (def.id === 'vortex') {
      dmg *= 1 + (wLvl - 1) * 0.24;
      splash *= 1 + (wLvl - 1) * 0.14;
    } else if (def.id === 'omega') {
      dmg *= 1 + (wLvl - 1) * 0.26;
      pellets += Math.floor((wLvl - 1) / 2);
    } else if (wLvl > 1) {
      dmg *= 1 + (wLvl - 1) * 0.22;
      if (def.turretStyle === 'shotgun') {
        pellets += Math.floor((wLvl - 1) * 1.5);
      } else if (def.turretStyle === 'hydra' || def.turretStyle === 'flamer') {
        pellets += Math.floor((wLvl - 1) / 2);
      }
      if (def.turretStyle === 'railgun' || def.turretStyle === 'heavy_mg' || def.turretStyle === 'thunder') {
        pierce += Math.floor((wLvl - 1) / 2);
      }
      if (splash > 0) splash *= 1 + (wLvl - 1) * 0.14;
      if (burnDps > 0) burnDps *= 1 + (wLvl - 1) * 0.24;
    }

    const perpX = -Math.sin(this.turretAngle);
    const perpY = Math.cos(this.turretAngle);

    for (let i = 0; i < pellets; i++) {
      let a = this.turretAngle;
      let ox = 0;
      let oy = 0;
      if (def.twinBarrel && pellets >= 2) {
        const side = i % 2 === 0 ? -7 : 7;
        ox = perpX * side;
        oy = perpY * side;
        a += (Math.random() - 0.5) * spread;
      } else if (pellets > 1) {
        const offset = (i / (pellets - 1) - 0.5) * spread + (Math.random() - 0.5) * 0.04;
        a += offset;
      } else {
        a += (Math.random() - 0.5) * spread;
      }

      const homingTarget = def.homing ? this.pickMissileTarget(i) : null;
      const tStyle = def.turretStyle;
      const bulletRadius =
        def.id === 'plasma' ||
        def.id === 'flak' ||
        def.id === 'mortar_mg' ||
        def.id === 'vortex' ||
        tStyle === 'plasma' ||
        tStyle === 'flak' ||
        tStyle === 'mortar' ||
        tStyle === 'vortex'
          ? 8
          : def.id === 'sawblade' || tStyle === 'sawblade'
          ? 7.5
          : def.id === 'thunder' || def.id === 'hydra' || def.id === 'omega' || tStyle === 'thunder' || tStyle === 'hydra' || tStyle === 'omega'
          ? 6.5
          : def.id === 'railgun' || def.id === 'gauss' || def.id === 'laser' || tStyle === 'railgun' || tStyle === 'laser'
          ? 5
          : def.id === 'shotgun' || tStyle === 'shotgun'
          ? 3.5
          : 4.5;

      const critChance = Math.min(0.65, this.getShopBonuses().critChance);
      const isCrit = critChance > 0 && Math.random() < critChance;
      const pelletDmg = isCrit ? dmg * 1.85 : dmg;

      this.bullets.push({
        x: mx + ox,
        y: my + oy,
        vx: Math.cos(a) * def.projectileSpeed,
        vy: Math.sin(a) * def.projectileSpeed,
        angle: a,
        damage: pelletDmg,
        pierceLeft: pierce,
        ricochetLeft: this.stats.ricochet + (def.ricochetBonus ?? 0),
        splashRadius: splash,
        burnDps,
        knockback: def.knockback,
        color: isCrit ? '#fde047' : def.color,
        length: def.tracerLength + (isCrit ? 5 : 0),
        radius: bulletRadius,
        life: def.homing ? 2.4 : def.id === 'solar' || tStyle === 'flamer' ? 0.65 : 1.25,
        weaponId: def.id,
        hitIds: new Set(),
        isMissile: Boolean(def.homing),
        targetId: homingTarget ? homingTarget.id : null,
        ignoreShield: def.ignoreShield,
        cryoSlow: def.cryoSlow,
        chainLightning: def.chainLightning,
        gravityPull: def.gravityPull,
        executeBonus: def.executeBonus,
      });
    }

    this.recoilOffset = Math.min(11, def.recoil);
    this.muzzleFlashTimer = 0.055;
    this.muzzleAngle = this.turretAngle;
    soundEngine.playShot(def.id, def.turretStyle);

    const tStyle = def.turretStyle;
    if (
      def.id === 'railgun' ||
      def.id === 'shotgun' ||
      def.id === 'thunder' ||
      def.id === 'gauss' ||
      def.id === 'mortar_mg' ||
      tStyle === 'railgun' ||
      tStyle === 'shotgun' ||
      tStyle === 'thunder' ||
      tStyle === 'mortar'
    ) {
      this.addShake(
        0.08,
        def.id === 'thunder' || def.id === 'mortar_mg' || tStyle === 'thunder' || tStyle === 'mortar'
          ? 5.2
          : def.id === 'railgun' || def.id === 'gauss' || tStyle === 'railgun'
          ? 4.2
          : 3.2
      );
    }

    // Eject brass shell casing for ballistic guns
    if (
      def.id === 'dshk' ||
      def.id === 'vulcan' ||
      def.id === 'shotgun' ||
      def.id === 'viper' ||
      def.id === 'flak' ||
      tStyle === 'heavy_mg' ||
      tStyle === 'minigun' ||
      tStyle === 'shotgun' ||
      tStyle === 'twin_acid' ||
      tStyle === 'flak'
    ) {
      const ejectAngle = this.turretAngle + Math.PI / 2 + (Math.random() - 0.5) * 0.5;
      const spd = 85 + Math.random() * 80;
      this.casings.push({
        x: this.px + Math.cos(this.turretAngle) * 6,
        y: this.py + Math.sin(this.turretAngle) * 6,
        vx: Math.cos(ejectAngle) * spd,
        vy: Math.sin(ejectAngle) * spd + this.roadSpeed * 0.25,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 18,
        life: 0.7,
        maxLife: 0.7,
        color: def.id === 'shotgun' || tStyle === 'shotgun' ? '#ef4444' : '#eab308',
      });
    }
  }

  private updateSpawning(dt: number): void {
    if (this.activeMode === 'duel') {
      // Periodically drop road repair/coin crates in the arena for tactical fights
      this.duelSupplyTimer -= dt;
      if (this.duelSupplyTimer <= 0) {
        this.duelSupplyTimer = 9.5;
        const sx = this.roadLeft + 75 + Math.random() * (this.roadWidth - 150);
        const kind = Math.random() < 0.65 ? 'repair' : 'coin';
        this.pickups.push({
          x: sx,
          y: -24,
          vx: 0,
          vy: 0,
          kind,
          value: kind === 'repair' ? 28 : 25,
          life: 16,
          spin: 0,
        });
      }
      return;
    }

    if (this.activeMode === 'story') {
      const ch = this.getActiveChapter();
      const hasBoss = this.enemies.some((e) => e.type === 'boss');
      if (ch.objectiveType === 'boss' && !this.storyBossSpawned && !hasBoss) {
        this.storyBossSpawned = true;
        this.spawnBoss(ch.bossName ?? 'Сталевий Тиран', ch.bossHpScale ?? 1.85, Boolean(ch.isMiniBoss), ch.bossIntroLine);
        return;
      }
      this.spawnTimer -= dt;
      if (this.spawnTimer > 0) return;
      const baseInterval = Math.max(0.55, 1.65 * ch.spawnRateMult);
      this.spawnTimer = hasBoss ? baseInterval * 1.65 : baseInterval;

      const pool = ch.enemyPool;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      if (picked === 'bike' && Math.random() < 0.6) {
        const count = Math.min(6, 2 + Math.floor(ch.levelInChapter / 3));
        const baseX = this.roadLeft + 60 + Math.random() * (this.roadWidth - 120);
        for (let i = 0; i < count; i++) {
          this.spawnEnemy('bike', Math.max(this.roadLeft + 36, Math.min(this.roadRight - 36, baseX + (i - 1) * 44)), -60 - i * 48);
        }
        return;
      }
      const x = this.roadLeft + 52 + Math.random() * (this.roadWidth - 104);
      this.spawnEnemy(picked, x, -70);
      return;
    }

    const hasBoss = this.enemies.some((e) => e.type === 'boss');
    if (this.wave % 4 === 0 && this.bossSpawnedForWave < this.wave && !hasBoss) {
      this.bossSpawnedForWave = this.wave;
      this.spawnBoss();
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const baseInterval = Math.max(0.45, 1.85 - (this.wave - 1) * 0.14);
    this.spawnTimer = hasBoss ? baseInterval * 1.9 : baseInterval;

    // Occasionally spawn a small pack of fast bikes
    const roll = Math.random();
    if (roll < 0.28) {
      const count = 2 + Math.min(3, Math.floor(this.wave / 3));
      const baseX = this.roadLeft + 60 + Math.random() * (this.roadWidth - 120);
      for (let i = 0; i < count; i++) {
        this.spawnEnemy('bike', Math.max(this.roadLeft + 36, Math.min(this.roadRight - 36, baseX + (i - 1) * 44)), -60 - i * 48);
      }
      return;
    }

    let type: EnemyType = 'buggy';
    if (this.wave >= 3 && roll > 0.84) {
      type = 'apc';
    } else if (this.wave >= 2 && roll > 0.68) {
      type = 'mortar';
    } else if (roll > 0.48) {
      type = 'truck';
    } else if (roll < 0.38) {
      type = 'buggy';
    }

    const x = this.roadLeft + 52 + Math.random() * (this.roadWidth - 104);
    this.spawnEnemy(type, x, -70);
  }

  private spawnEnemy(type: EnemyType, x: number, y: number): void {
    const diffDef = DIFFICULTIES[this.activeDifficulty];
    const scale = (this.activeMode === 'story' ? this.getActiveChapter().waveScale : 1 + (this.wave - 1) * 0.19) * diffDef.enemyHpMult;
    let width = 34;
    let height = 52;
    let hp = 45 * scale;
    let shield = 0;
    let speed = 150;
    let damage = 14 * diffDef.enemyDmgMult;
    let xpValue = 16;
    let scoreValue = 80;
    let fireTimer = (1.6 + Math.random() * 1.1) / diffDef.enemyRateMult;

    if (type === 'bike') {
      width = 22;
      height = 42;
      hp = 26 * scale;
      speed = 235 + this.wave * 8;
      damage = 12 * diffDef.enemyDmgMult;
      xpValue = 12;
      scoreValue = 60;
      fireTimer = 999;
    } else if (type === 'buggy') {
      width = 36;
      height = 54;
      hp = 52 * scale;
      speed = 135;
      damage = 14 * diffDef.enemyDmgMult;
      xpValue = 18;
      scoreValue = 110;
      fireTimer = (1.4 + Math.random() * 1.0) / diffDef.enemyRateMult;
    } else if (type === 'truck') {
      width = 48;
      height = 78;
      hp = 105 * scale;
      speed = 110;
      damage = 22 * diffDef.enemyDmgMult;
      xpValue = 28;
      scoreValue = 160;
      fireTimer = 999;
    } else if (type === 'mortar') {
      width = 40;
      height = 60;
      hp = 72 * scale;
      speed = 95;
      damage = 18 * diffDef.enemyDmgMult;
      xpValue = 26;
      scoreValue = 180;
      fireTimer = (2.0 + Math.random() * 0.8) / diffDef.enemyRateMult;
    } else if (type === 'apc') {
      width = 52;
      height = 84;
      hp = 160 * scale;
      shield = 80 * scale;
      speed = 82;
      damage = 22 * diffDef.enemyDmgMult;
      xpValue = 42;
      scoreValue = 260;
      fireTimer = (1.8 + Math.random() * 0.9) / diffDef.enemyRateMult;
    }

    const power = ConvoyEngine.ENEMY_POWER_MULT;
    hp = Math.round(hp * power);
    shield = Math.round(shield * power);
    damage = Math.round(damage * power);

    this.enemies.push({
      id: this.nextEntityId++,
      type,
      x,
      y,
      vx: 0,
      vy: 0,
      width,
      height,
      angle: 0,
      turretAngle: Math.PI / 2,
      hp,
      maxHp: hp,
      shield,
      maxShield: shield,
      speed,
      damage,
      xpValue,
      scoreValue,
      fireTimer,
      phase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      stunTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      cryoTimer: 0,
      telegraphTimer: type === 'truck' ? 1.5 : 0,
      laneTargetX: x,
      ramming: false,
    });
  }

  private spawnDuelBot(): void {
    const diff = DUEL_DIFFICULTIES[this.activeDuelDifficulty];
    const vDef = VEHICLES[diff.botVehicle];
    const playerBaseHp = this.stats.maxHp;
    const power = ConvoyEngine.ENEMY_POWER_MULT;
    const maxHp = Math.round(Math.max(vDef.maxHp * 2.2, playerBaseHp * 2.4) * diff.hpMult * power);
    const shield = Math.round(
      (this.activeDuelDifficulty === 'impossible'
        ? 260
        : this.activeDuelDifficulty === 'hard'
        ? 160
        : this.activeDuelDifficulty === 'normal'
        ? 95
        : 40) * power
    );

    this.enemies.push({
      id: this.nextEntityId++,
      type: 'duel_bot',
      x: this.width / 2,
      y: -90,
      vx: 0,
      vy: 0,
      width:
        vDef.id === 'titan' ||
        vDef.id === 'mammoth' ||
        vDef.id === 'valkyrie' ||
        vDef.id === 'aegis' ||
        vDef.chassisStyle === 'tank' ||
        vDef.chassisStyle === 'fortress' ||
        vDef.chassisStyle === 'gunship'
          ? 54
          : 44,
      height:
        vDef.id === 'titan' ||
        vDef.id === 'mammoth' ||
        vDef.id === 'valkyrie' ||
        vDef.id === 'aegis' ||
        vDef.chassisStyle === 'tank' ||
        vDef.chassisStyle === 'fortress' ||
        vDef.chassisStyle === 'gunship'
          ? 84
          : 70,
      angle: 0,
      turretAngle: Math.PI / 2,
      hp: maxHp,
      maxHp,
      shield,
      maxShield: shield,
      speed: Math.min(390, Math.max(255, vDef.moveSpeed * 0.78)),
      damage: Math.round(vDef.ramDamage * 0.35 * diff.damageMult * power),
      xpValue: 0,
      scoreValue: 1500,
      fireTimer: 1.4,
      phase: 0,
      hitFlash: 0,
      stunTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      cryoTimer: 0,
      telegraphTimer: 0,
      laneTargetX: this.width / 2,
      ramming: false,
      botName: diff.botName,
      botVehicleId: diff.botVehicle,
      botWeaponId: diff.botWeapon,
      botDashTimer: 0,
      botDashCooldown: 5.5,
      botSkillTimer: 4.5,
      botDodgeDir: 1,
      botDodgeTimer: 0,
      botFireRateMult: diff.fireRateMult,
      botDodgeChance: diff.dodgeChance,
      botRecoil: 0,
      botMuzzleTimer: 0,
      botBurstCount: 0,
    });
    soundEngine.playBossHorn();
    this.addShake(0.28, 5.5);
    this.emitHud(true);
  }

  private spawnBoss(
    customName?: string,
    hpMult = 1,
    isMiniBoss = false,
    introLine?: StoryDialogueLine
  ): void {
    const diffDef = DIFFICULTIES[this.activeDifficulty];
    const power = ConvoyEngine.ENEMY_POWER_MULT;
    const scale = (1 + (this.wave - 1) * 0.25) * hpMult * diffDef.enemyHpMult;
    const hp = Math.round(1150 * scale * power);
    const shield = Math.round(240 * scale * power);
    const bossName = customName ?? `Дредноут · Хвиля ${this.wave}`;
    this.enemies.push({
      id: this.nextEntityId++,
      type: 'boss',
      x: this.width / 2,
      y: -140,
      vx: 0,
      vy: 0,
      width: isMiniBoss ? 98 : 118,
      height: isMiniBoss ? 136 : 160,
      angle: 0,
      turretAngle: Math.PI / 2,
      hp,
      maxHp: hp,
      shield,
      maxShield: shield,
      speed: isMiniBoss ? 120 : 105,
      damage: Math.round((isMiniBoss ? 22 : 26) * diffDef.enemyDmgMult * power),
      xpValue: isMiniBoss ? 140 : 220,
      scoreValue: isMiniBoss ? 1100 : 1800,
      fireTimer: (isMiniBoss ? 2.4 : 2.2) / diffDef.enemyRateMult,
      phase: 0,
      hitFlash: 0,
      stunTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      cryoTimer: 0,
      telegraphTimer: 0,
      laneTargetX: this.width / 2,
      ramming: false,
      bossBurstCount: 0,
      bossName,
      isMiniBoss,
    });
    soundEngine.playBossHorn();
    this.addShake(isMiniBoss ? 0.32 : 0.45, isMiniBoss ? 5.5 : 7);
    this.waveBannerText = isMiniBoss ? `МІНІ-БОС: ${bossName}` : `БОС: ${bossName}`;
    this.waveBannerTimer = 3.2;
    if (introLine) {
      this.bossRadioLine = introLine;
      this.bossRadioTimer = 4.8;
    }
    this.emitHud(true);
  }

  private updateEnemies(rawDt: number): void {
    const diffDef = DIFFICULTIES[this.activeDifficulty];
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.cryoTimer > 0) e.cryoTimer = Math.max(0, e.cryoTimer - rawDt);
      const dt = e.cryoTimer > 0 ? rawDt * 0.55 : rawDt;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - rawDt * 6);
      if (e.burnTimer > 0) {
        e.burnTimer -= rawDt;
        this.damageEnemy(e, e.burnDps * rawDt, '#f43f5e', true);
        if (Math.random() < 0.28) {
          this.particles.push({
            x: e.x + (Math.random() - 0.5) * e.width * 0.6,
            y: e.y + (Math.random() - 0.5) * e.height * 0.6,
            vx: (Math.random() - 0.5) * 20,
            vy: -30 - Math.random() * 40,
            size: 6,
            sizeEnd: 2,
            color: Math.random() < 0.5 ? '#f97316' : '#f43f5e',
            alpha: 0.8,
            life: 0.28,
            maxLife: 0.28,
            kind: 'circle',
          });
        }
        if (e.hp <= 0) continue;
      }

      if (e.stunTimer > 0) {
        e.stunTimer -= rawDt;
        e.y += this.roadSpeed * 0.14 * dt;
        if (Math.random() < 0.15) {
          this.spawnSparks(e.x + (Math.random() - 0.5) * e.width, e.y + (Math.random() - 0.5) * e.height, '#38bdf8', 1);
        }
        continue;
      }

      const dx = this.px - e.x;
      const dy = this.py - e.y;
      e.turretAngle = Math.atan2(dy, dx);

      if (e.type === 'bike') {
        e.phase += dt * 4;
        const steer = Math.max(-180, Math.min(180, dx * 2.1)) + Math.sin(e.phase) * 75;
        e.vx += (steer - e.vx) * Math.min(1, dt * 6);
        const dirY = e.y > this.height - 60 ? -1 : 1;
        e.vy = (dirY > 0 ? e.speed : -e.speed * 0.75);
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.angle = Math.max(-0.35, Math.min(0.35, e.vx * 0.0014));
      } else if (e.type === 'buggy') {
        const targetY = Math.min(this.height * 0.42, 175 + (e.id % 3) * 58);
        e.vy = e.y < targetY ? e.speed : (e.y > targetY + 40 ? -45 : Math.sin(this.elapsedSec * 2 + e.phase) * 28);
        e.phase += dt * 1.8;
        const weave = Math.sin(e.phase) * 95;
        e.vx += (weave + Math.max(-90, Math.min(90, dx * 0.4)) - e.vx) * Math.min(1, dt * 3.5);
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.angle = Math.max(-0.2, Math.min(0.2, e.vx * 0.001));

        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.y > 40 && e.y < this.height - 80 && this.stealthActive <= 0) {
          e.fireTimer = Math.max(1.0, 2.2 - this.wave * 0.08) / diffDef.enemyRateMult;
          this.fireEnemyBullet(e.x, e.y, e.turretAngle, 340, Math.round(12 * diffDef.enemyDmgMult), '#fb923c');
        }
      } else if (e.type === 'truck') {
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.y += 70 * dt;
          e.x += Math.max(-85, Math.min(85, dx * 2.4)) * dt;
          e.laneTargetX = e.x;
        } else {
          e.ramming = true;
          e.y += (390 + this.wave * 10) * dt;
        }
      } else if (e.type === 'mortar') {
        const targetY = 125 + (e.id % 3) * 44;
        e.y += e.y < targetY ? e.speed * dt : Math.sin(this.elapsedSec * 1.5 + e.phase) * 18 * dt;
        e.x += Math.sin(this.elapsedSec * 1.1 + e.phase) * 52 * dt;

        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.y > 30) {
          e.fireTimer = Math.max(2.0, 3.1 - this.wave * 0.09);
          this.fireEnemyRocket(e.x, e.y, this.px + this.pvx * 0.35, this.py + this.pvy * 0.2);
        }
      } else if (e.type === 'apc') {
        const targetY = 165 + (e.id % 2) * 60;
        e.y += e.y < targetY ? e.speed * dt : Math.sin(this.elapsedSec + e.phase) * 20 * dt;
        e.x += Math.max(-55, Math.min(55, dx * 0.8)) * dt;

        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.y > 40) {
          e.fireTimer = 1.9;
          for (let s = -1; s <= 1; s++) {
            this.fireEnemyBullet(e.x, e.y + 18, e.turretAngle + s * 0.22, 310, 13, '#38bdf8');
          }
        }
      } else if (e.type === 'boss') {
        const targetY = 148;
        if (e.y < targetY) {
          e.y += 95 * dt;
        } else {
          e.phase += dt * 0.9;
          const swayX = this.width / 2 + Math.sin(e.phase) * (this.roadWidth * 0.34);
          e.x += (swayX - e.x) * Math.min(1, dt * 2.5);
          e.y = targetY + Math.sin(e.phase * 2) * 18;
        }

        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.y > 70) {
          e.bossBurstCount = ((e.bossBurstCount ?? 0) + 1) % 3;
          if (e.bossBurstCount === 0) {
            // Sweeping fan barrage from dual turrets
            e.fireTimer = 1.65;
            for (const ox of [-34, 34]) {
              for (let s = -2; s <= 2; s++) {
                this.fireEnemyBullet(e.x + ox, e.y + 24, Math.PI / 2 + s * 0.2, 290, 14, '#f97316');
              }
            }
          } else if (e.bossBurstCount === 1) {
            // Twin targeted mortar rockets
            e.fireTimer = 1.5;
            this.fireEnemyRocket(e.x - 36, e.y + 12, this.px - 45, this.py);
            this.fireEnemyRocket(e.x + 36, e.y + 12, this.px + 45, this.py);
          } else {
            // Aimed burst
            e.fireTimer = 1.15;
            for (let s = -1; s <= 1; s++) {
              this.fireEnemyBullet(e.x, e.y + 42, e.turretAngle + s * 0.14, 380, 15, '#ef4444');
            }
          }
        }
      } else if (e.type === 'duel_bot') {
        if ((e.botRecoil ?? 0) > 0) e.botRecoil = Math.max(0, (e.botRecoil ?? 0) - dt * 42);
        if ((e.botMuzzleTimer ?? 0) > 0) e.botMuzzleTimer = Math.max(0, (e.botMuzzleTimer ?? 0) - dt);
        if ((e.botDashCooldown ?? 0) > 0) e.botDashCooldown = Math.max(0, (e.botDashCooldown ?? 0) - dt);
        if ((e.botDashTimer ?? 0) > 0) e.botDashTimer = Math.max(0, (e.botDashTimer ?? 0) - dt);
        if ((e.botDodgeTimer ?? 0) > 0) e.botDodgeTimer = Math.max(0, (e.botDodgeTimer ?? 0) - dt);

        // Velocity lead aim toward player
        const leadT = Math.min(0.48, Math.hypot(dx, dy) / 560);
        const aimX = this.px + this.pvx * leadT;
        const aimY = this.py + this.pvy * leadT;
        e.turretAngle = Math.atan2(aimY - e.y, aimX - e.x);

        // Enter arena from top then keep agile mid-range duel distance
        const targetY = Math.max(128, Math.min(this.height * 0.42, this.py - 255));
        e.phase += dt * 1.45;
        let desiredVx = Math.sin(e.phase) * e.speed * 0.85 + Math.max(-140, Math.min(140, dx * 0.65));

        // Smart bullet dodging
        if ((e.botDodgeTimer ?? 0) <= 0 && Math.random() < (e.botDodgeChance ?? 0.5) * 0.25) {
          for (const b of this.bullets) {
            if (b.vy < -100 && Math.abs(b.y - e.y) < 165 && Math.abs(b.x - e.x) < 62) {
              e.botDodgeDir = b.x >= e.x ? -1 : 1;
              if (e.x < this.roadLeft + 95) e.botDodgeDir = 1;
              if (e.x > this.roadRight - 95) e.botDodgeDir = -1;
              e.botDodgeTimer = 0.42;
              break;
            }
          }
        }
        if ((e.botDodgeTimer ?? 0) > 0) {
          desiredVx = (e.botDodgeDir ?? 1) * e.speed * 1.25;
        }

        // Occasional flank Nitro dash
        if ((e.botDashCooldown ?? 0) <= 0 && e.y > 90) {
          e.botDashTimer = 0.85;
          e.botDashCooldown = 6.2;
          e.botDodgeDir = this.px >= e.x ? 1 : -1;
          this.spawnFloatingText(e.x, e.y - 48, 'НІТРО БОТА!', '#f97316', 12);
        }
        const dashMult = (e.botDashTimer ?? 0) > 0 ? 1.55 : 1;
        e.vx += (desiredVx * dashMult - e.vx) * Math.min(1, dt * 6);
        e.vy += ((targetY - e.y) * 2.2 - e.vy) * Math.min(1, dt * 5);
        e.x += e.vx * dt;
        e.y = Math.max(95, Math.min(this.height * 0.54, e.y + e.vy * dt));
        e.angle = Math.max(-0.22, Math.min(0.22, e.vx * 0.0006));

        // Rear dust / dash flame
        if ((e.botDashTimer ?? 0) > 0 && Math.random() < 0.7) {
          this.particles.push({
            x: e.x + (Math.random() - 0.5) * 22,
            y: e.y - 36,
            vx: (Math.random() - 0.5) * 40,
            vy: -140 - Math.random() * 80,
            size: 7,
            sizeEnd: 2,
            color: Math.random() < 0.5 ? '#f97316' : '#fde047',
            alpha: 0.9,
            life: 0.25,
            maxLife: 0.25,
            kind: 'circle',
          });
        }

        // Bot turret fire pattern based on its equipped weapon
        const rateMult = e.botFireRateMult ?? 1;
        const diff = DUEL_DIFFICULTIES[this.activeDuelDifficulty];
        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.y > 70 && this.stealthActive <= 0) {
          e.botBurstCount = ((e.botBurstCount ?? 0) + 1) % 5;
          e.botRecoil = 7;
          e.botMuzzleTimer = 0.06;
          if (e.botWeaponId === 'dshk') {
            e.fireTimer = (0.72 + Math.random() * 0.18) / rateMult;
            this.fireEnemyBullet(e.x, e.y + 18, e.turretAngle, 420, Math.round(13 * diff.damageMult), '#fbbf24');
          } else if (e.botWeaponId === 'viper') {
            e.fireTimer = (0.58 + Math.random() * 0.16) / rateMult;
            for (const spread of [-0.08, 0.08]) {
              this.fireEnemyBullet(e.x, e.y + 18, e.turretAngle + spread, 440, Math.round(11 * diff.damageMult), '#4ade80');
            }
          } else if (e.botWeaponId === 'omega') {
            e.fireTimer = (0.85 + Math.random() * 0.18) / rateMult;
            for (const spread of [-0.18, -0.06, 0.06, 0.18]) {
              this.fireEnemyBullet(e.x, e.y + 18, e.turretAngle + spread, 490, Math.round(14 * diff.damageMult), '#f43f5e');
            }
          } else {
            e.fireTimer = (0.95 + Math.random() * 0.2) / rateMult;
            for (const spread of [-0.14, 0, 0.14]) {
              this.fireEnemyBullet(e.x, e.y + 18, e.turretAngle + spread, 470, Math.round(14 * diff.damageMult), '#a78bfa');
            }
          }
          if (e.botBurstCount === 0) {
            this.fireEnemyRocket(e.x, e.y, aimX, aimY);
          }
        }
      }

      // Clamp enemies to road bounds
      const pad = e.width * 0.55;
      e.x = Math.max(this.roadLeft + pad, Math.min(this.roadRight - pad, e.x));

      // Remove off-screen non-boss/non-bot enemies
      if (e.type !== 'boss' && e.type !== 'duel_bot' && (e.y > this.height + 160 || e.y < -220)) {
        this.enemies.splice(i, 1);
        continue;
      }

      // Player-Enemy collision (Ramming!)
      const colDistX = (e.width + 42) * 0.48;
      const colDistY = (e.height + 64) * 0.48;
      if (Math.abs(e.x - this.px) < colDistX && Math.abs(e.y - this.py) < colDistY) {
        if (this.skillActive.nitro > 0) {
          this.damageEnemy(e, this.stats.ramDamage * 2.2, '#f97316');
          this.addShake(0.14, 5.5);
          soundEngine.playHit(true);
          // Knock enemy aside
          const pushX = e.x >= this.px ? 1 : -1;
          e.x += pushX * 36;
          e.y -= 28;
        } else {
          this.damagePlayer(e.damage);
          this.damageEnemy(e, this.stats.ramDamage, '#fbbf24');
          const pushX = e.x >= this.px ? 1 : -1;
          e.x += pushX * 26;
          e.y -= 18;
        }
      }
    }
  }

  private fireEnemyBullet(x: number, y: number, angle: number, speed: number, damage: number, color: string): void {
    this.enemyBullets.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 5.5,
      damage: Math.round(damage * ConvoyEngine.ENEMY_POWER_MULT),
      color,
      life: 4,
      kind: 'tracer',
    });
  }

  private fireEnemyRocket(sx: number, sy: number, tx: number, ty: number): void {
    const clampedX = Math.max(this.roadLeft + 38, Math.min(this.roadRight - 38, tx));
    const clampedY = Math.max(120, Math.min(this.height - 135, ty));
    this.enemyBullets.push({
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      startX: sx,
      startY: sy,
      targetX: clampedX,
      targetY: clampedY,
      flightTime: 0,
      maxFlightTime: 1.35,
      blastRadius: 68,
      radius: 8,
      damage: Math.round(20 * ConvoyEngine.ENEMY_POWER_MULT),
      color: '#ef4444',
      life: 2.2,
      kind: 'rocket',
    });
  }

  private updateBullets(dt: number): void {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.bullets.splice(i, 1);
        continue;
      }

      if (b.isMissile) {
        let target = this.enemies.find((e) => e.id === b.targetId);
        if (!target) {
          target = this.findNearestEnemy(b.x, b.y) ?? undefined;
          b.targetId = target ? target.id : null;
        }
        if (target) {
          const desired = Math.atan2(target.y - b.y, target.x - b.x);
          let diff = desired - b.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          b.angle += Math.max(-dt * 8.5, Math.min(dt * 8.5, diff));
        }
        const spd = 610;
        b.vx = Math.cos(b.angle) * spd;
        b.vy = Math.sin(b.angle) * spd;
        if (Math.random() < 0.75) {
          this.particles.push({
            x: b.x - Math.cos(b.angle) * 8,
            y: b.y - Math.sin(b.angle) * 8,
            vx: (Math.random() - 0.5) * 18,
            vy: (Math.random() - 0.5) * 18,
            size: 5,
            sizeEnd: 12,
            color: '#d1d5db',
            alpha: 0.55,
            life: 0.3,
            maxLife: 0.3,
            kind: 'smoke',
          });
        }
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x < -80 || b.x > this.width + 80 || b.y < -120 || b.y > this.height + 120) {
        this.bullets.splice(i, 1);
        continue;
      }

      let removed = false;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (b.hitIds.has(e.id)) continue;

        if (Math.abs(b.x - e.x) <= e.width * 0.52 + b.radius && Math.abs(b.y - e.y) <= e.height * 0.52 + b.radius) {
          b.hitIds.add(e.id);

          if (b.splashRadius > 0) {
            this.triggerSplashDamage(b.x, b.y, b.splashRadius, b.damage, b.burnDps, b.color, b.gravityPull ?? 0, b.ignoreShield, b.executeBonus);
            this.bullets.splice(i, 1);
            removed = true;
            break;
          }

          let dmgToDeal = b.damage;
          if (b.executeBonus && (e.type === 'boss' || e.hp / e.maxHp <= 0.35)) {
            dmgToDeal *= 1 + b.executeBonus;
          }
          this.damageEnemy(e, dmgToDeal, b.color, false, b.ignoreShield);
          if (b.cryoSlow && e.hp > 0) {
            e.cryoTimer = Math.max(e.cryoTimer, 2.6);
          }
          if (b.burnDps > 0 && e.hp > 0) {
            e.burnTimer = Math.max(e.burnTimer, 2.8);
            e.burnDps = Math.max(e.burnDps, b.burnDps);
          }
          if (b.chainLightning && b.chainLightning > 0) {
            let current: Enemy = e;
            const visited = new Set<number>([e.id]);
            for (let c = 0; c < b.chainLightning; c++) {
              const nextTarget = this.findNearestEnemyExcluding(current.x, current.y, visited);
              if (!nextTarget || Math.hypot(nextTarget.x - current.x, nextTarget.y - current.y) > 210) break;
              visited.add(nextTarget.id);
              this.lightningArcs.push({
                x1: current.x,
                y1: current.y,
                x2: nextTarget.x,
                y2: nextTarget.y,
                life: 0.16,
                maxLife: 0.16,
                color: '#38bdf8',
              });
              this.damageEnemy(nextTarget, dmgToDeal * 0.65, '#38bdf8');
              current = nextTarget;
            }
          }
          if (e.type !== 'boss') {
            e.y -= b.knockback * 0.14;
          }
          this.spawnSparks(b.x, b.y, b.color, 4);
          soundEngine.playHit(e.shield > 0 || e.type === 'apc' || e.type === 'boss');

          b.pierceLeft -= 1;
          if (b.pierceLeft <= 0) {
            if (b.ricochetLeft > 0) {
              const next = this.findNearestEnemyExcluding(b.x, b.y, b.hitIds);
              if (next && Math.hypot(next.x - b.x, next.y - b.y) < 280) {
                b.ricochetLeft -= 1;
                b.pierceLeft = 1;
                const spd = Math.hypot(b.vx, b.vy);
                const na = Math.atan2(next.y - b.y, next.x - b.x);
                b.angle = na;
                b.vx = Math.cos(na) * spd;
                b.vy = Math.sin(na) * spd;
                continue;
              }
            }
            this.bullets.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
      if (removed) continue;
    }
  }

  private triggerSplashDamage(
    x: number,
    y: number,
    radius: number,
    damage: number,
    burnDps: number,
    color: string,
    gravityPull = 0,
    ignoreShield = false,
    executeBonus = 0
  ): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 12,
      sizeEnd: radius,
      color,
      alpha: 0.75,
      life: 0.28,
      maxLife: 0.28,
      kind: 'ring',
    });
    this.spawnSparks(x, y, color, 10);
    soundEngine.playExplosion(0.65);

    const pullR = Math.max(radius, gravityPull);
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const dist = Math.hypot(e.x - x, e.y - y);
      if (gravityPull > 0 && dist > 8 && dist <= pullR && e.type !== 'boss') {
        const pullFactor = 0.42;
        e.x += (x - e.x) * pullFactor;
        e.y += (y - e.y) * pullFactor;
      }
      if (dist <= radius + Math.max(e.width, e.height) * 0.4) {
        const falloff = 1 - Math.max(0, dist / (radius * 1.4)) * 0.45;
        let dmg = damage * falloff;
        if (executeBonus > 0 && (e.type === 'boss' || e.hp / e.maxHp <= 0.35)) {
          dmg *= 1 + executeBonus;
        }
        this.damageEnemy(e, dmg, color, false, ignoreShield);
        if (burnDps > 0 && e.hp > 0) {
          e.burnTimer = Math.max(e.burnTimer, 3.0);
          e.burnDps = Math.max(e.burnDps, burnDps);
        }
      }
    }
  }

  private updateEnemyBullets(dt: number): void {
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.enemyBullets.splice(i, 1);
        continue;
      }

      if (b.kind === 'rocket') {
        b.flightTime = (b.flightTime ?? 0) + dt;
        const t = Math.min(1, b.flightTime / (b.maxFlightTime ?? 1.3));
        b.x = (b.startX ?? 0) + ((b.targetX ?? 0) - (b.startX ?? 0)) * t;
        b.y = (b.startY ?? 0) + ((b.targetY ?? 0) - (b.startY ?? 0)) * t;
        if (t >= 1) {
          const blast = b.blastRadius ?? 68;
          this.spawnExplosion(b.x, b.y, 0.85);
          const dist = Math.hypot(this.px - b.x, this.py - b.y);
          if (dist <= blast + 18) {
            this.damagePlayer(b.damage);
          }
          this.enemyBullets.splice(i, 1);
        }
        continue;
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x < -50 || b.x > this.width + 50 || b.y < -50 || b.y > this.height + 50) {
        this.enemyBullets.splice(i, 1);
        continue;
      }

      if (Math.abs(b.x - this.px) < 22 + b.radius && Math.abs(b.y - this.py) < 30 + b.radius) {
        this.damagePlayer(b.damage);
        this.spawnSparks(b.x, b.y, b.color, 6);
        this.enemyBullets.splice(i, 1);
      }
    }
  }

  private damageEnemy(e: Enemy, amount: number, color: string, silentBurn = false, ignoreShield = false): void {
    if (e.hp <= 0) return;

    const sb = this.getShopBonuses();
    const bossMult = (e.type === 'boss' || e.type === 'duel_bot') && sb.bossDamageBonus > 0 ? 1 + sb.bossDamageBonus : 1;
    const effectiveAmount = amount * bossMult;

    let remaining = effectiveAmount;
    if (!ignoreShield && e.shield > 0) {
      const absorbed = Math.min(e.shield, remaining);
      e.shield -= absorbed;
      remaining -= absorbed;
      if (!silentBurn && absorbed > 0 && remaining <= 0) {
        e.hitFlash = 0.7;
        return;
      }
    }

    e.hp -= remaining;
    e.hitFlash = 1;

    if (!silentBurn && effectiveAmount >= 8) {
      this.spawnFloatingText(
        e.x + (Math.random() - 0.5) * 18,
        e.y - e.height * 0.45,
        String(Math.round(effectiveAmount)),
        color,
        effectiveAmount >= 45 ? 14 : 11
      );
    }

    if (e.hp <= 0) {
      this.destroyEnemy(e);
    }
  }

  private destroyEnemy(e: Enemy): void {
    const idx = this.enemies.indexOf(e);
    if (idx !== -1) this.enemies.splice(idx, 1);

    this.kills += 1;
    this.save.achievementStats.totalKills += 1;
    if (e.type === 'boss') {
      this.save.achievementStats.bossKills += 1;
      if (e.isMiniBoss) {
        this.save.achievementStats.miniBossKills += 1;
      } else if (this.activeMode === 'story') {
        this.save.achievementStats.chapterBossKills += 1;
      }
    }
    // Cerberus / vampiric vehicles (+5 HP) + Shop skill life-on-kill
    const vampHeal =
      this.save.selectedVehicle === 'cerberus' ||
      VEHICLES[this.save.selectedVehicle]?.uniqueSkill?.effect === 'vampiric'
        ? 5
        : 0;
    const killHeal = vampHeal + this.getShopBonuses().lifeOnKill;
    if (killHeal > 0 && this.hp < this.stats.maxHp) {
      this.hp = Math.min(this.stats.maxHp, this.hp + killHeal);
    }
    this.combo += 1;
    if (this.combo > this.save.achievementStats.maxCombo) {
      this.save.achievementStats.maxCombo = this.combo;
    }
    this.comboTimer = 3.2;
    const comboBonus = 1 + Math.min(1.5, this.combo * 0.05);
    this.score += Math.round(e.scoreValue * comboBonus);
    if (this.kills % 5 === 0 || e.type === 'boss') {
      this.checkAchievements();
    }

    const scale = e.type === 'boss' ? 2.4 : e.type === 'duel_bot' ? 2.0 : e.type === 'apc' || e.type === 'truck' ? 1.45 : 0.95;
    this.spawnExplosion(e.x, e.y, scale);
    this.craters.push({ x: e.x, y: e.y, radius: 18 * scale, alpha: 0.55 });
    this.addShake(e.type === 'boss' || e.type === 'duel_bot' ? 0.55 : 0.14, e.type === 'boss' || e.type === 'duel_bot' ? 11 : 4.2);

    // Check Duel Victory
    if (e.type === 'duel_bot' && this.activeMode === 'duel') {
      const diff = DUEL_DIFFICULTIES[this.activeDuelDifficulty];
      this.triggerVictory(
        'Перемога в дуелі!',
        `Знищено суперника ${diff.botName} (${diff.name})`,
        diff.rewardCredits
      );
      return;
    }

    // Check Story Chapter Victory
    if (this.activeMode === 'story') {
      const ch = this.getActiveChapter();
      if (ch.objectiveType === 'kills') {
        this.storyKills += 1;
        if (this.storyKills >= ch.targetKills) {
          this.triggerVictory(
            `Розділ ${ch.chapterNumber} · Рівень ${ch.levelInChapter} пройдено!`,
            `«${ch.title}» — ${ch.location}`,
            ch.rewardCredits
          );
          return;
        }
      } else if (ch.objectiveType === 'boss' && e.type === 'boss') {
        const isFinal = ch.id >= STORY_CHAPTERS.length;
        this.triggerVictory(
          isFinal ? 'Кампанію повністю завершено!' : `Розділ ${ch.chapterNumber} · Рівень ${ch.levelInChapter} пройдено!`,
          `«${ch.bossName ?? 'Сталевий Тиран'}» знищено! ${isFinal ? 'Усі 4 розділи звільнено.' : ch.location}`,
          ch.rewardCredits
        );
        return;
      }
    }

    // Drops
    if (e.type === 'boss') {
      for (let k = 0; k < 10; k++) {
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 90,
          y: e.y + (Math.random() - 0.5) * 80,
          vx: (Math.random() - 0.5) * 140,
          vy: (Math.random() - 0.5) * 140,
          kind: 'xp_big',
          value: 28,
          life: 14,
          spin: Math.random() * Math.PI,
        });
      }
      this.pickups.push({ x: e.x, y: e.y, vx: 0, vy: 0, kind: 'repair', value: 45, life: 16, spin: 0 });
      // Generous boss credit shower
      for (let k = 0; k < 8; k++) {
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 110,
          y: e.y + (Math.random() - 0.5) * 80,
          vx: (Math.random() - 0.5) * 160,
          vy: (Math.random() - 0.5) * 160,
          kind: 'coin',
          value: 25,
          life: 16,
          spin: Math.random() * Math.PI,
        });
      }
      // Guaranteed Energy Cores & Scrap Parts from bosses/mini-bosses
      const coreCount = e.isMiniBoss ? 1 : 2;
      for (let k = 0; k < coreCount; k++) {
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 70,
          y: e.y + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 140,
          vy: (Math.random() - 0.5) * 140,
          kind: 'core',
          value: 1,
          life: 18,
          spin: Math.random() * Math.PI,
        });
      }
      for (let k = 0; k < 4; k++) {
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 90,
          y: e.y + (Math.random() - 0.5) * 70,
          vx: (Math.random() - 0.5) * 150,
          vy: (Math.random() - 0.5) * 150,
          kind: 'part',
          value: e.isMiniBoss ? 3 : 5,
          life: 16,
          spin: Math.random() * Math.PI,
        });
      }
      this.waveBannerText = 'БОСА ЗНИЩЕНО! +100 кр.';
      this.waveBannerTimer = 2.8;
    } else {
      const xpCount = e.type === 'apc' ? 3 : e.type === 'truck' ? 2 : 1;
      for (let k = 0; k < xpCount; k++) {
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 26,
          y: e.y + (Math.random() - 0.5) * 22,
          vx: (Math.random() - 0.5) * 70,
          vy: (Math.random() - 0.5) * 70,
          kind: e.type === 'apc' || e.type === 'truck' ? 'xp_big' : 'xp',
          value: Math.round(e.xpValue / xpCount),
          life: 12,
          spin: Math.random() * Math.PI,
        });
      }

      // Coin drops for purchasing vehicles
      const coinChance = e.type === 'apc' ? 0.9 : e.type === 'truck' ? 0.65 : e.type === 'mortar' ? 0.6 : 0.4;
      if (Math.random() < coinChance) {
        const coinValue = e.type === 'apc' ? 18 : e.type === 'truck' ? 12 : e.type === 'mortar' ? 10 : 6;
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 22,
          y: e.y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 80,
          vy: (Math.random() - 0.5) * 80,
          kind: 'coin',
          value: coinValue,
          life: 13,
          spin: Math.random() * Math.PI,
        });
      }

      // 5% drop chance for Energy Core (permanent stat upgrades)
      if (Math.random() < CORE_DROP_CHANCE) {
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 28,
          y: e.y + (Math.random() - 0.5) * 24,
          vx: (Math.random() - 0.5) * 95,
          vy: (Math.random() - 0.5) * 95,
          kind: 'core',
          value: 1,
          life: 16,
          spin: Math.random() * Math.PI,
        });
      }

      // 10% drop chance for Scrap Parts (permanent vehicle & weapon level upgrades)
      if (Math.random() < PART_DROP_CHANCE) {
        const partValue = e.type === 'apc' ? 4 : e.type === 'truck' ? 2 : e.type === 'mortar' ? 2 : 1;
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 24,
          y: e.y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 85,
          vy: (Math.random() - 0.5) * 85,
          kind: 'part',
          value: partValue,
          life: 14,
          spin: Math.random() * Math.PI,
        });
      }

      const dropRoll = Math.random();
      if (dropRoll < 0.085) {
        this.pickups.push({ x: e.x, y: e.y, vx: 0, vy: 0, kind: 'repair', value: 28, life: 12, spin: 0 });
      } else if (dropRoll < 0.125) {
        this.pickups.push({ x: e.x, y: e.y, vx: 0, vy: 0, kind: 'magnet', value: 1, life: 12, spin: 0 });
      }
    }
  }

  private damagePlayer(amount: number): void {
    if (this.invulnTimer > 0 || this.gameState !== 'PLAYING') return;
    const reduction = Math.min(0.55, this.getShopBonuses().damageReduction);
    const reducedDamage = Math.max(1, amount * (1 - reduction));
    this.hp -= reducedDamage;
    this.invulnTimer = 0.48;
    this.hitFlash = 1;
    this.damageVignette = 0.75;
    this.addShake(0.24, 7.5);
    soundEngine.playPlayerDamage();

    if (this.hp <= 0) {
      this.hp = 0;
      this.spawnExplosion(this.px, this.py, 2.1);
      this.triggerGameOver();
    } else {
      this.emitHud(true);
    }
  }

  private checkAchievements(): void {
    this.save.achievementStats.vehiclesOwned = Math.max(
      this.save.achievementStats.vehiclesOwned,
      this.save.unlockedVehicles.length
    );
    this.save.achievementStats.weaponsOwned = Math.max(
      this.save.achievementStats.weaponsOwned,
      this.save.unlockedWeapons.length
    );
    let anyNew = false;
    for (const ach of ACHIEVEMENTS) {
      if (this.save.unlockedAchievements.includes(ach.id)) continue;
      const prog = getAchievementProgress(ach, this.save.achievementStats);
      if (prog >= ach.goal) {
        this.save.unlockedAchievements = [...this.save.unlockedAchievements, ach.id];
        this.runNewAchievements.push(ach.id);
        anyNew = true;
        if (ach.rewardCredits > 0) {
          this.save.credits += ach.rewardCredits;
          this.save.achievementStats.totalCreditsEarned += ach.rewardCredits;
        }
        let extraLabel = '';
        if (ach.unlockVehicleId && !this.save.unlockedVehicles.includes(ach.unlockVehicleId)) {
          this.save.unlockedVehicles = [...this.save.unlockedVehicles, ach.unlockVehicleId];
          extraLabel = ` · Машина: ${VEHICLES[ach.unlockVehicleId].name}`;
        }
        if (ach.unlockWeaponId && !this.save.unlockedWeapons.includes(ach.unlockWeaponId)) {
          this.save.unlockedWeapons = [...this.save.unlockedWeapons, ach.unlockWeaponId];
          this.unlockedWeapons.add(ach.unlockWeaponId);
          this.weaponLevels[ach.unlockWeaponId] = Math.max(1, this.weaponLevels[ach.unlockWeaponId]);
          extraLabel = ` · Зброя: ${WEAPONS[ach.unlockWeaponId].shortName}`;
        }
        const rewardPart = ach.rewardCredits > 0 ? ` +${ach.rewardCredits} кр.` : '';
        this.toastText = `Досягнення: ${ach.title}${rewardPart}${extraLabel}`;
        this.toastTimer = 4.2;
        soundEngine.playAchievement();
      }
    }
    if (anyNew) {
      persistSaveData(this.save);
    }
  }

  private triggerVictory(title: string, subtitle: string, baseBonusCredits: number): void {
    this.gameState = 'VICTORY';
    this.mouseDown = false;
    soundEngine.playVictory();
    const diffDef = DIFFICULTIES[this.activeDifficulty];
    const sb = this.getShopBonuses();
    const skillCreditMult = 1 + sb.creditMultBonus * 0.5;
    const bonusCredits = Math.round(
      baseBonusCredits * (this.activeMode === 'duel' ? 1 : diffDef.rewardMult) * skillCreditMult
    );
    this.victoryTitle = title;
    this.victorySubtitle = subtitle;
    this.victoryUnlockText = null;
    this.runBonusCredits = bonusCredits;
    this.save.credits += bonusCredits;
    this.save.achievementStats.totalCreditsEarned += bonusCredits;

    if (this.activeDifficulty === 'impossible') {
      this.save.achievementStats.impossibleRunsWon += 1;
    }

    if (this.activeMode === 'duel') {
      this.save.duelWins += 1;
      this.save.achievementStats.duelWins += 1;
      if (this.activeDifficulty === 'hard' || this.activeDifficulty === 'impossible') {
        this.save.achievementStats.hardDuelWins += 1;
      }
      if (this.hp / this.stats.maxHp >= 0.8) {
        this.save.achievementStats.perfectDuel = 1;
      }
    } else if (this.activeMode === 'story') {
      const ch = this.getActiveChapter();
      if (ch.unlockKind === 'vehicle' && ch.unlockVehicleId && !this.save.unlockedVehicles.includes(ch.unlockVehicleId)) {
        this.save.unlockedVehicles = [...this.save.unlockedVehicles, ch.unlockVehicleId];
        this.victoryUnlockText = `Нова ексклюзивна машина: ${VEHICLES[ch.unlockVehicleId].name}`;
      } else if (ch.unlockKind === 'weapon' && ch.unlockWeaponId && !this.save.unlockedWeapons.includes(ch.unlockWeaponId)) {
        this.save.unlockedWeapons = [...this.save.unlockedWeapons, ch.unlockWeaponId];
        this.victoryUnlockText = `Новий ексклюзивний кулемет: ${WEAPONS[ch.unlockWeaponId].name}`;
      }
      this.save.achievementStats.storyCompleted = Math.max(this.save.achievementStats.storyCompleted, ch.id);
      if (this.activeStoryChapter >= this.save.storyUnlockedChapter && this.save.storyUnlockedChapter < STORY_CHAPTERS.length) {
        this.save.storyUnlockedChapter = this.activeStoryChapter + 1;
      }
    }

    this.isNewBest = this.activeMode === 'endless' && this.score > this.save.bestScore;
    if (this.score > this.save.bestScore) {
      this.save.bestScore = Math.floor(this.score);
      this.save.achievementStats.bestScore = Math.max(this.save.achievementStats.bestScore, this.save.bestScore);
    }
    if (this.kills > this.save.bestKills) this.save.bestKills = this.kills;
    if (this.level > this.save.bestLevel) {
      this.save.bestLevel = this.level;
      this.save.achievementStats.bestLevel = Math.max(this.save.achievementStats.bestLevel, this.level);
    }
    this.checkAchievements();
    persistSaveData(this.save);
    this.emitHud(true);
    // Immediately wipe all in-run level-up upgrades after emitting final result snapshot
    this.resetRunUpgrades();
  }

  private triggerGameOver(): void {
    this.gameState = 'GAME_OVER';
    this.mouseDown = false;
    this.touchFireButton = false;
    this.touchAimActive = false;
    this.joyX = 0;
    this.joyY = 0;
    soundEngine.playGameOver();

    const diffDef = DIFFICULTIES[this.activeDifficulty];
    const skillCreditMult = 1 + this.getShopBonuses().creditMultBonus * 0.5;
    // End-of-run bonus payout based on mode & progress (halved by CREDIT_REWARD_MULT)
    if (this.activeMode === 'duel') {
      this.runBonusCredits = Math.max(
        8,
        Math.round((this.score / 40) * diffDef.rewardMult * CREDIT_REWARD_MULT * skillCreditMult)
      );
    } else if (this.activeMode === 'story') {
      this.runBonusCredits = Math.max(
        10,
        Math.round((this.storyKills * 5 + this.score / 30) * diffDef.rewardMult * CREDIT_REWARD_MULT * skillCreditMult)
      );
    } else {
      this.runBonusCredits = Math.max(
        8,
        Math.round((this.score / 22 + (this.wave - 1) * 35) * diffDef.rewardMult * CREDIT_REWARD_MULT * skillCreditMult)
      );
    }
    this.save.credits += this.runBonusCredits;
    this.save.achievementStats.totalCreditsEarned += this.runBonusCredits;

    this.isNewBest = this.activeMode === 'endless' && this.score > this.save.bestScore;
    if (this.score > this.save.bestScore) {
      this.save.bestScore = Math.floor(this.score);
      this.save.achievementStats.bestScore = Math.max(this.save.achievementStats.bestScore, this.save.bestScore);
    }
    if (this.activeMode === 'endless' && this.wave > this.save.bestWave) {
      this.save.bestWave = this.wave;
      this.save.achievementStats.bestWave = Math.max(this.save.achievementStats.bestWave, this.wave);
    }
    if (this.level > this.save.bestLevel) {
      this.save.bestLevel = this.level;
      this.save.achievementStats.bestLevel = Math.max(this.save.achievementStats.bestLevel, this.level);
    }
    if (this.kills > this.save.bestKills) this.save.bestKills = this.kills;
    this.checkAchievements();
    persistSaveData(this.save);
    this.emitHud(true);
    // Immediately wipe all in-run level-up upgrades after emitting final result snapshot
    this.resetRunUpgrades();
  }

  private updatePickups(dt: number): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.life -= dt;
      p.spin += dt * 4;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.y += this.roadSpeed * 0.28 * dt + p.vy * dt;
      p.x += p.vx * dt;

      const dist = Math.hypot(this.px - p.x, this.py - p.y);
      if (dist < this.stats.magnetRadius) {
        const pull = (1 - dist / this.stats.magnetRadius) * 560 + 220;
        p.x += ((this.px - p.x) / Math.max(1, dist)) * pull * dt;
        p.y += ((this.py - p.y) / Math.max(1, dist)) * pull * dt;
      }

      if (dist < 36) {
        if (p.kind === 'repair') {
          this.hp = Math.min(this.stats.maxHp, this.hp + p.value);
          soundEngine.playPickup(true);
          this.spawnFloatingText(this.px, this.py - 40, `+${p.value} HP`, '#10b981', 14);
        } else if (p.kind === 'coin') {
          const nomadMult =
            this.save.selectedVehicle === 'nomad' ||
            VEHICLES[this.save.selectedVehicle]?.uniqueSkill?.effect === 'magnet_coins'
              ? 1.25
              : 1;
          const skillCreditMult = 1 + this.getShopBonuses().creditMultBonus;
          const coinGain = Math.max(
            1,
            Math.round(
              p.value * nomadMult * skillCreditMult * DIFFICULTIES[this.activeDifficulty].rewardMult * CREDIT_REWARD_MULT
            )
          );
          this.runCredits += coinGain;
          this.save.credits += coinGain;
          this.save.achievementStats.totalCreditsEarned += coinGain;
          soundEngine.playCoin();
          this.spawnFloatingText(this.px, this.py - 40, `+${coinGain} кр.`, '#34d399', 13);
        } else if (p.kind === 'core') {
          this.runCores += p.value;
          this.save.cores += p.value;
          persistSaveData(this.save);
          soundEngine.playLevelUp();
          this.spawnFloatingText(this.px, this.py - 46, `+${p.value} ЯДРО`, '#c084fc', 15);
        } else if (p.kind === 'part') {
          this.runParts += p.value;
          this.save.parts += p.value;
          persistSaveData(this.save);
          soundEngine.playCoin();
          this.spawnFloatingText(this.px, this.py - 40, `+${p.value} ДЕТ.`, '#fb923c', 13);
        } else if (p.kind === 'magnet') {
          soundEngine.playPickup(true);
          this.spawnFloatingText(this.px, this.py - 40, 'МАГНІТ!', '#38bdf8', 14);
          for (const other of this.pickups) {
            if (
              other.kind === 'xp' ||
              other.kind === 'xp_big' ||
              other.kind === 'coin' ||
              other.kind === 'core' ||
              other.kind === 'part'
            ) {
              other.x = this.px;
              other.y = this.py;
            }
          }
        } else {
          const xpGain = Math.max(1, Math.round(p.value * (1 + this.getShopBonuses().xpMultBonus)));
          this.gainXp(xpGain);
          soundEngine.playPickup(false);
        }
        this.pickups.splice(i, 1);
        continue;
      }

      if (p.life <= 0 || p.y > this.height + 60) {
        this.pickups.splice(i, 1);
      }
    }
  }

  private gainXp(amount: number): void {
    this.xp += amount;
    if (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = Math.round(55 + this.level * 36 + Math.pow(this.level, 1.45) * 14);
      soundEngine.playLevelUp();

      this.levelUpChoices = rollLevelUpChoices({
        level: this.level,
        unlockedWeapons: this.unlockedWeapons,
        weaponLevels: this.weaponLevels,
        tiers: this.upgradeTiers,
      });
      this.gameState = 'LEVEL_UP';
      this.mouseDown = false;
      this.emitHud(true);
    }
  }

  private updateEmpWaves(dt: number): void {
    for (let i = this.empWaves.length - 1; i >= 0; i--) {
      const w = this.empWaves[i];
      w.life -= dt;
      const t = 1 - Math.max(0, w.life / w.maxLife);
      w.radius = 20 + (w.maxRadius - 20) * (1 - Math.pow(1 - t, 3));
      if (w.life <= 0) this.empWaves.splice(i, 1);
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.drag) {
        p.vx *= p.drag;
        p.vy *= p.drag;
      }
    }
  }

  private updateCasings(dt: number): void {
    for (let i = this.casings.length - 1; i >= 0; i--) {
      const c = this.casings[i];
      c.life -= dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.angle += c.vAngle * dt;
      c.vx *= 0.96;
      if (c.life <= 0) this.casings.splice(i, 1);
    }
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private spawnSparks(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 2.5,
        sizeEnd: 0.5,
        color,
        alpha: 1,
        life: 0.18 + Math.random() * 0.18,
        maxLife: 0.36,
        drag: 0.9,
        kind: 'spark',
      });
    }
  }

  private spawnExplosion(x: number, y: number, scale: number): void {
    soundEngine.playExplosion(scale);
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 10 * scale,
      sizeEnd: 58 * scale,
      color: '#fbbf24',
      alpha: 0.9,
      life: 0.32,
      maxLife: 0.32,
      kind: 'ring',
    });

    const fireCount = Math.floor(10 * scale);
    for (let i = 0; i < fireCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (40 + Math.random() * 160) * Math.min(1.5, scale);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: (8 + Math.random() * 10) * scale,
        sizeEnd: 2,
        color: i % 3 === 0 ? '#fef08a' : i % 2 === 0 ? '#f97316' : '#ef4444',
        alpha: 0.95,
        life: 0.3 + Math.random() * 0.25,
        maxLife: 0.55,
        drag: 0.92,
        kind: 'circle',
      });
    }

    const smokeCount = Math.floor(7 * scale);
    for (let i = 0; i < smokeCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 85;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd + 35,
        size: 10 * scale,
        sizeEnd: 28 * scale,
        color: '#2b2f36',
        alpha: 0.65,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        drag: 0.94,
        kind: 'smoke',
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string, size = 12): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -52,
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
      size,
    });
  }

  private addShake(duration: number, intensity: number): void {
    this.shakeTime = Math.max(this.shakeTime, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private findNearestEnemy(x: number, y: number): Enemy | null {
    let best: Enemy | null = null;
    let bestDist = Infinity;
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  private findNearestEnemyExcluding(x: number, y: number, exclude: Set<number>): Enemy | null {
    let best: Enemy | null = null;
    let bestDist = Infinity;
    for (const e of this.enemies) {
      if (exclude.has(e.id)) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  private pickMissileTarget(index: number): Enemy | null {
    if (this.enemies.length === 0) return null;
    const sorted = [...this.enemies].sort((a, b) => b.maxHp - a.maxHp || a.y - b.y);
    return sorted[index % sorted.length];
  }

  private emitHud(force: boolean): void {
    if (!force && this.gameState === 'TITLE_MENU') return;
    const bossEntity = this.enemies.find((e) => e.type === 'boss');
    const boss = bossEntity
      ? {
          name: bossEntity.bossName ?? `Дредноут · Хвиля ${this.wave}`,
          hp: Math.max(0, Math.ceil(bossEntity.hp + bossEntity.shield)),
          maxHp: Math.ceil(bossEntity.maxHp + bossEntity.maxShield),
          kind: (bossEntity.isMiniBoss ? 'miniboss' : 'boss') as 'miniboss' | 'boss',
        }
      : null;

    const duelEntity = this.enemies.find((e) => e.type === 'duel_bot');
    const diffDef = DUEL_DIFFICULTIES[this.activeDuelDifficulty];
    const duel =
      this.activeMode === 'duel' && duelEntity
        ? {
            botName: duelEntity.botName ?? diffDef.botName,
            botVehicleName: VEHICLES[duelEntity.botVehicleId ?? diffDef.botVehicle].name,
            botWeaponName: WEAPONS[duelEntity.botWeaponId ?? diffDef.botWeapon].shortName,
            botHp: Math.max(0, Math.ceil(duelEntity.hp)),
            botMaxHp: Math.ceil(duelEntity.maxHp),
            botShield: Math.max(0, Math.ceil(duelEntity.shield)),
            rewardCredits: diffDef.rewardCredits,
            difficultyName: diffDef.name,
          }
        : null;

    const ch = this.getActiveChapter();
    const unlockLabel =
      ch.unlockKind === 'vehicle' && ch.unlockVehicleId
        ? VEHICLES[ch.unlockVehicleId].name
        : ch.unlockKind === 'weapon' && ch.unlockWeaponId
        ? WEAPONS[ch.unlockWeaponId].shortName
        : '';
    const story =
      this.activeMode === 'story'
        ? {
            chapterId: ch.id,
            chapterNumber: ch.chapterNumber,
            levelInChapter: ch.levelInChapter,
            chapterTitle: ch.chapterTitle,
            totalChapters: STORY_CHAPTERS.length,
            act: ch.act,
            title: ch.title,
            location: ch.location,
            objectiveType: ch.objectiveType,
            progress: ch.objectiveType === 'boss' ? (bossEntity ? 0 : 1) : this.storyKills,
            target: ch.targetKills,
            rewardCredits: Math.round(ch.rewardCredits * DIFFICULTIES[this.activeDifficulty].rewardMult),
            dispatchText: this.storyDispatchText,
            unlockLabel,
          }
        : null;

    const activeVeh = VEHICLES[this.gameState === 'TITLE_MENU' ? this.previewVehicle : this.save.selectedVehicle];
    const uniqueSkill = activeVeh.uniqueSkill
      ? {
          kind: activeVeh.uniqueSkill.kind,
          name: activeVeh.uniqueSkill.name,
          description: activeVeh.uniqueSkill.description,
          keyLabel: 'C',
          cooldownLeft: this.uniqueCooldown,
          maxCooldown: activeVeh.uniqueSkill.cooldown ?? 14,
          activeLeft: this.uniqueActive,
          color: activeVeh.uniqueSkill.color,
        }
      : null;

    const activeMaxAmmo = this.getEffectiveMagSize(this.activeWeapon);
    const activeAmmo = Math.min(activeMaxAmmo, this.weaponAmmo[this.activeWeapon] ?? activeMaxAmmo);
    const reloadProgress = this.reloading && this.reloadDuration > 0 ? 1 - Math.max(0, this.reloadTimer / this.reloadDuration) : 0;

    this.onHudUpdate({
      gameState: this.gameState,
      mode: this.save.selectedMode,
      difficulty: this.save.difficulty,
      duelDifficulty: this.save.difficulty,
      storyChapter: this.save.storyChapter,
      storyUnlockedChapter: this.save.storyUnlockedChapter,
      duelWins: this.save.duelWins,
      duel,
      story,
      victoryTitle: this.victoryTitle,
      victorySubtitle: this.victorySubtitle,
      victoryUnlockText: this.victoryUnlockText,
      hasNextChapter: this.activeMode === 'story' && this.activeStoryChapter < STORY_CHAPTERS.length,
      hp: Math.ceil(this.hp),
      maxHp: Math.ceil(this.stats.maxHp),
      xp: Math.floor(this.xp),
      xpToNext: this.xpToNext,
      level: this.level,
      score: Math.floor(this.score),
      kills: this.kills,
      wave: this.wave,
      elapsedSec: Math.floor(this.elapsedSec),
      distanceKm: this.distanceKm,
      combo: this.combo,
      activeWeapon: this.activeWeapon,
      ammo: activeAmmo,
      maxAmmo: activeMaxAmmo,
      reloading: this.reloading,
      reloadProgress,
      weapons: WEAPON_ORDER.map((id) => {
        const wMax = this.getEffectiveMagSize(id);
        const wAmmo = Math.min(wMax, this.weaponAmmo[id] ?? wMax);
        const isActive = this.activeWeapon === id;
        return {
          id,
          key: WEAPONS[id].key,
          name: WEAPONS[id].name,
          shortName: WEAPONS[id].shortName,
          unlocked: this.unlockedWeapons.has(id),
          level: this.weaponLevels[id] ?? 0,
          active: isActive,
          color: WEAPONS[id].color,
          spinRatio: id === 'vulcan' ? this.vulcanSpin : 0,
          ammo: wAmmo,
          maxAmmo: wMax,
          reloading: isActive && this.reloading,
          reloadProgress: isActive ? reloadProgress : 0,
          unlockSource: WEAPONS[id].unlockSource,
        };
      }),
      skills: SKILL_ORDER.map((id) => {
        const mult =
          id === 'nitro'
            ? this.skillStats.nitroCdMult
            : id === 'emp'
            ? this.skillStats.empCdMult
            : id === 'missiles'
            ? this.skillStats.missileCdMult
            : this.skillStats.overdriveCdMult;
        return {
          id,
          keyLabel: SKILLS[id].keyLabel,
          name: SKILLS[id].name,
          cooldownLeft: this.skillCooldowns[id],
          maxCooldown: SKILLS[id].baseCooldown * mult,
          activeLeft: this.skillActive[id],
          color: SKILLS[id].color,
        };
      }),
      uniqueSkill,
      levelUpChoices: this.levelUpChoices,
      boss,
      briefingActive: this.briefingActive,
      briefingLines: this.briefingLines,
      briefingIndex: this.briefingIndex,
      bossRadioLine: this.bossRadioLine,
      muted: this.save.muted,
      autoFire: this.save.autoFire,
      deviceMode: this.save.deviceMode,
      drones: this.stats.drones,
      waveBannerText: this.waveBannerText,
      toastText: this.toastText,
      isNewBest: this.isNewBest,
      bestScore: this.save.bestScore,
      bestWave: this.save.bestWave,
      bestLevel: this.save.bestLevel,
      bestKills: this.save.bestKills,
      selectedVehicle: this.gameState === 'TITLE_MENU' ? this.previewVehicle : this.save.selectedVehicle,
      credits: this.save.credits,
      runCredits: this.runCredits,
      runBonusCredits: this.runBonusCredits,
      cores: this.save.cores,
      parts: this.save.parts,
      runCores: this.runCores,
      runParts: this.runParts,
      statUpgrades: { ...this.save.statUpgrades },
      vehicleUpgrades: { ...this.save.vehicleUpgrades },
      weaponUpgrades: { ...this.save.weaponUpgrades },
      unlockedVehicles: this.save.unlockedVehicles,
      selectedWeapon: this.gameState === 'TITLE_MENU' ? this.previewWeapon : this.save.selectedWeapon,
      unlockedWeapons: this.save.unlockedWeapons,
      unlockedAchievements: this.save.unlockedAchievements,
      purchasedSkills: this.save.purchasedSkills,
      achievementStats: { ...this.save.achievementStats },
      newAchievements: [...this.runNewAchievements],
    });
  }

  // ==================== RENDERING ====================

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Screen shake transform
    if (this.shakeTime > 0) {
      const mag = this.shakeIntensity * Math.min(1, this.shakeTime * 5);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    this.drawDesertAndRoad(ctx);
    this.drawCratersAndSkids(ctx);
    this.drawTelegraphs(ctx);
    this.drawPickups(ctx);
    this.drawCasings(ctx);
    this.drawEmpWaves(ctx);

    for (const e of this.enemies) {
      this.drawEnemy(ctx, e);
    }

    this.drawPlayer(ctx);
    this.drawDrones(ctx);
    this.drawBullets(ctx);
    this.drawLightningArcs(ctx);
    this.drawEnemyBullets(ctx);
    this.drawParticles(ctx);
    this.drawFloatingTexts(ctx);

    if (this.gameState === 'PLAYING' && !this.touchActive && this.save.deviceMode !== 'phone') {
      this.drawReticle(ctx);
    }

    // Subtle red damage vignette
    if (this.damageVignette > 0) {
      const grad = ctx.createRadialGradient(
        this.width / 2,
        this.height / 2,
        this.height * 0.25,
        this.width / 2,
        this.height / 2,
        Math.max(this.width, this.height) * 0.72
      );
      grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      grad.addColorStop(1, `rgba(239, 68, 68, ${this.damageVignette * 0.45})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  private drawDesertAndRoad(ctx: CanvasRenderingContext2D): void {
    // Atmosphere palette shifts subtly per Story chapter or Duel arena
    const ch = this.save.selectedMode === 'story' ? this.getActiveChapter() : null;
    ctx.fillStyle = ch ? ch.sandColor : this.save.selectedMode === 'duel' ? '#b8946e' : '#c49d6e';
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle horizontal sand dune bands scrolling with highway
    const bandStep = 140;
    const bandOffset = this.scrollY % bandStep;
    ctx.fillStyle = ch ? ch.duneColor : 'rgba(155, 114, 67, 0.16)';
    for (let y = bandOffset - bandStep; y < this.height + bandStep; y += bandStep) {
      ctx.beginPath();
      ctx.ellipse(this.roadLeft * 0.45, y, this.roadLeft * 0.7, 26, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(this.roadRight + (this.width - this.roadRight) * 0.55, y + 70, (this.width - this.roadRight) * 0.7, 26, 0.06, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gravel shoulders
    ctx.fillStyle = ch ? ch.shoulderColor : '#9f8260';
    ctx.fillRect(this.roadLeft - 24, 0, 24, this.height);
    ctx.fillRect(this.roadRight, 0, 24, this.height);

    // Asphalt highway
    ctx.fillStyle = '#31363c';
    ctx.fillRect(this.roadLeft, 0, this.roadWidth, this.height);

    // Subtle worn tire lane tracks
    ctx.fillStyle = 'rgba(20, 23, 27, 0.25)';
    const laneCount = this.roadWidth >= 600 ? 4 : 3;
    const laneW = this.roadWidth / laneCount;
    for (let i = 0; i < laneCount; i++) {
      const lx = this.roadLeft + i * laneW + laneW / 2;
      ctx.fillRect(lx - laneW * 0.28, 0, 12, this.height);
      ctx.fillRect(lx + laneW * 0.28 - 12, 0, 12, this.height);
    }

    // Subtle asphalt cracks
    ctx.strokeStyle = 'rgba(15, 18, 22, 0.45)';
    ctx.lineWidth = 1.5;
    for (const c of this.roadCracks) {
      const x = this.roadLeft + c.relX * this.roadWidth;
      ctx.beginPath();
      ctx.moveTo(x, c.y);
      ctx.lineTo(x + Math.cos(c.angle) * c.len, c.y + Math.sin(c.angle) * c.len);
      ctx.stroke();
    }

    // Guardrail shadow & steel barrier stripes
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(this.roadLeft - 6, 0, 8, this.height);
    ctx.fillRect(this.roadRight - 2, 0, 8, this.height);

    ctx.fillStyle = '#d4d8dc';
    ctx.fillRect(this.roadLeft - 5, 0, 5, this.height);
    ctx.fillRect(this.roadRight, 0, 5, this.height);

    const postStep = 64;
    const postOffset = this.scrollY % postStep;
    ctx.fillStyle = '#6b7280';
    for (let y = postOffset - postStep; y < this.height + postStep; y += postStep) {
      ctx.fillRect(this.roadLeft - 8, y, 10, 6);
      ctx.fillRect(this.roadRight - 2, y, 10, 6);
    }

    // Solid outer white edge stripes
    ctx.fillStyle = 'rgba(241, 243, 245, 0.65)';
    ctx.fillRect(this.roadLeft + 12, 0, 4, this.height);
    ctx.fillRect(this.roadRight - 16, 0, 4, this.height);

    // Center amber lines & dashed lane markers
    const dashStep = 76;
    const dashOffset = this.scrollY % dashStep;
    for (let i = 1; i < laneCount; i++) {
      const lx = this.roadLeft + i * laneW;
      if (laneCount === 4 && i === 2) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
        ctx.fillRect(lx - 5, 0, 3.5, this.height);
        ctx.fillRect(lx + 1.5, 0, 3.5, this.height);
      } else {
        ctx.fillStyle = 'rgba(241, 243, 245, 0.55)';
        for (let y = dashOffset - dashStep; y < this.height + dashStep; y += dashStep) {
          ctx.fillRect(lx - 2, y, 4, 38);
        }
      }
    }

    // Desert props
    for (const p of this.props) {
      const x = p.side === -1 ? this.roadLeft - p.offsetX : this.roadRight + p.offsetX;
      if (x < -80 || x > this.width + 80) continue;

      if (p.kind === 'milepost') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x + 3, p.y + 3, 6, 12);
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(x, p.y, 6, 12);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(x, p.y, 6, 4);
      } else if (p.kind === 'rock') {
        ctx.fillStyle = 'rgba(60, 38, 18, 0.25)';
        ctx.beginPath();
        ctx.ellipse(x + 5, p.y + 6, p.size * 0.9, p.size * 0.65, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8b6844';
        ctx.beginPath();
        ctx.ellipse(x, p.y, p.size * 0.85, p.size * 0.6, p.seed % 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a58059';
        ctx.beginPath();
        ctx.ellipse(x - p.size * 0.2, p.y - p.size * 0.15, p.size * 0.45, p.size * 0.28, 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'cactus') {
        ctx.fillStyle = 'rgba(60, 38, 18, 0.24)';
        ctx.beginPath();
        ctx.ellipse(x + 6, p.y + 5, 9, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4d7342';
        ctx.beginPath();
        ctx.arc(x, p.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 7, p.y - 3, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6c965c';
        ctx.beginPath();
        ctx.arc(x - 1.5, p.y - 1.5, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'bush') {
        ctx.fillStyle = 'rgba(60, 38, 18, 0.2)';
        ctx.beginPath();
        ctx.arc(x + 3, p.y + 3, p.size * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#797d42';
        ctx.beginPath();
        ctx.arc(x, p.y, p.size * 0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#929653';
        ctx.beginPath();
        ctx.arc(x - 3, p.y - 2, p.size * 0.34, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'mesa') {
        ctx.fillStyle = 'rgba(65, 36, 16, 0.26)';
        ctx.beginPath();
        ctx.roundRect(x - p.size * 0.65 + 8, p.y - p.size * 0.5 + 8, p.size * 1.3, p.size, 18);
        ctx.fill();
        ctx.fillStyle = '#9b5e36';
        ctx.beginPath();
        ctx.roundRect(x - p.size * 0.65, p.y - p.size * 0.5, p.size * 1.3, p.size, 18);
        ctx.fill();
        ctx.fillStyle = '#b9784c';
        ctx.beginPath();
        ctx.roundRect(x - p.size * 0.45, p.y - p.size * 0.34, p.size * 0.9, p.size * 0.66, 12);
        ctx.fill();
      }
    }
  }

  private drawCratersAndSkids(ctx: CanvasRenderingContext2D): void {
    for (const s of this.skids) {
      ctx.fillStyle = `rgba(15, 17, 20, ${s.alpha})`;
      ctx.fillRect(s.x - s.width / 2, s.y - s.length / 2, s.width, s.length);
    }
    for (const c of this.craters) {
      ctx.save();
      ctx.fillStyle = `rgba(16, 18, 20, ${c.alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(120, 62, 20, ${c.alpha * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawTelegraphs(ctx: CanvasRenderingContext2D): void {
    // Ram truck lane warning
    for (const e of this.enemies) {
      if (e.type === 'truck' && e.telegraphTimer > 0) {
        const pulse = 0.25 + Math.sin(performance.now() * 0.02) * 0.14;
        ctx.save();
        ctx.fillStyle = `rgba(245, 158, 11, ${pulse * 0.45})`;
        ctx.fillRect(e.x - 24, Math.max(0, e.y), 48, this.height);
        ctx.strokeStyle = `rgba(245, 158, 11, ${pulse + 0.3})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.strokeRect(e.x - 24, Math.max(0, e.y), 48, this.height);
        ctx.restore();
      }
    }

    // Enemy mortar ground target rings
    for (const b of this.enemyBullets) {
      if (b.kind === 'rocket') {
        const tx = b.targetX ?? b.x;
        const ty = b.targetY ?? b.y;
        const r = b.blastRadius ?? 68;
        const progress = Math.min(1, (b.flightTime ?? 0) / (b.maxFlightTime ?? 1.3));
        ctx.save();
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 + progress * 0.55})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(tx, ty, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(239, 68, 68, ${0.08 + progress * 0.22})`;
        ctx.beginPath();
        ctx.arc(tx, ty, r * progress, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  private drawPickups(ctx: CanvasRenderingContext2D): void {
    for (const p of this.pickups) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin);
      if (p.kind === 'repair') {
        ctx.rotate(-p.spin);
        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#ecfdf5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-11, -11, 22, 22, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ecfdf5';
        ctx.fillRect(-2.5, -6.5, 5, 13);
        ctx.fillRect(-6.5, -2.5, 13, 5);
      } else if (p.kind === 'magnet') {
        ctx.rotate(-p.spin);
        ctx.fillStyle = '#0284c7';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI, false);
        ctx.stroke();
      } else if (p.kind === 'coin') {
        ctx.rotate(-p.spin);
        ctx.fillStyle = '#059669';
        ctx.strokeStyle = '#a7f3d0';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ecfdf5';
        ctx.font = '700 10px "Oswald", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('₴', 0, 0.5);
      } else if (p.kind === 'core') {
        ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a855f7';
        ctx.strokeStyle = '#f3e8ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -10.5);
        ctx.lineTo(8.5, 0);
        ctx.lineTo(0, 10.5);
        ctx.lineTo(-8.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f3e8ff';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'part') {
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#ffedd5';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let t = 0; t < 6; t++) {
          const a = (Math.PI * 2 * t) / 6;
          const ox = Math.cos(a) * 9.5;
          const oy = Math.sin(a) * 9.5;
          if (t === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1f1610';
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const big = p.kind === 'xp_big';
        const r = big ? 9 : 6;
        ctx.fillStyle = big ? '#f59e0b' : '#fbbf24';
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.85, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.85, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawCasings(ctx: CanvasRenderingContext2D): void {
    for (const c of this.casings) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.globalAlpha = Math.max(0, c.life / c.maxLife);
      ctx.fillStyle = c.color;
      ctx.fillRect(-3.5, -1.4, 7, 2.8);
      ctx.restore();
    }
  }

  private drawEmpWaves(ctx: CanvasRenderingContext2D): void {
    for (const w of this.empWaves) {
      const alpha = Math.max(0, w.life / w.maxLife);
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.lineWidth = 6 * alpha + 2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.14})`;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.px, this.py);
    ctx.rotate(this.pTilt);
    if (this.stealthActive > 0) ctx.globalAlpha = 0.45;

    const vId = this.gameState === 'TITLE_MENU' ? this.previewVehicle : this.save.selectedVehicle;
    const vDef = VEHICLES[vId];
    const hit = this.hitFlash > 0.3;
    const bodyFill = hit ? '#fca5a5' : vDef.primaryColor;
    const hoodFill = hit ? '#fecaca' : vDef.secondaryColor;

    // Subtle ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    if (
      vId === 'titan' ||
      vId === 'mammoth' ||
      vId === 'valkyrie' ||
      vDef.chassisStyle === 'tank' ||
      vDef.chassisStyle === 'fortress' ||
      vDef.chassisStyle === 'gunship'
    ) {
      ctx.roundRect(-27, -38, 60, 86, 10);
    } else if (vId === 'hornet' || vDef.chassisStyle === 'buggy') {
      ctx.roundRect(-19, -27, 44, 62, 10);
    } else if (vId === 'falcon' || vId === 'phantom' || vDef.chassisStyle === 'interceptor' || vDef.chassisStyle === 'stealth') {
      ctx.roundRect(-20, -34, 46, 74, 10);
    } else {
      ctx.roundRect(-21, -30, 48, 70, 9);
    }
    ctx.fill();

    // Headlight cones
    const beam = ctx.createLinearGradient(0, -34, 0, -155);
    beam.addColorStop(0, 'rgba(254, 243, 199, 0.24)');
    beam.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-18, -32);
    ctx.lineTo(-42, -155);
    ctx.lineTo(42, -155);
    ctx.lineTo(18, -32);
    ctx.closePath();
    ctx.fill();

    if (vId === 'titan') {
      // Heavy 6-wheel tires
      ctx.fillStyle = '#15181b';
      for (const [wx, wy] of [
        [-28, -28],
        [19, -28],
        [-28, 1],
        [19, 1],
        [-28, 22],
        [19, 22],
      ]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 9, 17, 2.5);
        ctx.fill();
      }
      // Heavy armored chassis
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = '#1a1d21';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-24, -39, 48, 82, 6);
      ctx.fill();
      ctx.stroke();
      // Heavy reinforced hood & stripes
      ctx.fillStyle = hoodFill;
      ctx.beginPath();
      ctx.roundRect(-20, -33, 40, 20, 4);
      ctx.fill();
      ctx.fillStyle = vDef.accentColor;
      ctx.fillRect(-19, -37, 38, 3);
      // Wide cab windshield
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-18, -11, 36, 9, 2);
      ctx.fill();
      // Cargo deck plates
      ctx.fillStyle = '#2d333b';
      ctx.beginPath();
      ctx.roundRect(-20, 2, 40, 34, 3);
      ctx.fill();
      ctx.fillStyle = '#3b424c';
      ctx.fillRect(-16, 6, 32, 8);
      ctx.fillRect(-16, 20, 32, 10);
      // Massive plow bumper
      ctx.fillStyle = '#1f2328';
      ctx.fillRect(-26, -43, 52, 7);
    } else if (vId === 'hornet') {
      // Exposed wide desert buggy wheels
      ctx.fillStyle = '#181a1d';
      for (const [wx, wy] of [
        [-23, -21],
        [14, -21],
        [-25, 11],
        [16, 11],
      ]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 9, 17, 3);
        ctx.fill();
      }
      // Suspension arms
      ctx.strokeStyle = '#2a2e33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-19, -13);
      ctx.lineTo(19, -13);
      ctx.moveTo(-21, 19);
      ctx.lineTo(21, 19);
      ctx.stroke();
      // Tapered buggy body
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = '#4d2d09';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, -30);
      ctx.lineTo(11, -30);
      ctx.lineTo(16, -2);
      ctx.lineTo(15, 29);
      ctx.lineTo(-15, 29);
      ctx.lineTo(-16, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hood stripe & open roll cage
      ctx.fillStyle = hoodFill;
      ctx.fillRect(-6, -26, 12, 18);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-10, -8, 20, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#26292e';
      ctx.fillRect(-12, 14, 24, 10);
      // Light bullbar
      ctx.fillStyle = '#272c32';
      ctx.fillRect(-14, -33, 28, 4);
    } else if (vId === 'falcon') {
      // Sleek wide-grip interceptor tires
      ctx.fillStyle = '#111418';
      for (const [wx, wy] of [
        [-21, -22],
        [14, -22],
        [-21, 14],
        [14, 14],
      ]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 7, 16, 2.5);
        ctx.fill();
      }
      // Aerodynamic interceptor body
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = '#0f1f2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-15, -35);
      ctx.lineTo(15, -35);
      ctx.lineTo(19, -12);
      ctx.lineTo(19, 28);
      ctx.lineTo(13, 35);
      ctx.lineTo(-13, 35);
      ctx.lineTo(-19, 28);
      ctx.lineTo(-19, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sleek hood & twin cyan accents
      ctx.fillStyle = hoodFill;
      ctx.beginPath();
      ctx.moveTo(-11, -31);
      ctx.lineTo(11, -31);
      ctx.lineTo(14, -10);
      ctx.lineTo(-14, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = vDef.accentColor;
      ctx.fillRect(-1.5, -33, 3, 22);
      ctx.fillRect(-14, 30, 28, 3);
      // Wrap-around dark canopy
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 12, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.fillRect(-11, -7, 12, 3);
      // Rear spoiler
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-18, 28, 36, 4);
      // Front splitter
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-18, -37, 36, 4);
    } else if (vId === 'kozak') {
      // Classic armored Kozak SUV
      ctx.fillStyle = '#181a1d';
      for (const [wx, wy] of [
        [-23, -22],
        [15, -22],
        [-23, 14],
        [15, 14],
      ]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 8, 17, 2.5);
        ctx.fill();
      }
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = '#1e2518';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-20, -34, 40, 68, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hoodFill;
      ctx.beginPath();
      ctx.roundRect(-15, -28, 30, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#38462c';
      ctx.fillRect(-6, -24, 12, 10);

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-14, -9, 28, 10, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(-12, -7, 11, 3);

      ctx.fillStyle = '#3d4c31';
      ctx.beginPath();
      ctx.roundRect(-16, 4, 32, 24, 3);
      ctx.fill();

      ctx.fillStyle = '#272c32';
      ctx.fillRect(-21, -37, 42, 5);
    }

    // Extra 4 chassis silhouettes
    if (vId === 'python') {
      // Clear default Kozak fill and paint assault pickup
      ctx.fillStyle = '#16181c';
      for (const [wx, wy] of [
        [-24, -22],
        [15, -22],
        [-24, 14],
        [15, 14],
      ]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 9, 17, 2.5);
        ctx.fill();
      }
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = '#3b1512';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-20, -35, 40, 72, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hoodFill;
      ctx.fillRect(-16, -30, 32, 18);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-15, -10, 30, 9, 2);
      ctx.fill();
      // Flatbed cargo bay
      ctx.fillStyle = '#271a19';
      ctx.fillRect(-16, 4, 32, 29);
      ctx.fillStyle = vDef.accentColor;
      ctx.fillRect(-17, -33, 4, 66);
      ctx.fillRect(13, -33, 4, 66);
      ctx.fillStyle = '#1f2328';
      ctx.fillRect(-22, -39, 44, 5);
    } else if (vId === 'mammoth') {
      // Wide tank treads
      ctx.fillStyle = '#121417';
      ctx.fillRect(-30, -38, 12, 78);
      ctx.fillRect(18, -38, 12, 78);
      ctx.fillStyle = '#2e333a';
      for (let ty = -34; ty <= 34; ty += 9) {
        ctx.fillRect(-29, ty, 10, 3);
        ctx.fillRect(19, ty, 10, 3);
      }
      // Heavy fortress hull
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = '#191d19';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-22, -40, 44, 82, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hoodFill;
      ctx.fillRect(-18, -33, 36, 22);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-14, -9, 28, 7);
      ctx.fillStyle = '#2a2f2a';
      ctx.fillRect(-18, 2, 36, 34);
      // Heavy amber hazard plow
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-27, -45, 54, 7);
      ctx.fillStyle = '#181a1d';
      ctx.fillRect(-20, -45, 8, 7);
      ctx.fillRect(12, -45, 8, 7);
    } else if (vId === 'phantom') {
      ctx.fillStyle = '#0d0f13';
      for (const [wx, wy] of [
        [-22, -23],
        [15, -23],
        [-24, 13],
        [15, 13],
      ]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 9, 17, 2.5);
        ctx.fill();
      }
      // Wedge stealth hull
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -37);
      ctx.lineTo(10, -37);
      ctx.lineTo(21, -8);
      ctx.lineTo(21, 30);
      ctx.lineTo(14, 36);
      ctx.lineTo(-14, 36);
      ctx.lineTo(-21, 30);
      ctx.lineTo(-21, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hoodFill;
      ctx.fillRect(-8, -31, 16, 20);
      ctx.fillStyle = vDef.accentColor;
      ctx.fillRect(-17, 2, 3, 25);
      ctx.fillRect(14, 2, 3, 25);
      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.roundRect(-13, -10, 26, 11, 4);
      ctx.fill();
      ctx.fillStyle = vDef.accentColor;
      ctx.fillRect(-18, 30, 36, 3);
    } else if (vId === 'valkyrie') {
      // Command gunship 6-wheel frame + wing pylons
      ctx.fillStyle = '#111618';
      for (const [wx, wy] of [
        [-27, -26],
        [18, -26],
        [-28, 2],
        [19, 2],
        [-27, 23],
        [18, 23],
      ]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 9, 16, 2.5);
        ctx.fill();
      }
      // Side armored aero pylons
      ctx.fillStyle = '#18332f';
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.lineTo(-32, 12);
      ctx.lineTo(-22, 28);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(22, -6);
      ctx.lineTo(32, 12);
      ctx.lineTo(22, 28);
      ctx.closePath();
      ctx.fill();
      // Main armored hull
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = vDef.accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, -39);
      ctx.lineTo(16, -39);
      ctx.lineTo(23, -16);
      ctx.lineTo(23, 34);
      ctx.lineTo(14, 41);
      ctx.lineTo(-14, 41);
      ctx.lineTo(-23, 34);
      ctx.lineTo(-23, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hoodFill;
      ctx.fillRect(-15, -32, 30, 20);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-15, -10, 30, 11, 3);
      ctx.fill();
      ctx.fillStyle = vDef.accentColor;
      ctx.fillRect(-12, -36, 24, 3);
      ctx.fillRect(-14, 34, 28, 3);
      ctx.fillStyle = '#1b2726';
      ctx.fillRect(-18, 4, 36, 26);
    } else if (
      vId === 'nomad' ||
      vId === 'bastion' ||
      vId === 'mirage' ||
      vId === 'cerberus' ||
      vId === 'spectre' ||
      vId === 'aegis' ||
      vId === 'apocalypse' ||
      vId === 'hyperion'
    ) {
      // Exclusive Story & Achievement chassis silhouettes
      const wide = vId === 'bastion' || vId === 'aegis' || vId === 'apocalypse';
      const wHalf = wide ? 24 : vId === 'mirage' || vId === 'spectre' ? 19 : 21;
      const hTop = wide ? -40 : -37;
      const hLen = wide ? 82 : 74;

      ctx.fillStyle = '#111317';
      if (wide) {
        for (const [wx, wy] of [
          [-wHalf - 5, -28],
          [wHalf - 3, -28],
          [-wHalf - 5, 1],
          [wHalf - 3, 1],
          [-wHalf - 5, 22],
          [wHalf - 3, 22],
        ]) {
          ctx.beginPath();
          ctx.roundRect(wx, wy, 9, 17, 2.5);
          ctx.fill();
        }
      } else {
        for (const [wx, wy] of [
          [-wHalf - 4, -22],
          [wHalf - 4, -22],
          [-wHalf - 4, 14],
          [wHalf - 4, 14],
        ]) {
          ctx.beginPath();
          ctx.roundRect(wx, wy, 8, 16, 2.5);
          ctx.fill();
        }
      }

      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = vDef.accentColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (vId === 'mirage' || vId === 'spectre' || vId === 'hyperion') {
        ctx.moveTo(-12, hTop);
        ctx.lineTo(12, hTop);
        ctx.lineTo(wHalf, -12);
        ctx.lineTo(wHalf, hTop + hLen - 8);
        ctx.lineTo(12, hTop + hLen);
        ctx.lineTo(-12, hTop + hLen);
        ctx.lineTo(-wHalf, hTop + hLen - 8);
        ctx.lineTo(-wHalf, -12);
        ctx.closePath();
      } else {
        ctx.roundRect(-wHalf, hTop, wHalf * 2, hLen, wide ? 6 : 8);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hoodFill;
      ctx.beginPath();
      ctx.roundRect(-wHalf + 5, hTop + 7, (wHalf - 5) * 2, 19, 3);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-wHalf + 6, -9, (wHalf - 6) * 2, 10, 2);
      ctx.fill();

      ctx.fillStyle = vDef.accentColor;
      ctx.fillRect(-wHalf + 4, hTop + 3, (wHalf - 4) * 2, 3);
      ctx.fillRect(-wHalf + 4, hTop + hLen - 8, (wHalf - 4) * 2, 3);
      if (vId === 'apocalypse') {
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-wHalf - 3, hTop - 4, (wHalf + 3) * 2, 5);
      }
      if (vId === 'aegis' || vId === 'hyperion') {
        ctx.fillStyle = vDef.accentColor;
        ctx.beginPath();
        ctx.arc(0, 14, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Parameterized chassis for all 84 extended vehicles using chassisStyle + colors
      const cs = vDef.chassisStyle ?? 'suv';
      const isTank = cs === 'tank';
      const wide = cs === 'fortress' || cs === 'gunship' || cs === 'truck' || isTank;
      const wedge = cs === 'interceptor' || cs === 'stealth';
      const compact = cs === 'buggy';
      const wHalf = wide ? 24 : wedge || compact ? 18 : 21;
      const hTop = wide ? -40 : compact ? -32 : -37;
      const hLen = wide ? 82 : compact ? 64 : 74;

      if (isTank) {
        ctx.fillStyle = '#121417';
        ctx.beginPath();
        ctx.roundRect(-29, -40, 10, 80, 3);
        ctx.roundRect(19, -40, 10, 80, 3);
        ctx.fill();
        ctx.fillStyle = '#2e333a';
        for (let ty = -34; ty <= 30; ty += 14) {
          ctx.fillRect(-28, ty, 8, 3);
          ctx.fillRect(20, ty, 8, 3);
        }
      } else if (wide) {
        ctx.fillStyle = '#111317';
        for (const [wx, wy] of [
          [-wHalf - 5, -28],
          [wHalf - 3, -28],
          [-wHalf - 5, 1],
          [wHalf - 3, 1],
          [-wHalf - 5, 22],
          [wHalf - 3, 22],
        ]) {
          ctx.beginPath();
          ctx.roundRect(wx, wy, 9, 17, 2.5);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = '#111317';
        for (const [wx, wy] of [
          [-wHalf - 4, compact ? -21 : -24],
          [wHalf - 4, compact ? -21 : -24],
          [-wHalf - 4, compact ? 10 : 14],
          [wHalf - 4, compact ? 10 : 14],
        ]) {
          ctx.beginPath();
          ctx.roundRect(wx, wy, 8, 15, 2.5);
          ctx.fill();
        }
      }

      if (cs === 'gunship') {
        ctx.fillStyle = hoodFill;
        ctx.beginPath();
        ctx.moveTo(-wHalf + 2, -10);
        ctx.lineTo(-wHalf - 8, 10);
        ctx.lineTo(-wHalf + 2, 26);
        ctx.closePath();
        ctx.moveTo(wHalf - 2, -10);
        ctx.lineTo(wHalf + 8, 10);
        ctx.lineTo(wHalf - 2, 26);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = vDef.accentColor;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      if (wedge) {
        ctx.moveTo(-11, hTop);
        ctx.lineTo(11, hTop);
        ctx.lineTo(wHalf, -12);
        ctx.lineTo(wHalf, hTop + hLen - 8);
        ctx.lineTo(12, hTop + hLen);
        ctx.lineTo(-12, hTop + hLen);
        ctx.lineTo(-wHalf, hTop + hLen - 8);
        ctx.lineTo(-wHalf, -12);
        ctx.closePath();
      } else {
        ctx.roundRect(-wHalf, hTop, wHalf * 2, hLen, isTank ? 4 : wide ? 6 : 8);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hoodFill;
      ctx.beginPath();
      ctx.roundRect(-wHalf + 5, hTop + 7, (wHalf - 5) * 2, compact ? 15 : 19, 3);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-wHalf + 6, -9, (wHalf - 6) * 2, 9, 2);
      ctx.fill();

      ctx.fillStyle = vDef.accentColor;
      ctx.fillRect(-wHalf + 4, hTop + 3, (wHalf - 4) * 2, 3);
      ctx.fillRect(-wHalf + 4, hTop + hLen - 8, (wHalf - 4) * 2, 3);

      if (cs === 'fortress' || isTank) {
        ctx.fillStyle = vDef.accentColor;
        ctx.fillRect(-wHalf - 2, hTop - 3, (wHalf + 2) * 2, 4);
      }
    }

    // Unique active/passive visual auras
    if (vId === 'apocalypse' || vDef.uniqueSkill?.effect === 'aura') {
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 125, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (this.uniqueActive > 0 && (vId === 'bastion' || vDef.uniqueSkill?.effect === 'shield')) {
      ctx.strokeStyle = vDef.uniqueSkill?.color ?? 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ramming bumper spikes (universal upgrade!)
    const spikeTier = this.upgradeTiers['veh_spikes'] ?? 0;
    if (spikeTier > 0) {
      const bumperY =
        vId === 'mammoth' ? -45 : vId === 'titan' ? -43 : vId === 'hornet' ? -33 : -39;
      const bumperHalf = vId === 'titan' || vId === 'mammoth' ? 22 : vId === 'hornet' ? 12 : 16;
      ctx.fillStyle = '#d1d5db';
      const spikeCount = 3 + spikeTier;
      for (let i = 0; i < spikeCount; i++) {
        const sx = -bumperHalf + (i / (spikeCount - 1)) * (bumperHalf * 2);
        ctx.beginPath();
        ctx.moveTo(sx - 3.5, bumperY);
        ctx.lineTo(sx, bumperY - 9 - spikeTier * 2);
        ctx.lineTo(sx + 3.5, bumperY);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Headlights & brake lights
    const frontY =
      vId === 'mammoth' || vId === 'valkyrie' || vId === 'titan'
        ? -39
        : vId === 'hornet'
        ? -30
        : -34;
    const rearY =
      vId === 'mammoth' || vId === 'valkyrie' || vId === 'titan'
        ? 39
        : vId === 'hornet'
        ? 26
        : 32;
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-14, frontY, 6, 3);
    ctx.fillRect(8, frontY, 6, 3);
    const braking = this.keys.has('KeyS') || this.keys.has('ArrowDown');
    ctx.fillStyle = braking ? '#ff4444' : '#991b1b';
    ctx.fillRect(-14, rearY, 7, 3);
    ctx.fillRect(7, rearY, 7, 3);

    // Overdrive aura ring
    if (this.skillActive.overdrive > 0) {
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Nitro shield aura
    if (this.skillActive.nitro > 0) {
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, -8);
      ctx.quadraticCurveTo(0, -56, 26, -8);
      ctx.stroke();
    }

    // Roof turret ring (undo chassis tilt slightly for turret)
    ctx.rotate(this.turretAngle + Math.PI / 2 - this.pTilt);
    this.drawTurret(ctx, this.activeWeapon);

    ctx.restore();
  }

  private drawTurret(ctx: CanvasRenderingContext2D, weapon: WeaponId): void {
    const recoil = this.recoilOffset;
    const def = WEAPONS[weapon];
    const tStyle = def?.turretStyle;

    // Turret base ring
    ctx.fillStyle = '#262b30';
    ctx.strokeStyle = '#111417';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(0, recoil);

    if (weapon === 'dshk' || tStyle === 'heavy_mg') {
      // Side ammo box
      ctx.fillStyle = weapon === 'dshk' ? '#657343' : def.color;
      ctx.fillRect(-13, -6, 8, 12);
      // Heavy barrel receiver
      ctx.fillStyle = '#374151';
      ctx.fillRect(-5, -14, 10, 22);
      // Long perforated barrel
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(-2.5, -36, 5, 24);
      ctx.fillStyle = weapon === 'dshk' ? '#4b5563' : def.color;
      ctx.fillRect(-3.8, -39, 7.6, 5);
    } else if (weapon === 'shotgun' || tStyle === 'shotgun') {
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(-8, -12, 16, 20);
      // Wide twin flak tubes
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-6.5, -30, 5, 20);
      ctx.fillRect(1.5, -30, 5, 20);
      ctx.fillStyle = def.color;
      ctx.fillRect(-7, -31, 14, 3);
    } else if (weapon === 'vulcan' || tStyle === 'minigun') {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-8, -10, 16, 20);
      // Spinning gatling cluster
      const shimmer = Math.sin(performance.now() * 0.06 * (0.2 + this.vulcanSpin)) * 1.2;
      ctx.fillStyle = '#52525b';
      ctx.fillRect(-5.5, -32, 2.5, 22);
      ctx.fillRect(-1.2 + shimmer * 0.4, -33, 2.5, 23);
      ctx.fillRect(3, -32, 2.5, 22);
      ctx.fillStyle = weapon === 'vulcan' ? '#18181b' : def.color;
      ctx.fillRect(-6.5, -24, 13, 3.5);
      ctx.fillRect(-6.5, -15, 13, 3.5);
    } else if (weapon === 'railgun' || tStyle === 'railgun') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8, -12, 16, 22);
      // Glowing core
      ctx.fillStyle = def.color;
      ctx.fillRect(-2.5, -35, 5, 25);
      // Twin magnetic rails
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-6.5, -38, 3.5, 28);
      ctx.fillRect(3, -38, 3.5, 28);
    } else if (weapon === 'plasma' || tStyle === 'plasma') {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-9, -11, 18, 22);
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(0, -14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(-6, -32, 12, 18);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(-3.5, -33, 7, 5);
    } else if (weapon === 'viper' || tStyle === 'twin_acid') {
      ctx.fillStyle = '#1f2922';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.fillStyle = def.color;
      ctx.fillRect(-8, -32, 4, 24);
      ctx.fillRect(4, -32, 4, 24);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(-9, -20, 18, 5);
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(-8, -33, 4, 3);
      ctx.fillRect(4, -33, 4, 3);
    } else if (weapon === 'flak' || tStyle === 'flak') {
      ctx.fillStyle = '#2b2d30';
      ctx.fillRect(-10, -12, 20, 22);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(-4.5, -33, 9, 23);
      ctx.fillStyle = def.color;
      ctx.fillRect(-6, -35, 12, 5);
      ctx.fillRect(-12, -4, 4, 12);
      ctx.fillRect(8, -4, 4, 12);
    } else if (weapon === 'hydra' || tStyle === 'hydra') {
      // Multi-tube rocket pod
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-12, -18, 24, 28, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      for (const rx of [-7, 0, 7]) {
        ctx.fillRect(rx - 2, -23, 4, 7);
      }
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-10, -10, 20, 14);
    } else if (weapon === 'solar' || tStyle === 'flamer') {
      // Wide nozzle thermal projector
      ctx.fillStyle = '#31231b';
      ctx.fillRect(-9, -10, 18, 20);
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(-10, 2, 5, 0, Math.PI * 2);
      ctx.arc(10, 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#44403c';
      ctx.fillRect(-5, -28, 10, 20);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-8, -32, 16, 5);
    } else if (weapon === 'thunder' || tStyle === 'thunder') {
      // Heavy twin electromagnetic railcannon
      ctx.fillStyle = '#1e1b2e';
      ctx.fillRect(-11, -14, 22, 26);
      ctx.fillStyle = def.color;
      ctx.fillRect(-8, -39, 4, 28);
      ctx.fillRect(4, -39, 4, 28);
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(-10.5, -40, 2.5, 29);
      ctx.fillRect(8, -40, 2.5, 29);
      ctx.fillStyle = '#ddd6fe';
      ctx.fillRect(-4, -28, 8, 14);
    } else if (weapon === 'gauss' || weapon === 'laser' || tStyle === 'laser') {
      ctx.fillStyle = '#111827';
      ctx.fillRect(-9, -12, 18, 22);
      ctx.fillStyle = def.color;
      ctx.fillRect(-3, -38, 6, 28);
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(-7, -36, 3, 24);
      ctx.fillRect(4, -36, 3, 24);
    } else if (weapon === 'cryo' || tStyle === 'cryo') {
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(-9, -11, 18, 21);
      ctx.fillStyle = def.color;
      ctx.fillRect(-5, -33, 10, 22);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-7, -35, 14, 4);
    } else if (weapon === 'sawblade' || tStyle === 'sawblade') {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-10, -11, 20, 20);
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(0, -24, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(0, -24, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (weapon === 'tesla' || tStyle === 'tesla') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-9, -12, 18, 22);
      ctx.fillStyle = def.color;
      ctx.fillRect(-2, -34, 4, 24);
      ctx.beginPath();
      ctx.arc(0, -35, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-8, -24, 16, 3);
      ctx.fillRect(-7, -18, 14, 3);
    } else if (weapon === 'mortar_mg' || tStyle === 'mortar') {
      ctx.fillStyle = '#292524';
      ctx.fillRect(-11, -12, 22, 22);
      ctx.fillStyle = def.color;
      ctx.fillRect(-6, -30, 12, 22);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-8, -32, 16, 4);
    } else if (weapon === 'vortex' || tStyle === 'vortex') {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(-10, -12, 20, 22);
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(0, -24, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(0, -24, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (weapon === 'omega' || tStyle === 'omega') {
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-12, -16, 24, 28, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = def.color;
      ctx.fillRect(-9, -36, 4, 26);
      ctx.fillRect(5, -36, 4, 26);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(-2, -39, 4, 28);
    }

    // Muzzle flash
    if (this.muzzleFlashTimer > 0) {
      const fLen = weapon === 'shotgun' || tStyle === 'shotgun' ? 22 : weapon === 'railgun' || tStyle === 'railgun' ? 30 : 18;
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.moveTo(-6, -36);
      ctx.lineTo(0, -36 - fLen - Math.random() * 6);
      ctx.lineTo(6, -36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -38, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawDrones(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.stats.drones; i++) {
      const a = this.droneOrbitAngle + (Math.PI * 2 * i) / this.stats.drones;
      const dx = this.px + Math.cos(a) * 72;
      const dy = this.py + Math.sin(a) * 58;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.arc(5, 8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy): void {
    ctx.save();
    ctx.translate(e.x, e.y);

    // Shadow
    ctx.save();
    ctx.rotate(e.angle);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.roundRect(-e.width / 2 + 4, -e.height / 2 + 5, e.width, e.height, 6);
    ctx.fill();

    const flash = e.hitFlash > 0.25;

    if (e.type === 'bike') {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-4, -e.height / 2, 8, 12);
      ctx.fillRect(-4, e.height / 2 - 12, 8, 12);
      ctx.fillStyle = flash ? '#fff' : '#b91c1c';
      ctx.beginPath();
      ctx.roundRect(-e.width / 2, -e.height / 2 + 4, e.width, e.height - 8, 7);
      ctx.fill();
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(0, 2, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type === 'buggy') {
      // Wheels
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-e.width / 2 - 3, -e.height / 2 + 6, 6, 13);
      ctx.fillRect(e.width / 2 - 3, -e.height / 2 + 6, 6, 13);
      ctx.fillRect(-e.width / 2 - 3, e.height / 2 - 19, 6, 13);
      ctx.fillRect(e.width / 2 - 3, e.height / 2 - 19, 6, 13);
      // Roll cage body
      ctx.fillStyle = flash ? '#fff' : '#dc2626';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-e.width / 2, -e.height / 2, e.width, e.height, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(-10, -10, 20, 16);
    } else if (e.type === 'truck') {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-e.width / 2 - 3, -e.height / 2 + 8, 6, 16);
      ctx.fillRect(e.width / 2 - 3, -e.height / 2 + 8, 6, 16);
      ctx.fillRect(-e.width / 2 - 3, e.height / 2 - 24, 6, 16);
      ctx.fillRect(e.width / 2 - 3, e.height / 2 - 24, 6, 16);
      ctx.fillStyle = flash ? '#fff' : '#7f1d1d';
      ctx.strokeStyle = '#2b0909';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-e.width / 2, -e.height / 2, e.width, e.height, 5);
      ctx.fill();
      ctx.stroke();
      // Heavy front plow facing down
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-e.width / 2 - 2, e.height / 2 - 6, e.width + 4, 8);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(-16, -e.height / 2 + 8, 32, 34);
    } else if (e.type === 'mortar') {
      ctx.fillStyle = flash ? '#fff' : '#9a3412';
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-e.width / 2, -e.height / 2, e.width, e.height, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#27272a';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(-4, -14, 8, 12);
    } else if (e.type === 'apc') {
      ctx.fillStyle = flash ? '#fff' : '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-e.width / 2, -e.height / 2, e.width, e.height, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.fillRect(-16, -24, 32, 48);
    } else if (e.type === 'boss') {
      // Dreadnought war-rig
      ctx.fillStyle = '#18181b';
      for (const wy of [-58, -22, 18, 52]) {
        ctx.fillRect(-e.width / 2 - 7, wy, 10, 22);
        ctx.fillRect(e.width / 2 - 3, wy, 10, 22);
      }
      ctx.fillStyle = flash ? '#fff' : '#450a0a';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-e.width / 2, -e.height / 2, e.width, e.height, 12);
      ctx.fill();
      ctx.stroke();

      // Armor deck plates
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-42, -56, 84, 112);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-38, 34, 76, 22);
      // Dual turret rings
      ctx.fillStyle = '#52525b';
      ctx.beginPath();
      ctx.arc(-34, 24, 15, 0, Math.PI * 2);
      ctx.arc(34, 24, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-38, 26, 8, 28);
      ctx.fillRect(30, 26, 8, 28);
      // Core reactor vent
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, -14, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type === 'duel_bot') {
      // Rival bot armored chassis (facing downward toward player)
      ctx.rotate(Math.PI);
      const bVeh = VEHICLES[e.botVehicleId ?? 'falcon'];
      const bWpn = e.botWeaponId ?? 'dshk';
      ctx.fillStyle = '#14171a';
      for (const [wx, wy] of [
        [-22, -22],
        [14, -22],
        [-22, 14],
        [14, 14],
      ]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 8, 16, 2.5);
        ctx.fill();
      }
      ctx.fillStyle = flash ? '#ffffff' : bVeh.primaryColor;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -34, 40, 68, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flash ? '#fecaca' : bVeh.secondaryColor;
      ctx.fillRect(-15, -28, 30, 18);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-14, -8, 28, 10, 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-18, -36, 36, 4);

      // Rival roof turret aimed at player
      ctx.rotate(e.turretAngle - Math.PI / 2 - e.angle);
      const prevRecoil = this.recoilOffset;
      const prevMuzzle = this.muzzleFlashTimer;
      this.recoilOffset = e.botRecoil ?? 0;
      this.muzzleFlashTimer = e.botMuzzleTimer ?? 0;
      this.drawTurret(ctx, bWpn);
      this.recoilOffset = prevRecoil;
      this.muzzleFlashTimer = prevMuzzle;
    }

    ctx.restore();

    // Shield arc
    if (e.shield > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(e.width, e.height) * 0.56, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }

    // Mini health bar (non-boss/non-duel_bot, when damaged)
    if (e.type !== 'boss' && e.type !== 'duel_bot' && e.hp < e.maxHp) {
      const bw = Math.max(28, e.width);
      const bx = -bw / 2;
      const by = -e.height / 2 - 11;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillRect(bx, by, bw, 4.5);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 4.5);
    }

    // Rival bot label above chassis
    if (e.type === 'duel_bot' && e.botName) {
      ctx.font = '700 11px "Oswald", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(15, 18, 22, 0.78)';
      ctx.fillRect(-52, -e.height / 2 - 26, 104, 17);
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(e.botName, 0, -e.height / 2 - 13);
    }

    ctx.restore();
  }

  private drawBullets(ctx: CanvasRenderingContext2D): void {
    for (const b of this.bullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      if (b.isMissile) {
        ctx.fillStyle = '#e5e7eb';
        ctx.beginPath();
        ctx.roundRect(-9, -3.5, 18, 7, 3);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(4, -3.5, 5, 7);
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(-10, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (
        b.weaponId === 'plasma' ||
        b.weaponId === 'flak' ||
        b.weaponId === 'solar' ||
        b.weaponId === 'mortar_mg' ||
        b.weaponId === 'vortex' ||
        b.weaponId === 'cryo'
      ) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.weaponId === 'vortex' ? '#09090b' : b.weaponId === 'solar' ? '#fef08a' : '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.weaponId === 'sawblade') {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.length * 0.6, -b.radius * 0.45, b.length, b.radius * 0.9);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(b.length * 0.1, -b.radius * 0.25, b.length * 0.3, b.radius * 0.5);
      }

      ctx.restore();
    }
  }

  private drawLightningArcs(ctx: CanvasRenderingContext2D): void {
    for (const arc of this.lightningArcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const midX = (arc.x1 + arc.x2) / 2 + (Math.random() - 0.5) * 18;
      const midY = (arc.y1 + arc.y2) / 2 + (Math.random() - 0.5) * 18;
      ctx.lineTo(midX, midY);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawEnemyBullets(ctx: CanvasRenderingContext2D): void {
    for (const b of this.enemyBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.kind === 'rocket') {
        const progress = Math.min(1, (b.flightTime ?? 0) / (b.maxFlightTime ?? 1.3));
        const arcHeight = Math.sin(progress * Math.PI) * 55;
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        // Elevated shell
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -arcHeight, 7.5 + Math.sin(progress * Math.PI) * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const t = 1 - Math.max(0, p.life / p.maxLife);
      const size = p.size + (p.sizeEnd - p.size) * t;
      const alpha = p.alpha * (1 - t);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4 * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, size), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${ft.size}px "Oswald", sans-serif`;
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  private drawReticle(ctx: CanvasRenderingContext2D): void {
    const color = WEAPONS[this.activeWeapon].color;
    const x = this.mouseX;
    const y = this.mouseY;
    const r = this.activeWeapon === 'shotgun' ? 18 : 11;

    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r - 6, 0);
    ctx.lineTo(-r + 3, 0);
    ctx.moveTo(r - 3, 0);
    ctx.lineTo(r + 6, 0);
    ctx.moveTo(0, -r - 6);
    ctx.lineTo(0, -r + 3);
    ctx.moveTo(0, r - 3);
    ctx.lineTo(0, r + 6);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    if (this.reloading && this.reloadDuration > 0) {
      const progress = 1 - Math.max(0, this.reloadTimer / this.reloadDuration);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
