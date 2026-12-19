import type {
  AchievementDef,
  AchievementStats,
  DifficultyDef,
  DuelDifficultyDef,
  GameDifficulty,
  GameMode,
  ModeDef,
  PermanentStatDef,
  PermanentStatId,
  SkillDef,
  StoryChapterDef,
  StoryCharacterDef,
  StoryDialogueLine,
  StorySpeakerId,
  UpgradeChoice,
  VehicleDef,
  VehicleId,
  WeaponDef,
  WeaponId,
} from './types';
import {
  EXTRA_ACH_VEHICLE_ORDER,
  EXTRA_ACH_WEAPON_ORDER,
  EXTRA_EXCLUSIVE_VEHICLES,
  EXTRA_EXCLUSIVE_WEAPONS,
  EXTRA_STORY_VEHICLE_ORDER,
  EXTRA_STORY_WEAPON_ORDER,
  STORY_EXTRA_UNLOCKS,
} from './exclusiveCatalog';
import { EXTRA_VEHICLES, EXTRA_VEHICLE_ORDER } from './vehiclesExtra';
import { EXTRA_WEAPONS, EXTRA_WEAPON_ORDER } from './weaponsExtra';

export const MODE_ORDER: GameMode[] = ['endless', 'duel', 'story'];

export const MODES: Record<GameMode, ModeDef> = {
  endless: {
    id: 'endless',
    name: 'Нескінченний',
    tagline: 'Виживання на трасі',
    description: 'Безперервні хвилі рейдерів, боси кожні 4 хвилі, прокачка та гонитва за рекордом.',
    accentColor: '#fbbf24',
    rewardHint: 'Монети + бонус за хвилі',
  },
  duel: {
    id: 'duel',
    name: 'Дуель з ботом',
    tagline: 'Бій 1 на 1',
    description: 'Швидкісна перестрілка з розумним ботом-суперником, який ухиляється, стріляє та таранить.',
    accentColor: '#ef4444',
    rewardHint: '60–325 кр. за перемогу',
  },
  story: {
    id: 'story',
    name: 'Сюжетний',
    tagline: '4 розділи · по 12 рівнів',
    description: '4 великі розділи по 12 рівнів з персонажами та діалогами. Кожні 4 рівні — міні-бос, у фіналі кожного розділу — бос!',
    accentColor: '#38bdf8',
    rewardHint: '12 ексклюзивів + великі призи',
  },
};

export const DIFFICULTY_ORDER: GameDifficulty[] = ['easy', 'normal', 'hard', 'impossible'];

export const DIFFICULTIES: Record<GameDifficulty, DifficultyDef> = {
  easy: {
    id: 'easy',
    name: 'Легкий',
    description: 'Спокійніший темп, вороги слабші',
    enemyHpMult: 0.78,
    enemyDmgMult: 0.72,
    enemyRateMult: 0.8,
    rewardMult: 0.85,
    accentColor: '#34d399',
  },
  normal: {
    id: 'normal',
    name: 'Середній',
    description: 'Стандартний баланс конвою',
    enemyHpMult: 1.0,
    enemyDmgMult: 1.0,
    enemyRateMult: 1.0,
    rewardMult: 1.0,
    accentColor: '#fbbf24',
  },
  hard: {
    id: 'hard',
    name: 'Тяжкий',
    description: 'Агресивні та міцні загони',
    enemyHpMult: 1.38,
    enemyDmgMult: 1.28,
    enemyRateMult: 1.18,
    rewardMult: 1.4,
    accentColor: '#f97316',
  },
  impossible: {
    id: 'impossible',
    name: 'Неможливий',
    description: 'Смертельне пекло для майстрів',
    enemyHpMult: 1.95,
    enemyDmgMult: 1.65,
    enemyRateMult: 1.35,
    rewardMult: 2.0,
    accentColor: '#ef4444',
  },
};

export const DUEL_DIFFICULTY_ORDER: GameDifficulty[] = DIFFICULTY_ORDER;

export const DUEL_DIFFICULTIES: Record<GameDifficulty, DuelDifficultyDef> = {
  easy: {
    id: 'easy',
    name: 'Легкий',
    botName: '«Мисливець-04»',
    botVehicle: 'hornet',
    botWeapon: 'dshk',
    hpMult: 1.0,
    damageMult: 0.7,
    fireRateMult: 0.76,
    rewardCredits: 180,
    dodgeChance: 0.3,
    accentColor: '#34d399',
  },
  normal: {
    id: 'normal',
    name: 'Середній',
    botName: '«Шуліка-7»',
    botVehicle: 'falcon',
    botWeapon: 'viper',
    hpMult: 1.42,
    damageMult: 0.95,
    fireRateMult: 0.96,
    rewardCredits: 330,
    dodgeChance: 0.58,
    accentColor: '#fbbf24',
  },
  hard: {
    id: 'hard',
    name: 'Тяжкий',
    botName: '«Каратель-X»',
    botVehicle: 'valkyrie',
    botWeapon: 'thunder',
    hpMult: 1.95,
    damageMult: 1.18,
    fireRateMult: 1.12,
    rewardCredits: 570,
    dodgeChance: 0.8,
    accentColor: '#f97316',
  },
  impossible: {
    id: 'impossible',
    name: 'Неможливий',
    botName: '«Титан-Омега»',
    botVehicle: 'aegis',
    botWeapon: 'omega',
    hpMult: 2.65,
    damageMult: 1.42,
    fireRateMult: 1.28,
    rewardCredits: 975,
    dodgeChance: 0.95,
    accentColor: '#ef4444',
  },
};

export const PRICE_MULT = 1.5;
export const CREDIT_REWARD_MULT = 0.75;
export const CORE_DROP_CHANCE = 0.05; // 5% drop chance from regular enemies
export const PART_DROP_CHANCE = 0.1; // 10% drop chance from regular enemies
export const MAX_GEAR_UPGRADE_TIER = 9; // Level 1..10

export const PERMANENT_STAT_ORDER: PermanentStatId[] = [
  'hp',
  'damage',
  'fireRate',
  'speed',
  'ram',
  'reload',
];

export const PERMANENT_STATS: Record<PermanentStatId, PermanentStatDef> = {
  hp: {
    id: 'hp',
    name: 'Посилена броня',
    description: 'Збільшує максимальне здоров’я кожної машини.',
    perLevelLabel: '+12 HP',
    maxLevel: 10,
    costs: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6],
    color: '#10b981',
  },
  damage: {
    id: 'damage',
    name: 'Бронебійні набої',
    description: 'Підвищує шкоду всіх кулеметів та дронів.',
    perLevelLabel: '+6% шкоди',
    maxLevel: 10,
    costs: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6],
    color: '#f59e0b',
  },
  fireRate: {
    id: 'fireRate',
    name: 'Скорострільність',
    description: 'Прискорює темп стрільби кожної турелі.',
    perLevelLabel: '+5% темпу',
    maxLevel: 10,
    costs: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6],
    color: '#38bdf8',
  },
  speed: {
    id: 'speed',
    name: 'Форсований двигун',
    description: 'Підвищує маневреність і швидкість руху по трасі.',
    perLevelLabel: '+14 швидк.',
    maxLevel: 10,
    costs: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6],
    color: '#818cf8',
  },
  ram: {
    id: 'ram',
    name: 'Таранний бампер',
    description: 'Посилює шкоду при зіткненні та Нітро-тарані.',
    perLevelLabel: '+15% тарану',
    maxLevel: 10,
    costs: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6],
    color: '#f97316',
  },
  reload: {
    id: 'reload',
    name: 'Авто-заряджання',
    description: 'Скорочує час перезарядки усіх магазинів.',
    perLevelLabel: '-5% часу',
    maxLevel: 10,
    costs: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6],
    color: '#c084fc',
  },
};

export function getVehicleUpgradeCost(tier: number): number {
  return Math.round(35 * Math.pow(1.45, Math.max(0, tier)));
}

export function getWeaponUpgradeCost(tier: number): number {
  return Math.round(30 * Math.pow(1.45, Math.max(0, tier)));
}

export function getVehicleLevelMults(tier: number) {
  const t = Math.max(0, Math.min(MAX_GEAR_UPGRADE_TIER, tier));
  return {
    hpMult: 1 + t * 0.08,
    dmgMult: 1 + t * 0.05,
    speedMult: 1 + t * 0.03,
    ramMult: 1 + t * 0.08,
  };
}

export function getWeaponLevelMults(tier: number) {
  const t = Math.max(0, Math.min(MAX_GEAR_UPGRADE_TIER, tier));
  return {
    dmgMult: 1 + t * 0.09,
    rateMult: 1 + t * 0.04,
    magBonus: t,
    reloadMult: Math.max(0.55, 1 - t * 0.03),
  };
}

for (const key of Object.keys(DUEL_DIFFICULTIES) as GameDifficulty[]) {
  DUEL_DIFFICULTIES[key].rewardCredits = Math.max(
    1,
    Math.round(DUEL_DIFFICULTIES[key].rewardCredits * CREDIT_REWARD_MULT)
  );
}

export const STORY_LEVELS_PER_CHAPTER = 12;
export const STORY_TOTAL_CHAPTERS = 4;

export interface StoryActMeta {
  chapterNumber: number;
  title: string;
  subtitle: string;
  accentColor: string;
  sandColor: string;
  duneColor: string;
  shoulderColor: string;
}

export const STORY_ACTS: StoryActMeta[] = [
  {
    chapterNumber: 1,
    title: 'Піщаний рубіж',
    subtitle: 'Ексклюзивні нагороди',
    accentColor: '#38bdf8',
    sandColor: '#c49d6e',
    duneColor: 'rgba(155, 114, 67, 0.16)',
    shoulderColor: '#9f8260',
  },
  {
    chapterNumber: 2,
    title: 'Скелястий каньйон',
    subtitle: 'Посилені конвої',
    accentColor: '#fb923c',
    sandColor: '#b5845d',
    duneColor: 'rgba(130, 82, 46, 0.2)',
    shoulderColor: '#8d6c52',
  },
  {
    chapterNumber: 3,
    title: 'Червона пустка',
    subtitle: 'Артилерійські кордони',
    accentColor: '#f43f5e',
    sandColor: '#965748',
    duneColor: 'rgba(96, 38, 30, 0.24)',
    shoulderColor: '#73443a',
  },
  {
    chapterNumber: 4,
    title: 'Залізна цитадель',
    subtitle: 'Фінальна битва',
    accentColor: '#a855f7',
    sandColor: '#665b55',
    duneColor: 'rgba(42, 36, 34, 0.28)',
    shoulderColor: '#4c4440',
  },
];

export const STORY_CHARACTERS: Record<StorySpeakerId, StoryCharacterDef> = {
  voron: {
    id: 'voron',
    name: 'Командир Ворон',
    role: 'Штаб Конвою',
    faction: 'ally',
    accentColor: '#fbbf24',
    bgColor: '#2c2414',
  },
  iskra: {
    id: 'iskra',
    name: 'Інженер Іскра',
    role: 'Технічний відділ',
    faction: 'ally',
    accentColor: '#38bdf8',
    bgColor: '#132636',
  },
  hrom: {
    id: 'hrom',
    name: 'Капітан Гром',
    role: 'Штурмова група',
    faction: 'ally',
    accentColor: '#34d399',
    bgColor: '#122922',
  },
  mrak: {
    id: 'mrak',
    name: 'Полковник Мрак',
    role: 'Отаман рейдерів',
    faction: 'enemy',
    accentColor: '#ef4444',
    bgColor: '#2f1517',
  },
  chancellor: {
    id: 'chancellor',
    name: 'Залізний Канцлер',
    role: 'Правитель Цитаделі',
    faction: 'enemy',
    accentColor: '#c084fc',
    bgColor: '#261838',
  },
};

const CHAPTER_1_BASE: Omit<StoryChapterDef, 'chapterNumber' | 'levelInChapter' | 'chapterTitle' | 'dialogue' | 'bossIntroLine' | 'isMiniBoss' | 'isChapterBoss'>[] = [
  {
    id: 1,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Засідка на 40-й',
    location: 'Піщаний коридор',
    dispatch: 'Рація: «Конвой накрили рейдери! Знищ 10 машин і захопи прототип "Гаус-М1".»',
    objectiveType: 'kills',
    targetKills: 10,
    enemyPool: ['bike', 'buggy'],
    spawnRateMult: 1.18,
    waveScale: 0.92,
    rewardCredits: 90,
    unlockKind: 'weapon',
    unlockWeaponId: 'gauss',
    sandColor: '#c49d6e',
    duneColor: 'rgba(155, 114, 67, 0.16)',
    shoulderColor: '#9f8260',
    accentColor: '#38bdf8',
  },
  {
    id: 2,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Слід кочівників',
    location: 'Висохле русло',
    dispatch: 'Рація: «Розвідники тікають у бархани. Ліквідуй 12 ворогів, щоб забрати "Кочівника".»',
    objectiveType: 'kills',
    targetKills: 12,
    enemyPool: ['bike', 'buggy', 'truck'],
    spawnRateMult: 1.12,
    waveScale: 1.0,
    rewardCredits: 110,
    unlockKind: 'vehicle',
    unlockVehicleId: 'nomad',
    sandColor: '#c7a270',
    duneColor: 'rgba(155, 114, 67, 0.18)',
    shoulderColor: '#a38560',
    accentColor: '#fbbf24',
  },
  {
    id: 3,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Соляна буря',
    location: 'Білі рівнини',
    dispatch: 'Рація: «Ворожі криговозні фури перекрили шосе. Знищ 14 цілей заради "Кріо-Спіралі".»',
    objectiveType: 'kills',
    targetKills: 14,
    enemyPool: ['buggy', 'truck', 'mortar'],
    spawnRateMult: 1.04,
    waveScale: 1.12,
    rewardCredits: 140,
    unlockKind: 'weapon',
    unlockWeaponId: 'cryo',
    sandColor: '#b7b9bc',
    duneColor: 'rgba(110, 125, 140, 0.16)',
    shoulderColor: '#91969c',
    accentColor: '#67e8f9',
  },
  {
    id: 4,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Ворота каньйону',
    location: 'Північна брама',
    dispatch: 'Рація: «Блокпост охороняє бронепоїзд "Громило"! Знищ міні-боса і заволодій "Бастіоном".»',
    objectiveType: 'boss',
    targetKills: 1,
    bossName: 'Громило Каньйону',
    bossHpScale: 0.9,
    enemyPool: ['bike', 'buggy'],
    spawnRateMult: 1.65,
    waveScale: 1.18,
    rewardCredits: 220,
    unlockKind: 'vehicle',
    unlockVehicleId: 'bastion',
    sandColor: '#b5845d',
    duneColor: 'rgba(130, 82, 46, 0.2)',
    shoulderColor: '#8d6c52',
    accentColor: '#fb923c',
  },
  {
    id: 5,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Ущелина лез',
    location: 'Звалище металу',
    dispatch: 'Рація: «Байкери різаків вийшли на перехоплення. Очисти 16 машин — отримаєш "Циркуляр".»',
    objectiveType: 'kills',
    targetKills: 16,
    enemyPool: ['bike', 'buggy', 'truck'],
    spawnRateMult: 0.96,
    waveScale: 1.26,
    rewardCredits: 170,
    unlockKind: 'weapon',
    unlockWeaponId: 'sawblade',
    sandColor: '#ab7f5c',
    duneColor: 'rgba(116, 72, 42, 0.2)',
    shoulderColor: '#846249',
    accentColor: '#e5e7eb',
  },
  {
    id: 6,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Фантомне шосе',
    location: 'Мертва естакада',
    dispatch: 'Рація: «Прискорюй прорив! Знищ 18 броньованих одиниць і розблокуй "Міраж".»',
    objectiveType: 'kills',
    targetKills: 18,
    enemyPool: ['buggy', 'truck', 'mortar', 'apc'],
    spawnRateMult: 0.92,
    waveScale: 1.36,
    rewardCredits: 210,
    unlockKind: 'vehicle',
    unlockVehicleId: 'mirage',
    sandColor: '#9e7663',
    duneColor: 'rgba(98, 60, 50, 0.22)',
    shoulderColor: '#7a5c4f',
    accentColor: '#c084fc',
  },
  {
    id: 7,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Висока напруга',
    location: 'Електростанція',
    dispatch: 'Рація: «Охоронці периметра стріляють без зупинки. Знищ 20 машин заради "Тесла-Котушки".»',
    objectiveType: 'kills',
    targetKills: 20,
    enemyPool: ['bike', 'buggy', 'mortar', 'apc'],
    spawnRateMult: 0.88,
    waveScale: 1.44,
    rewardCredits: 250,
    unlockKind: 'weapon',
    unlockWeaponId: 'tesla',
    sandColor: '#a66854',
    duneColor: 'rgba(110, 52, 38, 0.22)',
    shoulderColor: '#7d564a',
    accentColor: '#818cf8',
  },
  {
    id: 8,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Пекельна застава',
    location: 'Червоний міст',
    dispatch: 'Рація: «Шлях перекрив "Руйнівник-II"! Здолай міні-боса та відкрий "Цербера".»',
    objectiveType: 'boss',
    targetKills: 1,
    bossName: 'Руйнівник-II',
    bossHpScale: 1.32,
    enemyPool: ['buggy', 'mortar'],
    spawnRateMult: 1.55,
    waveScale: 1.5,
    rewardCredits: 320,
    unlockKind: 'vehicle',
    unlockVehicleId: 'cerberus',
    sandColor: '#965748',
    duneColor: 'rgba(96, 38, 30, 0.24)',
    shoulderColor: '#73443a',
    accentColor: '#f43f5e',
  },
  {
    id: 9,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Стіна вогню',
    location: 'Воронка артилерії',
    dispatch: 'Рація: «Мінометні батареї накривають трасу. Знищ 22 цілі та забери "Град-Міні".»',
    objectiveType: 'kills',
    targetKills: 22,
    enemyPool: ['buggy', 'truck', 'mortar', 'apc'],
    spawnRateMult: 0.82,
    waveScale: 1.58,
    rewardCredits: 300,
    unlockKind: 'weapon',
    unlockWeaponId: 'mortar_mg',
    sandColor: '#8d5347',
    duneColor: 'rgba(88, 34, 28, 0.24)',
    shoulderColor: '#6b4239',
    accentColor: '#fb923c',
  },
  {
    id: 10,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Тіньовий конвой',
    location: 'Підступи до бази',
    dispatch: 'Рація: «Елітна гвардія Тирана йде на таран. Ліквідуй 24 одиниці та відкрий "Спектр".»',
    objectiveType: 'kills',
    targetKills: 24,
    enemyPool: ['bike', 'truck', 'mortar', 'apc'],
    spawnRateMult: 0.78,
    waveScale: 1.66,
    rewardCredits: 360,
    unlockKind: 'vehicle',
    unlockVehicleId: 'spectre',
    sandColor: '#7e7167',
    duneColor: 'rgba(72, 62, 56, 0.24)',
    shoulderColor: '#605750',
    accentColor: '#94a3b8',
  },
  {
    id: 11,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Сонячний щит',
    location: 'Двори цитаделі',
    dispatch: 'Рація: «Останній кордон перед цитаделлю! Знищ 26 машин і заволодій "Променем-S".»',
    objectiveType: 'kills',
    targetKills: 26,
    enemyPool: ['buggy', 'truck', 'mortar', 'apc'],
    spawnRateMult: 0.74,
    waveScale: 1.76,
    rewardCredits: 420,
    unlockKind: 'weapon',
    unlockWeaponId: 'laser',
    sandColor: '#6e635c',
    duneColor: 'rgba(54, 48, 44, 0.26)',
    shoulderColor: '#544b46',
    accentColor: '#facc15',
  },
  {
    id: 12,
    act: 'Розділ 1 · Піщаний рубіж',
    title: 'Залізне Серце',
    location: 'Фінальна цитадель',
    dispatch: 'Рація: «ФІНАЛ 1-го РОЗДІЛУ! "Сталевий Тиран" попереду. Здолай його та здобудь "Егіду"!»',
    objectiveType: 'boss',
    targetKills: 1,
    bossName: 'Сталевий Тиран',
    bossHpScale: 2.05,
    enemyPool: ['bike', 'buggy', 'mortar', 'apc'],
    spawnRateMult: 1.45,
    waveScale: 1.85,
    rewardCredits: 700,
    unlockKind: 'vehicle',
    unlockVehicleId: 'aegis',
    sandColor: '#59504a',
    duneColor: 'rgba(38, 34, 32, 0.3)',
    shoulderColor: '#453e3a',
    accentColor: '#ef4444',
  },
];

const CHAPTER_1_DIALOGUES: Record<number, { dialogue: StoryDialogueLine[]; bossIntroLine?: StoryDialogueLine }> = {
  1: {
    dialogue: [
      { speakerId: 'voron', text: 'Конвой потрапив у засідку на 40-му кілометрі! Тримай кермо рівно й розчисти дорогу.' },
      { speakerId: 'iskra', text: 'Захопиш їхні ящики — змонтую на турель прототип «Гаус-М1». Він пробиває броню наскрізь!' },
      { speakerId: 'mrak', text: 'Хе-хе, новенький на трасі? Мої байкери швидко розберуть твоє відро на запчастини!' },
    ],
  },
  2: {
    dialogue: [
      { speakerId: 'hrom', text: 'Сліди ведуть у висохле русло. Там вони ховають швидкісні перехоплювачі.' },
      { speakerId: 'voron', text: 'Знищ 12 рейдерів — і «Кочівник» перейде у наш гараж!' },
    ],
  },
  3: {
    dialogue: [
      { speakerId: 'iskra', text: 'Температура на рівнині стрибнула вниз — це охолоджувачі «Кріо-Спіралі» на їхніх фурах.' },
      { speakerId: 'hrom', text: 'Увага, працюють міномети! Маневруй і не зупиняйся.' },
    ],
  },
  4: {
    dialogue: [
      { speakerId: 'voron', text: 'Попереду північна брама каньйону. Радари фіксують важку бронемашину!' },
      { speakerId: 'mrak', text: 'Мій «Громило Каньйону» зітре тебе в пісок! Ніхто не пройде крізь блокпост!' },
      { speakerId: 'iskra', text: 'Це міні-бос! Бий у вразливі секції — за перемогу заберемо броньовик «Бастіон».' },
    ],
    bossIntroLine: { speakerId: 'mrak', text: 'Громило, уперед! Розчави цей конвой!' },
  },
  5: {
    dialogue: [
      { speakerId: 'hrom', text: 'Ущелина завалена металобрухтом. На нас мчать байкери з дисковими пилами!' },
      { speakerId: 'iskra', text: 'Після бою отримаєш «Циркуляр» — його диски рикошетять між цілями.' },
    ],
  },
  6: {
    dialogue: [
      { speakerId: 'voron', text: 'Ця естакада — прямий коридор до електростанції. Тримай темп!' },
      { speakerId: 'mrak', text: 'Пустеля належить мені, Ворон. Ви навіть до Червоного мосту не доживете.' },
    ],
  },
  7: {
    dialogue: [
      { speakerId: 'iskra', text: 'Напруга на максимумі! Охоронці периметра стріляють із бронетранспортерів.' },
      { speakerId: 'hrom', text: 'Винеси 20 машин, і ми підключимо «Тесла-Котушку» з ланцюговими блискавками!' },
    ],
  },
  8: {
    dialogue: [
      { speakerId: 'voron', text: 'Червоний міст перекритий! Мрак вивів свого другого міні-боса.' },
      { speakerId: 'mrak', text: 'Знайомся — «Руйнівник-II»! Подивимося, як довго витримає твоя броня.' },
      { speakerId: 'iskra', text: 'Знищиш його — отримаєш штурмовий «Цербер», що лагодиться з кожного трофея!' },
    ],
    bossIntroLine: { speakerId: 'mrak', text: 'Руйнівник-II, повний залп по мосту!' },
  },
  9: {
    dialogue: [
      { speakerId: 'hrom', text: 'Усе небо в ракетах! Мінометні батареї накривають кожну смугу шосе.' },
      { speakerId: 'voron', text: 'Тримайся! Після прориву забираємо «Град-Міні» — хай відчують власну артилерію.' },
    ],
  },
  10: {
    dialogue: [
      { speakerId: 'iskra', text: 'Елітна гвардія вийшла на перехоплення. Вони швидші й зліші за звичайних рейдерів.' },
      { speakerId: 'hrom', text: 'Покажи їм клас! У нагороду отримаємо стелс-машину «Спектр».' },
    ],
  },
  11: {
    dialogue: [
      { speakerId: 'voron', text: 'Останній кордон перед Залізним Серцем! Не шкодуй набоїв і навичок.' },
      { speakerId: 'iskra', text: 'Захопимо «Промінь-S» — лазер, що пропалює щити прямо крізь броню.' },
    ],
  },
  12: {
    dialogue: [
      { speakerId: 'voron', text: 'Це фінал 1-го розділу! Попереду — сам «Сталевий Тиран»!' },
      { speakerId: 'mrak', text: 'Ну що ж, командире. Досить бігати — час подивитися, чия сталь міцніша!' },
      { speakerId: 'iskra', text: 'Здолаєш його — відкриємо «Егіду» та шлях у Скелястий каньйон!' },
    ],
    bossIntroLine: { speakerId: 'mrak', text: 'Сталевий Тиран вступає в бій! Знищити всіх!' },
  },
};

const EXTRA_LEVEL_TITLES: Record<number, {
  titles: string[];
  locations: string[];
  miniBoss1: string;
  miniBoss2: string;
  finalBoss: string;
  bossSpeaker: StorySpeakerId;
}> = {
  2: {
    titles: [
      'Кам’яні ворота',
      'Каньйон вітрів',
      'Пастка рейдерів',
      'Обвал на трасі',
      'Перевал смерті',
      'Кремнієвий рубіж',
      'Іржаві балки',
      'Застава Колосса',
      'Колона постачання',
      'Нічний прорив',
      'Червоні скелі',
      'Трон Каньйону',
    ],
    locations: [
      'Вхід у каньйон',
      'Скельний коридор',
      'Сухе плато',
      'Старий міст',
      'Гірський серпантин',
      'Ущелина пилу',
      'Тупикова гілка',
      'Форпост каньйону',
      'Хребет шакалів',
      'Висока естакада',
      'Оглядовий майданчик',
      'Серце каньйону',
    ],
    miniBoss1: 'Кам’яний Дробильник',
    miniBoss2: 'Скельний Бульдозер',
    finalBoss: 'Кам’яний Колосс',
    bossSpeaker: 'mrak',
  },
  3: {
    titles: [
      'Пожежа горизонту',
      'Нафтові вежі',
      'Залп із тіні',
      'Палаючий асфальт',
      'Трубопровід-9',
      'Попіл конвою',
      'Кільце вогню',
      'Грім пустки',
      'Рейд артилерії',
      'Чорне небо',
      'Смерч сталі',
      'Жнива пустки',
    ],
    locations: [
      'Багряні дюни',
      'Нафтосховище',
      'Північний сектор',
      'Гаряча траса',
      'Розподільчий вузол',
      'Випалений степ',
      'Заводський двір',
      'Червона застава',
      'Батарея БМ-4',
      'Звалище реакторів',
      'Гарматна алея',
      'Бастіон Женця',
    ],
    miniBoss1: 'Вогняний Молот',
    miniBoss2: 'Попільний Гігант',
    finalBoss: 'Багряний Жнець',
    bossSpeaker: 'mrak',
  },
  4: {
    titles: [
      'Зовнішній вал',
      'Кордон гвардії',
      'Залізна стіна',
      'Сталевий град',
      'Рейкова дорога',
      'Елітний загін',
      'Бункерний коридор',
      'Брама Цитаделі',
      'Реакторна траса',
      'Гвардія Імператора',
      'Останній рубіж',
      'Корона Сталі',
    ],
    locations: [
      'Стіни цитаделі',
      'КПП-Альфа',
      'Танковий полігон',
      'Плац артилерії',
      'Бронемагістраль',
      'Внутрішнє кільце',
      'Склад боєприпасів',
      'Центральна арка',
      'Енергоядро',
      'Авангард бази',
      'Площа Тирана',
      'Цитадель Імператора',
    ],
    miniBoss1: 'Гвардійський Мамонт',
    miniBoss2: 'Залізний Інквізитор',
    finalBoss: 'Імператор Сталі',
    bossSpeaker: 'chancellor',
  },
};

function buildExtraDialogue(
  chNum: number,
  lvl: number,
  title: string,
  targetKills: number,
  isMiniBoss: boolean,
  isFinalBoss: boolean,
  bossName: string | undefined,
  enemySpeaker: StorySpeakerId
): { dialogue: StoryDialogueLine[]; bossIntroLine?: StoryDialogueLine } {
  const allyA: StorySpeakerId = lvl % 3 === 1 ? 'voron' : lvl % 3 === 2 ? 'hrom' : 'iskra';
  const allyB: StorySpeakerId = allyA === 'voron' ? 'iskra' : allyA === 'iskra' ? 'hrom' : 'voron';

  if (isFinalBoss && bossName) {
    return {
      dialogue: [
        { speakerId: 'voron', text: `Фінал ${chNum}-го розділу! Попереду головна фортеця «${title}». Усім приготуватись!` },
        {
          speakerId: enemySpeaker,
          text:
            chNum === 4
              ? `Ти дійшов до самої Цитаделі... Вражаюче. Але «${bossName}» поховає ваш конвой назавжди!`
              : `Гадаєш, прорвався? «${bossName}» розтрощить вашу техніку на порох!`,
        },
        { speakerId: 'iskra', text: 'Використовуй перезарядку вчасно й бережи ультимейт. Ми віримо в тебе!' },
      ],
      bossIntroLine: {
        speakerId: enemySpeaker,
        text: `${bossName} виходить на лінію вогню! Знищити порушників!`,
      },
    };
  }

  if (isMiniBoss && bossName) {
    return {
      dialogue: [
        { speakerId: allyA, text: `Тривога на ${lvl}-му рівні! Противник висунув міні-боса «${bossName}».` },
        { speakerId: enemySpeaker, text: `Попереду ваш кінець! «${bossName}» не пропустить жодної машини!` },
        { speakerId: allyB, text: 'Тримай дистанцію від ракетних залпів — і розбивай його броню!' },
      ],
      bossIntroLine: {
        speakerId: enemySpeaker,
        text: `${bossName}, блокувати трасу! Вогонь на ураження!`,
      },
    };
  }

  const linesByBeat: StoryDialogueLine[][] = [
    [
      { speakerId: allyA, text: `Сектор «${title}». Радар показує колону з ${targetKills} ворожих машин.` },
      { speakerId: allyB, text: 'Працюємо злагоджено: маневруй між чергами й збирай монети на покращення.' },
    ],
    [
      { speakerId: enemySpeaker, text: 'Вони все ще сунуть вперед? Посильте патруль і не дайте їм дістатися застави!' },
      { speakerId: allyA, text: `Прориваємось! Потрібно зняти ${targetKills} цілей, щоб рушити далі.` },
    ],
    [
      { speakerId: allyB, text: `Помічено важку техніку на відрізку «${title}». Не забувай вчасно перезаряджатися (G)!` },
      { speakerId: allyA, text: `Знищ ${targetKills} ворогів — кожен крок наближає нас до фінального боса розділу.` },
    ],
  ];

  return { dialogue: linesByBeat[lvl % linesByBeat.length] };
}

function buildAllStoryChapters(): StoryChapterDef[] {
  const result: StoryChapterDef[] = CHAPTER_1_BASE.map((c, idx) => {
    const lvl = idx + 1;
    const isMiniBoss = lvl === 4 || lvl === 8;
    const isChapterBoss = lvl === 12;
    const dlg = CHAPTER_1_DIALOGUES[lvl] ?? {
      dialogue: [{ speakerId: 'voron', text: c.dispatch }],
    };
    return {
      ...c,
      chapterNumber: 1,
      levelInChapter: lvl,
      chapterTitle: STORY_ACTS[0].title,
      isMiniBoss,
      isChapterBoss,
      dialogue: dlg.dialogue,
      bossIntroLine: dlg.bossIntroLine,
    };
  });

  for (let chNum = 2; chNum <= STORY_TOTAL_CHAPTERS; chNum++) {
    const act = STORY_ACTS[chNum - 1];
    const meta = EXTRA_LEVEL_TITLES[chNum];
    for (let lvl = 1; lvl <= STORY_LEVELS_PER_CHAPTER; lvl++) {
      const globalId = (chNum - 1) * STORY_LEVELS_PER_CHAPTER + lvl;
      const isMiniBoss = lvl === 4 || lvl === 8;
      const isFinalBoss = lvl === 12;
      const isBoss = isMiniBoss || isFinalBoss;
      const bossName = isFinalBoss
        ? meta.finalBoss
        : lvl === 4
        ? meta.miniBoss1
        : lvl === 8
        ? meta.miniBoss2
        : undefined;
      const waveScale = Number((1.65 + (chNum - 2) * 0.55 + lvl * 0.09).toFixed(2));
      const targetKills = isBoss ? 1 : 16 + chNum * 4 + lvl;
      const baseReward = Math.round(
        240 + (chNum - 2) * 190 + lvl * 42 + (isFinalBoss ? 520 : isMiniBoss ? 260 : 0)
      );
      const dlg = buildExtraDialogue(
        chNum,
        lvl,
        meta.titles[lvl - 1],
        targetKills,
        isMiniBoss,
        isFinalBoss,
        bossName,
        meta.bossSpeaker
      );

      const extraUnlock = STORY_EXTRA_UNLOCKS[globalId];
      const unlockVehName =
        extraUnlock?.kind === 'vehicle'
          ? EXTRA_EXCLUSIVE_VEHICLES[extraUnlock.id]?.name
          : undefined;
      const unlockWpnName =
        extraUnlock?.kind === 'weapon'
          ? EXTRA_EXCLUSIVE_WEAPONS[extraUnlock.id]?.shortName
          : undefined;
      const unlockHintText = unlockVehName
        ? ` Нагорода: машина ${unlockVehName}.`
        : unlockWpnName
        ? ` Нагорода: кулемет «${unlockWpnName}».`
        : '';

      result.push({
        id: globalId,
        chapterNumber: chNum,
        levelInChapter: lvl,
        chapterTitle: act.title,
        act: `Розділ ${chNum} · ${act.title}`,
        title: meta.titles[lvl - 1],
        location: meta.locations[lvl - 1],
        dispatch: isFinalBoss
          ? `Фінал розділу ${chNum}: здолай боса «${bossName}»!${unlockHintText}`
          : isMiniBoss
          ? `Міні-бос рівня ${lvl}: знищ «${bossName}»!${unlockHintText}`
          : `Розділ ${chNum}, рівень ${lvl}: знищ ${targetKills} ворожих машин.${unlockHintText}`,
        dialogue: dlg.dialogue,
        bossIntroLine: dlg.bossIntroLine,
        objectiveType: isBoss ? 'boss' : 'kills',
        isMiniBoss,
        isChapterBoss: isFinalBoss,
        targetKills,
        bossName,
        bossHpScale: isFinalBoss
          ? 1.9 + (chNum - 2) * 0.45
          : lvl === 8
          ? 1.3 + (chNum - 2) * 0.35
          : lvl === 4
          ? 1.0 + (chNum - 2) * 0.28
          : undefined,
        enemyPool:
          lvl <= 3
            ? ['bike', 'buggy', 'truck']
            : lvl <= 7
            ? ['buggy', 'truck', 'mortar', 'apc']
            : ['bike', 'buggy', 'truck', 'mortar', 'apc'],
        spawnRateMult: Math.max(0.62, Number((0.96 - (chNum - 2) * 0.08 - lvl * 0.015).toFixed(2))),
        waveScale,
        rewardCredits: baseReward,
        unlockKind: extraUnlock ? extraUnlock.kind : 'credits',
        unlockVehicleId: extraUnlock?.kind === 'vehicle' ? extraUnlock.id : undefined,
        unlockWeaponId: extraUnlock?.kind === 'weapon' ? extraUnlock.id : undefined,
        sandColor: act.sandColor,
        duneColor: act.duneColor,
        shoulderColor: act.shoulderColor,
        accentColor: isFinalBoss ? '#ef4444' : isMiniBoss ? '#f97316' : act.accentColor,
      });
    }
  }

  return result;
}

export const STORY_CHAPTERS: StoryChapterDef[] = buildAllStoryChapters();

export const ACHIEVEMENTS: AchievementDef[] = [
  // Easy tier
  {
    id: 'ach_first_blood',
    title: 'Перша кров',
    description: 'Знищи 15 ворожих машин загалом',
    tier: 'easy',
    tierLabel: 'Легке',
    goal: 15,
    rewardCredits: 50,
    accentColor: '#34d399',
  },
  {
    id: 'ach_skills_10',
    title: 'Тактик пустки',
    description: 'Активуй бойові навички 10 разів',
    tier: 'easy',
    tierLabel: 'Легке',
    goal: 10,
    rewardCredits: 60,
    accentColor: '#34d399',
  },
  {
    id: 'ach_first_duel',
    title: 'Дуелянт',
    description: 'Виграй першу дуель з ботом',
    tier: 'easy',
    tierLabel: 'Легке',
    goal: 1,
    rewardCredits: 80,
    accentColor: '#34d399',
  },
  {
    id: 'ach_wave_3',
    title: 'Польове хрещення',
    description: 'Дійди до 3-ї хвилі у Нескінченному режимі',
    tier: 'easy',
    tierLabel: 'Легке',
    goal: 3,
    rewardCredits: 70,
    accentColor: '#34d399',
  },
  // Medium tier (generous credit rewards!)
  {
    id: 'ach_kills_120',
    title: 'Мисливець за металом',
    description: 'Знищи 120 ворожих машин загалом',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 120,
    rewardCredits: 220,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_wave_6',
    title: 'Незламний конвой',
    description: 'Протримайся до 6-ї хвилі у Нескінченному режимі',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 6,
    rewardCredits: 250,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_duel_5',
    title: 'Майстер арени',
    description: 'Переможи бота у 5 дуелях',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 5,
    rewardCredits: 280,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_boss_3',
    title: 'Вбивця титанів',
    description: 'Знищи 3 босів у будь-яких режимах',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 3,
    rewardCredits: 320,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_story_6',
    title: 'Половина шляху',
    description: 'Пройди 6 рівнів сюжетної кампанії',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 6,
    rewardCredits: 350,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_score_8000',
    title: 'Золотий рейтинг',
    description: 'Набери 8000 очок за один заїзд',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 8000,
    rewardCredits: 240,
    accentColor: '#fbbf24',
  },
  // Hard tier (EXCLUSIVE non-buyable vehicles & weapons!)
  {
    id: 'ach_kills_350',
    title: 'Буря апокаліпсису',
    description: 'Знищи 350 ворогів · Відкриває машину «Апокаліпсис»',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 350,
    rewardCredits: 300,
    unlockVehicleId: 'apocalypse',
    accentColor: '#ef4444',
  },
  {
    id: 'ach_hard_duels_3',
    title: 'Володар дуелей',
    description: 'Виграй 3 дуелі на «Тяжкому» або «Неможливому» · Відкриває кулемет «Вихор»',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 3,
    rewardCredits: 350,
    unlockWeaponId: 'vortex',
    accentColor: '#a855f7',
  },
  {
    id: 'ach_impossible_win',
    title: 'Неможлива місія',
    description: 'Виграй бій у Дуелі або Сюжеті на складності «Неможливий» · Відкриває машину «Гіперіон»',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 1,
    rewardCredits: 450,
    unlockVehicleId: 'hyperion',
    accentColor: '#38bdf8',
  },
  {
    id: 'ach_story_all',
    title: 'Легенда Пустки',
    description: 'Пройди весь Розділ 1 (12 рівнів) · Відкриває кулемет «Омега-Джавелін»',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 12,
    rewardCredits: 600,
    unlockWeaponId: 'omega',
    accentColor: '#f59e0b',
  },
  // Extra Easy achievements
  {
    id: 'ach_story_1',
    title: 'Перший прорив',
    description: 'Пройди перший рівень сюжетної кампанії',
    tier: 'easy',
    tierLabel: 'Легке',
    goal: 1,
    rewardCredits: 90,
    accentColor: '#34d399',
  },
  {
    id: 'ach_level_5',
    title: 'Ветеран траси',
    description: 'Досягни 5-го рівня прокачки за один бій',
    tier: 'easy',
    tierLabel: 'Легке',
    goal: 5,
    rewardCredits: 80,
    accentColor: '#34d399',
  },
  {
    id: 'ach_score_2000',
    title: 'Влучний стрілець',
    description: 'Набери 2000 очок за один заїзд',
    tier: 'easy',
    tierLabel: 'Легке',
    goal: 2000,
    rewardCredits: 90,
    accentColor: '#34d399',
  },
  // Extra Medium achievements (with credit rewards!)
  {
    id: 'ach_miniboss_2',
    title: 'Мисливець на ватажків',
    description: 'Знищи 2 міні-босів у сюжетній кампанії',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 2,
    rewardCredits: 240,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_miniboss_6',
    title: 'Розгром авангарду',
    description: 'Знищи 6 міні-босів у сюжетній кампанії',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 6,
    rewardCredits: 380,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_skills_40',
    title: 'Майстер арсеналу',
    description: 'Активуй бойові навички 40 разів',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 40,
    rewardCredits: 260,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_perfect_duel',
    title: 'Бездоганна дуель',
    description: 'Переможи у дуелі з ботом, зберігши щонайменше 80% броні',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 1,
    rewardCredits: 320,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_level_10',
    title: 'Максимальний драйв',
    description: 'Досягни 10-го рівня прокачки за один заїзд',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 10,
    rewardCredits: 300,
    accentColor: '#fbbf24',
  },
  {
    id: 'ach_credits_2500',
    title: 'Золотий караван',
    description: 'Зароби 2500 кредитів за весь час гри',
    tier: 'medium',
    tierLabel: 'Середнє',
    goal: 2500,
    rewardCredits: 300,
    accentColor: '#fbbf24',
  },
  // Extra Hard achievements
  {
    id: 'ach_chapter_2',
    title: 'Підкорювач каньйону',
    description: 'Пройди повністю Розділ 2 (рівень 24)',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 24,
    rewardCredits: 700,
    accentColor: '#fb923c',
  },
  {
    id: 'ach_chapter_3',
    title: 'Володар пустки',
    description: 'Пройди повністю Розділ 3 (рівень 36)',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 36,
    rewardCredits: 900,
    accentColor: '#f43f5e',
  },
  {
    id: 'ach_chapter_4',
    title: 'Звільнення Цитаделі',
    description: 'Заверши всі 4 розділи сюжету (усі 48 рівнів) · Відкриває машину «Парагон Цитаделі»',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 48,
    rewardCredits: 1500,
    unlockVehicleId: 'v_ach_paragon',
    accentColor: '#c084fc',
  },
  {
    id: 'ach_boss_12',
    title: 'Кошмар титанів',
    description: 'Знищи 12 босів або міні-босів · Відкриває машину «Гроза Титанів»',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 12,
    rewardCredits: 750,
    unlockVehicleId: 'v_ach_titanbane',
    accentColor: '#ef4444',
  },
  {
    id: 'ach_kills_1000',
    title: 'Тисяча уламків',
    description: 'Знищи 1000 ворожих машин загалом · Відкриває машину «Жнець Пустки»',
    tier: 'hard',
    tierLabel: 'Важке',
    goal: 1000,
    rewardCredits: 850,
    unlockVehicleId: 'v_ach_reaper',
    accentColor: '#ef4444',
  },
  // === 72 new achievements (28 + 72 = 100 total) ===
  // Kills (6)
  { id: 'ach_kills_50', title: 'Гарячі стволи', description: 'Знищи 50 ворожих машин загалом', tier: 'easy', tierLabel: 'Легке', goal: 50, rewardCredits: 70, statKey: 'totalKills', accentColor: '#34d399' },
  { id: 'ach_kills_200', title: 'Зачистка шосе', description: 'Знищи 200 ворожих машин загалом', tier: 'medium', tierLabel: 'Середнє', goal: 200, rewardCredits: 240, statKey: 'totalKills', accentColor: '#fbbf24' },
  { id: 'ach_kills_500', title: 'Гроза конвоїв', description: 'Знищи 500 ворожих машин загалом', tier: 'medium', tierLabel: 'Середнє', goal: 500, rewardCredits: 340, statKey: 'totalKills', accentColor: '#fbbf24' },
  { id: 'ach_kills_1500', title: 'Залізний шторм', description: 'Знищи 1500 ворожих машин загалом', tier: 'hard', tierLabel: 'Важке', goal: 1500, rewardCredits: 650, statKey: 'totalKills', accentColor: '#ef4444' },
  { id: 'ach_kills_2500', title: 'Пекло на трасі', description: 'Знищи 2500 ворожих машин загалом', tier: 'hard', tierLabel: 'Важке', goal: 2500, rewardCredits: 900, statKey: 'totalKills', accentColor: '#ef4444' },
  { id: 'ach_kills_5000', title: 'Бог металобрухту', description: 'Знищи 5000 ворожих машин · Відкриває машину «Судний День»', tier: 'hard', tierLabel: 'Важке', goal: 5000, rewardCredits: 1500, statKey: 'totalKills', unlockVehicleId: 'v_ach_doomsday', accentColor: '#c084fc' },
  // Endless waves (6)
  { id: 'ach_wave_2', title: 'Другий рубіж', description: 'Дійди до 2-ї хвилі у Нескінченному режимі', tier: 'easy', tierLabel: 'Легке', goal: 2, rewardCredits: 50, statKey: 'bestWave', accentColor: '#34d399' },
  { id: 'ach_wave_4', title: 'Перший бос хвилі', description: 'Дійди до 4-ї хвилі у Нескінченному режимі', tier: 'easy', tierLabel: 'Легке', goal: 4, rewardCredits: 100, statKey: 'bestWave', accentColor: '#34d399' },
  { id: 'ach_wave_8', title: 'Сталеві нерви', description: 'Протримайся до 8-ї хвилі у Нескінченному режимі', tier: 'medium', tierLabel: 'Середнє', goal: 8, rewardCredits: 290, statKey: 'bestWave', accentColor: '#fbbf24' },
  { id: 'ach_wave_10', title: 'Десята хвиля', description: 'Протримайся до 10-ї хвилі · Відкриває машину «Сталевий Ветеран»', tier: 'medium', tierLabel: 'Середнє', goal: 10, rewardCredits: 360, statKey: 'bestWave', unlockVehicleId: 'v_ach_nomad_prime', accentColor: '#fbbf24' },
  { id: 'ach_wave_15', title: 'Безсмертний екіпаж', description: 'Протримайся до 15-ї хвилі у Нескінченному режимі', tier: 'hard', tierLabel: 'Важке', goal: 15, rewardCredits: 700, statKey: 'bestWave', accentColor: '#ef4444' },
  { id: 'ach_wave_20', title: 'Легенда траси', description: 'Протримайся до 20-ї хвилі · Відкриває машину «Вічний Конвой»', tier: 'hard', tierLabel: 'Важке', goal: 20, rewardCredits: 1200, statKey: 'bestWave', unlockVehicleId: 'v_ach_eternal', accentColor: '#c084fc' },
  // In-run level (5)
  { id: 'ach_level_3', title: 'Перші покращення', description: 'Досягни 3-го рівня прокачки за один бій', tier: 'easy', tierLabel: 'Легке', goal: 3, rewardCredits: 55, statKey: 'bestLevel', accentColor: '#34d399' },
  { id: 'ach_level_7', title: 'Повна готовність', description: 'Досягни 7-го рівня прокачки за один бій', tier: 'medium', tierLabel: 'Середнє', goal: 7, rewardCredits: 220, statKey: 'bestLevel', accentColor: '#fbbf24' },
  { id: 'ach_level_12', title: 'Оверклокінг', description: 'Досягни 12-го рівня прокачки за один бій', tier: 'medium', tierLabel: 'Середнє', goal: 12, rewardCredits: 330, statKey: 'bestLevel', accentColor: '#fbbf24' },
  { id: 'ach_level_15', title: 'Ультра-конвой', description: 'Досягни 15-го рівня прокачки за один бій', tier: 'hard', tierLabel: 'Важке', goal: 15, rewardCredits: 580, statKey: 'bestLevel', accentColor: '#ef4444' },
  { id: 'ach_level_20', title: 'Абсолютна міць', description: 'Досягни 20-го рівня за бій · Відкриває кулемет «Апекс-Енерджі»', tier: 'hard', tierLabel: 'Важке', goal: 20, rewardCredits: 950, statKey: 'bestLevel', unlockWeaponId: 'w_ach_apex', accentColor: '#c084fc' },
  // Best score (6)
  { id: 'ach_score_500', title: 'Перші очки', description: 'Набери 500 очок за один заїзд', tier: 'easy', tierLabel: 'Легке', goal: 500, rewardCredits: 45, statKey: 'bestScore', accentColor: '#34d399' },
  { id: 'ach_score_1000', title: 'Тисяча на лічильнику', description: 'Набери 1000 очок за один заїзд', tier: 'easy', tierLabel: 'Легке', goal: 1000, rewardCredits: 65, statKey: 'bestScore', accentColor: '#34d399' },
  { id: 'ach_score_4000', title: 'Майстер вогню', description: 'Набери 4000 очок за один заїзд', tier: 'medium', tierLabel: 'Середнє', goal: 4000, rewardCredits: 210, statKey: 'bestScore', accentColor: '#fbbf24' },
  { id: 'ach_score_15000', title: 'Платиновий заїзд', description: 'Набери 15 000 очок · Відкриває кулемет «Платиновий Шторм»', tier: 'medium', tierLabel: 'Середнє', goal: 15000, rewardCredits: 380, statKey: 'bestScore', unlockWeaponId: 'w_ach_platinum', accentColor: '#fbbf24' },
  { id: 'ach_score_30000', title: 'Елітний снайпер', description: 'Набери 30 000 очок за один заїзд', tier: 'hard', tierLabel: 'Важке', goal: 30000, rewardCredits: 720, statKey: 'bestScore', accentColor: '#ef4444' },
  { id: 'ach_score_60000', title: 'Король шосе', description: 'Набери 60 000 очок · Відкриває кулемет «Корона Шосе»', tier: 'hard', tierLabel: 'Важке', goal: 60000, rewardCredits: 1200, statKey: 'bestScore', unlockWeaponId: 'w_ach_royal', accentColor: '#c084fc' },
  // Bosses & mini-bosses (8)
  { id: 'ach_boss_1', title: 'Перший титан', description: 'Знищи першого боса або міні-боса', tier: 'easy', tierLabel: 'Легке', goal: 1, rewardCredits: 120, statKey: 'bossKills', accentColor: '#34d399' },
  { id: 'ach_boss_5', title: 'Гроза бронепоїздів', description: 'Знищи 5 босів або міні-босів', tier: 'medium', tierLabel: 'Середнє', goal: 5, rewardCredits: 360, statKey: 'bossKills', accentColor: '#fbbf24' },
  { id: 'ach_boss_8', title: 'Вбивця дредноутів', description: 'Знищи 8 босів або міні-босів', tier: 'medium', tierLabel: 'Середнє', goal: 8, rewardCredits: 450, statKey: 'bossKills', accentColor: '#fbbf24' },
  { id: 'ach_boss_20', title: 'Палач гігантів', description: 'Знищи 20 босів · Відкриває кулемет «Дредноут-Кілер»', tier: 'hard', tierLabel: 'Важке', goal: 20, rewardCredits: 1100, statKey: 'bossKills', unlockWeaponId: 'w_ach_dreadkiller', accentColor: '#c084fc' },
  { id: 'ach_miniboss_4', title: 'Чистильник застав', description: 'Знищи 4 міні-босів у сюжеті', tier: 'medium', tierLabel: 'Середнє', goal: 4, rewardCredits: 300, statKey: 'miniBossKills', accentColor: '#fbbf24' },
  { id: 'ach_miniboss_8', title: 'Кінець усіх ватажків', description: 'Знищи 8 міні-босів у сюжеті', tier: 'hard', tierLabel: 'Важке', goal: 8, rewardCredits: 750, statKey: 'miniBossKills', accentColor: '#ef4444' },
  { id: 'ach_chboss_1', title: 'Фінальний постріл', description: 'Здолай фінального боса будь-якого розділу', tier: 'medium', tierLabel: 'Середнє', goal: 1, rewardCredits: 350, statKey: 'chapterBossKills', accentColor: '#fbbf24' },
  { id: 'ach_chboss_4', title: 'Тріумф над босами', description: 'Здолай фінальних босів усіх 4 розділів', tier: 'hard', tierLabel: 'Важке', goal: 4, rewardCredits: 1400, statKey: 'chapterBossKills', accentColor: '#c084fc' },
  // Duels & difficulty (8)
  { id: 'ach_duel_2', title: 'Подвійна перемога', description: 'Переможи бота у 2 дуелях', tier: 'easy', tierLabel: 'Легке', goal: 2, rewardCredits: 110, statKey: 'duelWins', accentColor: '#34d399' },
  { id: 'ach_duel_3', title: 'Гладіатор пустки', description: 'Переможи бота у 3 дуелях', tier: 'medium', tierLabel: 'Середнє', goal: 3, rewardCredits: 220, statKey: 'duelWins', accentColor: '#fbbf24' },
  { id: 'ach_duel_10', title: 'Непереможний 1×1', description: 'Переможи у 10 дуелях · Відкриває машину «Гладіатор-Ас»', tier: 'hard', tierLabel: 'Важке', goal: 10, rewardCredits: 600, statKey: 'duelWins', unlockVehicleId: 'v_ach_gladiator', accentColor: '#ef4444' },
  { id: 'ach_duel_20', title: 'Абсолютний чемпіон', description: 'Переможи бота у 20 дуелях', tier: 'hard', tierLabel: 'Важке', goal: 20, rewardCredits: 1050, statKey: 'duelWins', accentColor: '#c084fc' },
  { id: 'ach_hduel_1', title: 'Суворий реванш', description: 'Виграй дуель на «Тяжкому» або «Неможливому»', tier: 'medium', tierLabel: 'Середнє', goal: 1, rewardCredits: 260, statKey: 'hardDuelWins', accentColor: '#fbbf24' },
  { id: 'ach_hduel_5', title: 'Штурм титанів 1×1', description: 'Виграй 5 тяжких дуелей · Відкриває кулемет «Фантом-Арена»', tier: 'hard', tierLabel: 'Важке', goal: 5, rewardCredits: 780, statKey: 'hardDuelWins', unlockWeaponId: 'w_ach_phantom_mg', accentColor: '#ef4444' },
  { id: 'ach_imp_3', title: 'Повелитель пекла', description: 'Здобудь 3 перемоги на складності «Неможливий»', tier: 'hard', tierLabel: 'Важке', goal: 3, rewardCredits: 950, statKey: 'impossibleRunsWon', accentColor: '#ef4444' },
  { id: 'ach_imp_5', title: 'Безстрашний геній', description: '5 перемог на «Неможливий» · Відкриває кулемет «Ікло Безодні»', tier: 'hard', tierLabel: 'Важке', goal: 5, rewardCredits: 1500, statKey: 'impossibleRunsWon', unlockWeaponId: 'w_ach_voidfang', accentColor: '#c084fc' },
  // Story milestones (6)
  { id: 'ach_story_3', title: 'Соляний марш', description: 'Пройди 3 рівні сюжетної кампанії', tier: 'easy', tierLabel: 'Легке', goal: 3, rewardCredits: 120, statKey: 'storyCompleted', accentColor: '#34d399' },
  { id: 'ach_story_9', title: 'Через вогонь', description: 'Пройди 9 рівнів сюжетної кампанії', tier: 'medium', tierLabel: 'Середнє', goal: 9, rewardCredits: 320, statKey: 'storyCompleted', accentColor: '#fbbf24' },
  { id: 'ach_story_16', title: 'Глибина каньйону', description: 'Дійди до 16-го рівня сюжетної кампанії', tier: 'medium', tierLabel: 'Середнє', goal: 16, rewardCredits: 420, statKey: 'storyCompleted', accentColor: '#fbbf24' },
  { id: 'ach_story_20', title: 'Застава позаду', description: 'Пройди 20 рівнів сюжетної кампанії', tier: 'medium', tierLabel: 'Середнє', goal: 20, rewardCredits: 480, statKey: 'storyCompleted', accentColor: '#fbbf24' },
  { id: 'ach_story_30', title: 'Крізь Червону пустку', description: 'Пройди 30 рівнів сюжетної кампанії', tier: 'hard', tierLabel: 'Важке', goal: 30, rewardCredits: 700, statKey: 'storyCompleted', accentColor: '#ef4444' },
  { id: 'ach_story_42', title: 'За крок до корони', description: 'Пройди 42 рівні сюжетної кампанії', tier: 'hard', tierLabel: 'Важке', goal: 42, rewardCredits: 1000, statKey: 'storyCompleted', accentColor: '#c084fc' },
  // Credits earned (5)
  { id: 'ach_credits_300', title: 'Перші статки', description: 'Зароби 300 кредитів загалом', tier: 'easy', tierLabel: 'Легке', goal: 300, rewardCredits: 60, statKey: 'totalCreditsEarned', accentColor: '#34d399' },
  { id: 'ach_credits_750', title: 'Скарб пустки', description: 'Зароби 750 кредитів загалом', tier: 'easy', tierLabel: 'Легке', goal: 750, rewardCredits: 100, statKey: 'totalCreditsEarned', accentColor: '#34d399' },
  { id: 'ach_credits_1200', title: 'Заможний командир', description: 'Зароби 1200 кредитів загалом', tier: 'medium', tierLabel: 'Середнє', goal: 1200, rewardCredits: 220, statKey: 'totalCreditsEarned', accentColor: '#fbbf24' },
  { id: 'ach_credits_5000', title: 'Броне-магнат', description: 'Зароби 5000 кредитів загалом', tier: 'hard', tierLabel: 'Важке', goal: 5000, rewardCredits: 600, statKey: 'totalCreditsEarned', accentColor: '#ef4444' },
  { id: 'ach_credits_15000', title: 'Імперія кредитів', description: 'Зароби 15 000 кредитів · Відкриває машину «Золотий Магнат»', tier: 'hard', tierLabel: 'Важке', goal: 15000, rewardCredits: 1200, statKey: 'totalCreditsEarned', unlockVehicleId: 'v_ach_midas', accentColor: '#c084fc' },
  // Active skills used (4)
  { id: 'ach_skills_5', title: 'Польові випробування', description: 'Активуй бойові навички 5 разів', tier: 'easy', tierLabel: 'Легке', goal: 5, rewardCredits: 50, statKey: 'skillsUsed', accentColor: '#34d399' },
  { id: 'ach_skills_25', title: 'Спритний оператор', description: 'Активуй бойові навички 25 разів', tier: 'medium', tierLabel: 'Середнє', goal: 25, rewardCredits: 190, statKey: 'skillsUsed', accentColor: '#fbbf24' },
  { id: 'ach_skills_75', title: 'Шквал технологій', description: 'Активуй бойові навички 75 разів', tier: 'medium', tierLabel: 'Середнє', goal: 75, rewardCredits: 320, statKey: 'skillsUsed', accentColor: '#fbbf24' },
  { id: 'ach_skills_150', title: 'Кібер-стратег', description: 'Активуй бойові навички 150 разів', tier: 'hard', tierLabel: 'Важке', goal: 150, rewardCredits: 580, statKey: 'skillsUsed', accentColor: '#ef4444' },
  // Reloads completed (4)
  { id: 'ach_reload_10', title: 'Швидкі руки', description: 'Заверши 10 перезарядок зброї', tier: 'easy', tierLabel: 'Легке', goal: 10, rewardCredits: 60, statKey: 'reloadsCount', accentColor: '#34d399' },
  { id: 'ach_reload_35', title: 'Без збоїв', description: 'Заверши 35 перезарядок зброї', tier: 'medium', tierLabel: 'Середнє', goal: 35, rewardCredits: 200, statKey: 'reloadsCount', accentColor: '#fbbf24' },
  { id: 'ach_reload_80', title: 'Сталевий затвор', description: 'Заверши 80 перезарядок зброї', tier: 'medium', tierLabel: 'Середнє', goal: 80, rewardCredits: 310, statKey: 'reloadsCount', accentColor: '#fbbf24' },
  { id: 'ach_reload_150', title: 'Машина патронів', description: 'Заверши 150 перезарядок · Відкриває кулемет «Циклон-150»', tier: 'hard', tierLabel: 'Важке', goal: 150, rewardCredits: 560, statKey: 'reloadsCount', unlockWeaponId: 'w_ach_cyclone', accentColor: '#ef4444' },
  // Combo streaks (4)
  { id: 'ach_combo_5', title: 'Серія пострілів', description: 'Досягни комбо ×5 у бою', tier: 'easy', tierLabel: 'Легке', goal: 5, rewardCredits: 55, statKey: 'maxCombo', accentColor: '#34d399' },
  { id: 'ach_combo_10', title: 'Гаряча серія', description: 'Досягни комбо ×10 у бою', tier: 'easy', tierLabel: 'Легке', goal: 10, rewardCredits: 100, statKey: 'maxCombo', accentColor: '#34d399' },
  { id: 'ach_combo_20', title: 'Без зупинки', description: 'Досягни комбо ×20 у бою', tier: 'medium', tierLabel: 'Середнє', goal: 20, rewardCredits: 290, statKey: 'maxCombo', accentColor: '#fbbf24' },
  { id: 'ach_combo_35', title: 'Фурія пустки', description: 'Досягни комбо ×35 · Відкриває кулемет «Фурія-М35»', tier: 'hard', tierLabel: 'Важке', goal: 35, rewardCredits: 640, statKey: 'maxCombo', unlockWeaponId: 'w_ach_fury', accentColor: '#ef4444' },
  // Vehicles collection (4)
  { id: 'ach_veh_2', title: 'Перше поповнення', description: 'Відкрий або купи 2 машини в гаражі', tier: 'easy', tierLabel: 'Легке', goal: 2, rewardCredits: 80, statKey: 'vehiclesOwned', accentColor: '#34d399' },
  { id: 'ach_veh_4', title: 'Автопарк', description: 'Збери 4 машини у гаражі', tier: 'medium', tierLabel: 'Середнє', goal: 4, rewardCredits: 220, statKey: 'vehiclesOwned', accentColor: '#fbbf24' },
  { id: 'ach_veh_8', title: 'Колона броні', description: 'Збери 8 машин у гаражі', tier: 'medium', tierLabel: 'Середнє', goal: 8, rewardCredits: 400, statKey: 'vehiclesOwned', accentColor: '#fbbf24' },
  { id: 'ach_veh_16', title: 'Повний гараж', description: 'Збери 16 машин у гаражі', tier: 'hard', tierLabel: 'Важке', goal: 16, rewardCredits: 1200, statKey: 'vehiclesOwned', accentColor: '#c084fc' },
  // Weapons collection (4)
  { id: 'ach_wpn_2', title: 'Новий ствол', description: 'Відкрий або купи 2 кулемети', tier: 'easy', tierLabel: 'Легке', goal: 2, rewardCredits: 80, statKey: 'weaponsOwned', accentColor: '#34d399' },
  { id: 'ach_wpn_5', title: 'Зброяр', description: 'Збери 5 видів кулеметів', tier: 'medium', tierLabel: 'Середнє', goal: 5, rewardCredits: 240, statKey: 'weaponsOwned', accentColor: '#fbbf24' },
  { id: 'ach_wpn_10', title: 'Склад артилерії', description: 'Збери 10 видів кулеметів', tier: 'medium', tierLabel: 'Середнє', goal: 10, rewardCredits: 440, statKey: 'weaponsOwned', accentColor: '#fbbf24' },
  { id: 'ach_wpn_18', title: 'Повний арсенал', description: 'Збери 18 видів кулеметів', tier: 'hard', tierLabel: 'Важке', goal: 18, rewardCredits: 1300, statKey: 'weaponsOwned', accentColor: '#c084fc' },
  // Distance driven (2)
  { id: 'ach_dist_10', title: 'Мандрівник пустки', description: 'Проїдь сумарно 10 км на бойових трасах', tier: 'easy', tierLabel: 'Легке', goal: 10, rewardCredits: 100, statKey: 'distanceTotalKm', accentColor: '#34d399' },
  { id: 'ach_dist_50', title: 'Нескінченний маршрут', description: 'Проїдь сумарно 50 км на бойових трасах', tier: 'medium', tierLabel: 'Середнє', goal: 50, rewardCredits: 380, statKey: 'distanceTotalKm', accentColor: '#fbbf24' },
];

export function getAchievementProgress(def: AchievementDef, stats: AchievementStats): number {
  if (def.statKey) {
    return Math.floor(stats[def.statKey]);
  }
  switch (def.id) {
    case 'ach_first_blood':
    case 'ach_kills_120':
    case 'ach_kills_350':
    case 'ach_kills_1000':
      return stats.totalKills;
    case 'ach_skills_10':
    case 'ach_skills_40':
      return stats.skillsUsed;
    case 'ach_first_duel':
    case 'ach_duel_5':
      return stats.duelWins;
    case 'ach_perfect_duel':
      return stats.perfectDuel;
    case 'ach_wave_3':
    case 'ach_wave_6':
      return stats.bestWave;
    case 'ach_level_5':
    case 'ach_level_10':
      return stats.bestLevel;
    case 'ach_boss_3':
    case 'ach_boss_12':
      return stats.bossKills;
    case 'ach_miniboss_2':
    case 'ach_miniboss_6':
      return stats.miniBossKills;
    case 'ach_story_1':
    case 'ach_story_6':
    case 'ach_story_all':
    case 'ach_chapter_2':
    case 'ach_chapter_3':
    case 'ach_chapter_4':
      return stats.storyCompleted;
    case 'ach_score_2000':
    case 'ach_score_8000':
      return stats.bestScore;
    case 'ach_credits_2500':
      return stats.totalCreditsEarned;
    case 'ach_hard_duels_3':
      return stats.hardDuelWins;
    case 'ach_impossible_win':
      return stats.impossibleRunsWon;
    default:
      return 0;
  }
}

export const VEHICLE_ORDER: VehicleId[] = [
  // Shop vehicles (buyable with credits — 92 total)
  'kozak',
  'hornet',
  'titan',
  'falcon',
  'python',
  'mammoth',
  'phantom',
  'valkyrie',
  ...EXTRA_VEHICLE_ORDER,
  // Story-exclusive vehicles (placed at the end — 15 total)
  'nomad',
  'bastion',
  'mirage',
  'cerberus',
  'spectre',
  'aegis',
  ...EXTRA_STORY_VEHICLE_ORDER,
  // Achievement-exclusive vehicles (placed at the very end — 10 total)
  'apocalypse',
  'hyperion',
  ...EXTRA_ACH_VEHICLE_ORDER,
];

export const VEHICLES: Record<VehicleId, VehicleDef> = {
  kozak: {
    id: 'kozak',
    name: '«Козак»',
    role: 'Броньовик',
    perk: 'Збалансована броня і стабільне керування на будь-якій швидкості',
    cost: 0,
    unlockSource: 'shop',
    primaryColor: '#4a5d3b',
    secondaryColor: '#5f764b',
    accentColor: '#fbbf24',
    maxHp: 120,
    moveSpeed: 365,
    damageMult: 1.0,
    fireRateMult: 1.0,
    ramDamage: 52,
    armorRegen: 0,
    magnetRadius: 125,
    startingDrones: 0,
    nitroCdMult: 1.0,
    empCdMult: 1.0,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 42, speed: 52, firepower: 44, ram: 38 },
  },
  hornet: {
    id: 'hornet',
    name: '«Шершень»',
    role: 'Баггі-розвідник',
    perk: '+22% скорострільність, швидший Нітро та збільшений магніт брухту',
    cost: 250,
    unlockSource: 'shop',
    primaryColor: '#c27a1c',
    secondaryColor: '#d9932e',
    accentColor: '#fde047',
    maxHp: 85,
    moveSpeed: 465,
    damageMult: 0.94,
    fireRateMult: 1.22,
    ramDamage: 34,
    armorRegen: 0,
    magnetRadius: 155,
    startingDrones: 0,
    nitroCdMult: 0.75,
    empCdMult: 1.0,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 28, speed: 80, firepower: 56, ram: 24 },
  },
  titan: {
    id: 'titan',
    name: '«Титан»',
    role: '6-колісний тягач',
    perk: '210 HP, авто-ремонт 1.5/с і потужний таран',
    cost: 450,
    unlockSource: 'shop',
    primaryColor: '#3f464f',
    secondaryColor: '#565f6b',
    accentColor: '#fb923c',
    maxHp: 210,
    moveSpeed: 295,
    damageMult: 1.18,
    fireRateMult: 0.92,
    ramDamage: 96,
    armorRegen: 1.5,
    magnetRadius: 120,
    startingDrones: 0,
    nitroCdMult: 1.08,
    empCdMult: 1.0,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 68, speed: 32, firepower: 54, ram: 68 },
  },
  falcon: {
    id: 'falcon',
    name: '«Сокіл»',
    role: 'Перехоплювач',
    perk: 'Стартує з 1 бойовим дроном і має -20% перезарядки ЕМІ',
    cost: 750,
    unlockSource: 'shop',
    primaryColor: '#2d4b63',
    secondaryColor: '#3d6382',
    accentColor: '#38bdf8',
    maxHp: 110,
    moveSpeed: 410,
    damageMult: 1.14,
    fireRateMult: 1.08,
    ramDamage: 42,
    armorRegen: 0.4,
    magnetRadius: 145,
    startingDrones: 1,
    nitroCdMult: 0.92,
    empCdMult: 0.8,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 40, speed: 68, firepower: 66, ram: 30 },
  },
  python: {
    id: 'python',
    name: '«Пітон»',
    role: 'Штурмовий пікап',
    perk: '+20% шкоди від усіх кулеметів і +2 додаткові ракети в залпі',
    cost: 1100,
    unlockSource: 'shop',
    primaryColor: '#6d312c',
    secondaryColor: '#8d433d',
    accentColor: '#f43f5e',
    maxHp: 155,
    moveSpeed: 375,
    damageMult: 1.2,
    fireRateMult: 1.05,
    ramDamage: 68,
    armorRegen: 0.8,
    magnetRadius: 140,
    startingDrones: 0,
    startingMissileBonus: 2,
    nitroCdMult: 0.9,
    empCdMult: 0.95,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 52, speed: 56, firepower: 70, ram: 50 },
  },
  mammoth: {
    id: 'mammoth',
    name: '«Мамонт»',
    role: 'Гусеничний танк',
    perk: '290 HP, ремонт 2.5/с і нищівний таран 135 шкоди',
    cost: 1600,
    unlockSource: 'shop',
    primaryColor: '#363b36',
    secondaryColor: '#4c544b',
    accentColor: '#f59e0b',
    maxHp: 290,
    moveSpeed: 265,
    damageMult: 1.26,
    fireRateMult: 0.95,
    ramDamage: 135,
    armorRegen: 2.5,
    magnetRadius: 135,
    startingDrones: 0,
    nitroCdMult: 0.95,
    empCdMult: 0.9,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 88, speed: 24, firepower: 68, ram: 88 },
  },
  phantom: {
    id: 'phantom',
    name: '«Фантом»',
    role: 'Стелс-спорткар',
    perk: 'Максимальна швидкість 520, +32% темп і +1 рикошет куль',
    cost: 2200,
    unlockSource: 'shop',
    primaryColor: '#252630',
    secondaryColor: '#383a47',
    accentColor: '#a78bfa',
    maxHp: 120,
    moveSpeed: 520,
    damageMult: 1.18,
    fireRateMult: 1.32,
    ramDamage: 50,
    armorRegen: 0.8,
    magnetRadius: 180,
    startingDrones: 1,
    startingRicochet: 1,
    nitroCdMult: 0.72,
    empCdMult: 0.85,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 42, speed: 92, firepower: 84, ram: 38 },
  },
  valkyrie: {
    id: 'valkyrie',
    name: '«Валькірія»',
    role: 'Командний флагман',
    perk: '2 бойові дрони на старті, +28% шкоди та -25% КД усіх навичок',
    cost: 3200,
    unlockSource: 'shop',
    primaryColor: '#1f423d',
    secondaryColor: '#2c5c55',
    accentColor: '#10b981',
    maxHp: 220,
    moveSpeed: 430,
    damageMult: 1.28,
    fireRateMult: 1.2,
    ramDamage: 92,
    armorRegen: 2.0,
    magnetRadius: 190,
    startingDrones: 2,
    startingMissileBonus: 2,
    startingRicochet: 1,
    nitroCdMult: 0.75,
    empCdMult: 0.75,
    allSkillCdMult: 0.75,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 72, speed: 74, firepower: 90, ram: 64 },
  },

  // === STORY-EXCLUSIVE VEHICLES (NOT BUYABLE) ===
  nomad: {
    id: 'nomad',
    name: '«Кочівник»',
    role: 'Сюжетний рейдер',
    perk: 'Швидкісний пустельний бронеавтомобіль за 2-й рівень сюжету',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 2',
    uniqueSkill: {
      kind: 'passive',
      name: 'Степовий магніт',
      description: 'Величезний радіус збору луту і +25% монет з ворогів',
      color: '#fbbf24',
    },
    primaryColor: '#8f6b3e',
    secondaryColor: '#b08652',
    accentColor: '#fde047',
    maxHp: 145,
    moveSpeed: 445,
    damageMult: 1.15,
    fireRateMult: 1.12,
    ramDamage: 62,
    armorRegen: 0.9,
    magnetRadius: 270,
    startingDrones: 0,
    nitroCdMult: 0.85,
    empCdMult: 0.92,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 52, speed: 78, firepower: 64, ram: 46 },
  },
  bastion: {
    id: 'bastion',
    name: '«Бастіон»',
    role: 'Сюжетна фортеця',
    perk: 'Неприступний бронетягач із активним енергощитом',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 4',
    uniqueSkill: {
      kind: 'active',
      name: 'Енергощит',
      description: '4с повної невразливості й ударної хвилі довкола корпусу',
      cooldown: 14,
      color: '#38bdf8',
    },
    primaryColor: '#2c3d4f',
    secondaryColor: '#3f5770',
    accentColor: '#38bdf8',
    maxHp: 265,
    moveSpeed: 315,
    damageMult: 1.22,
    fireRateMult: 1.0,
    ramDamage: 118,
    armorRegen: 2.2,
    magnetRadius: 150,
    startingDrones: 1,
    nitroCdMult: 0.95,
    empCdMult: 0.82,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 86, speed: 42, firepower: 70, ram: 80 },
  },
  mirage: {
    id: 'mirage',
    name: '«Міраж»',
    role: 'Сюжетний фантом',
    perk: 'Ультралегкий корпус із фазовим стрибком-вибухом',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 6',
    uniqueSkill: {
      kind: 'active',
      name: 'Фазовий стрибок',
      description: 'Миттєвий ривок уперед із детонацією голограм і знищенням куль',
      cooldown: 11,
      color: '#c084fc',
    },
    primaryColor: '#4c2c66',
    secondaryColor: '#6b3e91',
    accentColor: '#c084fc',
    maxHp: 150,
    moveSpeed: 505,
    damageMult: 1.26,
    fireRateMult: 1.25,
    ramDamage: 72,
    armorRegen: 1.1,
    magnetRadius: 175,
    startingDrones: 1,
    startingRicochet: 1,
    nitroCdMult: 0.72,
    empCdMult: 0.8,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 54, speed: 94, firepower: 84, ram: 52 },
  },
  cerberus: {
    id: 'cerberus',
    name: '«Цербер»',
    role: 'Сюжетний мисливець',
    perk: 'Агресивний штурмовик із пасивним вампіризмом броні',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 8',
    uniqueSkill: {
      kind: 'passive',
      name: 'Вампір броні',
      description: 'Кожне знищення ворога миттєво відновлює +5 HP',
      color: '#f43f5e',
    },
    primaryColor: '#4f1b24',
    secondaryColor: '#752735',
    accentColor: '#f43f5e',
    maxHp: 215,
    moveSpeed: 405,
    damageMult: 1.32,
    fireRateMult: 1.16,
    ramDamage: 108,
    armorRegen: 1.2,
    magnetRadius: 165,
    startingDrones: 1,
    startingMissileBonus: 2,
    nitroCdMult: 0.82,
    empCdMult: 0.85,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 72, speed: 68, firepower: 86, ram: 78 },
  },
  spectre: {
    id: 'spectre',
    name: '«Спектр»',
    role: 'Сюжетний тінь-кар',
    perk: 'Елітний стелс-автомобіль із режимом невидимості',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 10',
    uniqueSkill: {
      kind: 'active',
      name: 'Тіньовий удар',
      description: '3.5с невидимості: вороги не стріляють, шкода +55%',
      cooldown: 13,
      color: '#94a3b8',
    },
    primaryColor: '#1f2937',
    secondaryColor: '#334155',
    accentColor: '#e2e8f0',
    maxHp: 190,
    moveSpeed: 485,
    damageMult: 1.36,
    fireRateMult: 1.3,
    ramDamage: 88,
    armorRegen: 1.6,
    magnetRadius: 190,
    startingDrones: 2,
    startingRicochet: 1,
    nitroCdMult: 0.72,
    empCdMult: 0.78,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 64, speed: 90, firepower: 92, ram: 62 },
  },
  aegis: {
    id: 'aegis',
    name: '«Егіда»',
    role: 'Легенда сюжету',
    perk: 'Фінальна нагорода кампанії з орбітальним ударом',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 12',
    uniqueSkill: {
      kind: 'active',
      name: 'Орбітальний удар',
      description: 'Накриває всю трасу 7 потужними ударами з неба',
      cooldown: 16,
      color: '#f59e0b',
    },
    primaryColor: '#292524',
    secondaryColor: '#44403c',
    accentColor: '#fbbf24',
    maxHp: 310,
    moveSpeed: 455,
    damageMult: 1.45,
    fireRateMult: 1.28,
    ramDamage: 145,
    armorRegen: 3.0,
    magnetRadius: 220,
    startingDrones: 3,
    startingMissileBonus: 3,
    startingRicochet: 1,
    nitroCdMult: 0.7,
    empCdMult: 0.7,
    allSkillCdMult: 0.78,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 96, speed: 84, firepower: 98, ram: 94 },
  },

  // === ACHIEVEMENT-EXCLUSIVE VEHICLES (NOT BUYABLE) ===
  apocalypse: {
    id: 'apocalypse',
    name: '«Апокаліпсис»',
    role: 'Нагорода за досягнення',
    perk: 'Вогняна фортеця, що спопеляє всіх поруч',
    cost: 0,
    unlockSource: 'achievement',
    unlockHint: 'Досягнення: 350 ворогів',
    uniqueSkill: {
      kind: 'passive',
      name: 'Вогняна аура',
      description: 'Постійно підпалює ворогів поруч із машиною (+35% таран)',
      color: '#ef4444',
    },
    primaryColor: '#3f120b',
    secondaryColor: '#7c2d12',
    accentColor: '#f97316',
    maxHp: 300,
    moveSpeed: 390,
    damageMult: 1.38,
    fireRateMult: 1.18,
    ramDamage: 165,
    armorRegen: 2.2,
    magnetRadius: 185,
    startingDrones: 1,
    startingMissileBonus: 2,
    nitroCdMult: 0.78,
    empCdMult: 0.85,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 94, speed: 66, firepower: 90, ram: 100 },
  },
  hyperion: {
    id: 'hyperion',
    name: '«Гіперіон»',
    role: 'Нагорода за досягнення',
    perk: 'Квантовий перехоплювач, що керує самим часом',
    cost: 0,
    unlockSource: 'achievement',
    unlockHint: 'Досягнення: «Неможливий»',
    uniqueSkill: {
      kind: 'active',
      name: 'Часовий розрив',
      description: 'Сповільнює ворогів та їхні кулі на 65% протягом 4.5с',
      cooldown: 15,
      color: '#38bdf8',
    },
    primaryColor: '#102a43',
    secondaryColor: '#1f4e79',
    accentColor: '#67e8f9',
    maxHp: 260,
    moveSpeed: 540,
    damageMult: 1.48,
    fireRateMult: 1.38,
    ramDamage: 120,
    armorRegen: 2.8,
    magnetRadius: 230,
    startingDrones: 3,
    startingMissileBonus: 2,
    startingRicochet: 2,
    nitroCdMult: 0.68,
    empCdMult: 0.68,
    allSkillCdMult: 0.72,
    startingWeapons: ['dshk'],
    defaultWeapon: 'dshk',
    bars: { armor: 84, speed: 100, firepower: 100, ram: 78 },
  },
  ...EXTRA_VEHICLES,
  ...EXTRA_EXCLUSIVE_VEHICLES,
};

export const WEAPON_ORDER: WeaponId[] = [
  // Shop weapons (buyable with credits — 92 total)
  'dshk',
  'shotgun',
  'vulcan',
  'viper',
  'railgun',
  'flak',
  'plasma',
  'hydra',
  'solar',
  'thunder',
  ...EXTRA_WEAPON_ORDER,
  // Story-exclusive weapons (placed at the end — 15 total)
  'gauss',
  'cryo',
  'sawblade',
  'tesla',
  'mortar_mg',
  'laser',
  ...EXTRA_STORY_WEAPON_ORDER,
  // Achievement-exclusive weapons (placed at the very end — 10 total)
  'vortex',
  'omega',
  ...EXTRA_ACH_WEAPON_ORDER,
];

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  dshk: {
    id: 'dshk',
    key: '1',
    name: 'Важкий кулемет ДШК-12',
    shortName: 'ДШК-12',
    role: 'Точний вогонь і пробиття броні',
    cost: 0,
    unlockSource: 'shop',
    magSize: 28,
    reloadTime: 1.25,
    baseDamage: 24,
    baseFireRate: 6.2,
    projectileSpeed: 980,
    pellets: 1,
    spreadRad: 0.035,
    pierce: 1,
    splashRadius: 0,
    color: '#fbbf24',
    tracerLength: 22,
    recoil: 6,
    knockback: 40,
  },
  shotgun: {
    id: 'shotgun',
    key: '2',
    name: 'Дробовий кулемет «Буревій»',
    shortName: 'Буревій',
    role: 'Залп дробом на близькій дистанції',
    cost: 180,
    unlockSource: 'shop',
    magSize: 10,
    reloadTime: 1.45,
    baseDamage: 14,
    baseFireRate: 2.1,
    projectileSpeed: 820,
    pellets: 6,
    spreadRad: 0.34,
    pierce: 1,
    splashRadius: 0,
    color: '#fb923c',
    tracerLength: 14,
    recoil: 10,
    knockback: 115,
  },
  vulcan: {
    id: 'vulcan',
    key: '3',
    name: 'Мініган «Вулкан»',
    shortName: 'Вулкан',
    role: 'Шалена скорострільність із розгоном',
    cost: 350,
    unlockSource: 'shop',
    magSize: 75,
    reloadTime: 1.85,
    baseDamage: 11,
    baseFireRate: 16.5,
    projectileSpeed: 920,
    pellets: 1,
    spreadRad: 0.14,
    pierce: 1,
    splashRadius: 0,
    color: '#fde047',
    tracerLength: 18,
    recoil: 3.5,
    knockback: 18,
    spinUp: true,
  },
  viper: {
    id: 'viper',
    key: '4',
    name: 'Спарений «Змій»',
    shortName: 'Змій',
    role: 'Два стволи з кислотним підпалом броні',
    cost: 500,
    unlockSource: 'shop',
    magSize: 32,
    reloadTime: 1.35,
    baseDamage: 16,
    baseFireRate: 8.6,
    projectileSpeed: 940,
    pellets: 2,
    spreadRad: 0.06,
    pierce: 1,
    splashRadius: 0,
    color: '#4ade80',
    tracerLength: 18,
    recoil: 4.5,
    knockback: 26,
    burnDps: 18,
    twinBarrel: true,
  },
  railgun: {
    id: 'railgun',
    key: '5',
    name: 'Рейкотрон «Блискавка»',
    shortName: 'Блискавка',
    role: 'Наскрізний промінь крізь колону ворогів',
    cost: 650,
    unlockSource: 'shop',
    magSize: 8,
    reloadTime: 1.65,
    baseDamage: 62,
    baseFireRate: 2.25,
    projectileSpeed: 1520,
    pellets: 1,
    spreadRad: 0.01,
    pierce: 5,
    splashRadius: 0,
    color: '#38bdf8',
    tracerLength: 52,
    recoil: 11,
    knockback: 85,
  },
  flak: {
    id: 'flak',
    key: '6',
    name: 'Зенітний «Стріла»',
    shortName: 'Стріла',
    role: 'Швидкісні розривні снаряди по площі',
    cost: 800,
    unlockSource: 'shop',
    magSize: 18,
    reloadTime: 1.5,
    baseDamage: 28,
    baseFireRate: 4.4,
    projectileSpeed: 840,
    pellets: 1,
    spreadRad: 0.08,
    pierce: 1,
    splashRadius: 54,
    color: '#eab308',
    tracerLength: 16,
    recoil: 6.5,
    knockback: 60,
  },
  plasma: {
    id: 'plasma',
    key: '7',
    name: 'Плазмомет «Імпульс»',
    shortName: 'Імпульс',
    role: 'Вибухові згустки з підпалом броні',
    cost: 950,
    unlockSource: 'shop',
    magSize: 14,
    reloadTime: 1.6,
    baseDamage: 38,
    baseFireRate: 3.1,
    projectileSpeed: 740,
    pellets: 1,
    spreadRad: 0.04,
    pierce: 1,
    splashRadius: 68,
    color: '#f43f5e',
    tracerLength: 16,
    recoil: 7.5,
    knockback: 65,
    burnDps: 14,
  },
  hydra: {
    id: 'hydra',
    key: '8',
    name: 'Ракетомет «Гідра»',
    shortName: 'Гідра',
    role: 'Автоматичні самонавідні мікро-ракети',
    cost: 1200,
    unlockSource: 'shop',
    magSize: 12,
    reloadTime: 1.75,
    baseDamage: 36,
    baseFireRate: 3.4,
    projectileSpeed: 640,
    pellets: 1,
    spreadRad: 0.25,
    pierce: 1,
    splashRadius: 48,
    color: '#fb7185',
    tracerLength: 16,
    recoil: 5,
    knockback: 55,
    homing: true,
  },
  solar: {
    id: 'solar',
    key: '9',
    name: 'Вогнемет «Сонце»',
    shortName: 'Сонце',
    role: 'Широка вогняна стіна, що спалює все попереду',
    cost: 1550,
    unlockSource: 'shop',
    magSize: 40,
    reloadTime: 1.55,
    baseDamage: 14,
    baseFireRate: 9.2,
    projectileSpeed: 680,
    pellets: 3,
    spreadRad: 0.32,
    pierce: 2,
    splashRadius: 0,
    color: '#f97316',
    tracerLength: 15,
    recoil: 3,
    knockback: 18,
    burnDps: 24,
  },
  thunder: {
    id: 'thunder',
    key: '0',
    name: 'Важкий «Грім-М2»',
    shortName: 'Грім-М2',
    role: 'Подвійний електро-залп із рикошетом і вибухом',
    cost: 2100,
    unlockSource: 'shop',
    magSize: 10,
    reloadTime: 1.75,
    baseDamage: 56,
    baseFireRate: 2.6,
    projectileSpeed: 1320,
    pellets: 2,
    spreadRad: 0.08,
    pierce: 3,
    splashRadius: 46,
    color: '#a78bfa',
    tracerLength: 42,
    recoil: 11,
    knockback: 110,
    twinBarrel: true,
    ricochetBonus: 1,
  },

  // === STORY-EXCLUSIVE WEAPONS ===
  gauss: {
    id: 'gauss',
    key: 'S1',
    name: 'Гаус-гармата «Гаус-М1»',
    shortName: 'Гаус-М1',
    role: 'Ігнорує енергощити й прошиває колону',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 1',
    uniqueSkill: {
      kind: 'passive',
      name: 'Бронебій',
      description: 'Снаряди повністю ігнорують щити ворогів',
      color: '#38bdf8',
    },
    magSize: 12,
    reloadTime: 1.5,
    baseDamage: 48,
    baseFireRate: 3.1,
    projectileSpeed: 1480,
    pellets: 1,
    spreadRad: 0.015,
    pierce: 4,
    splashRadius: 0,
    color: '#38bdf8',
    tracerLength: 44,
    recoil: 8,
    knockback: 75,
    ignoreShield: true,
  },
  cryo: {
    id: 'cryo',
    key: 'S3',
    name: 'Кріо-кулемет «Кріо-Спіраль»',
    shortName: 'Кріо',
    role: 'Заморожує й сильно сповільнює ворогів',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 3',
    uniqueSkill: {
      kind: 'passive',
      name: 'Заморозка',
      description: 'Сповільнює ворогів на 45% на 2.6с при влучанні',
      color: '#67e8f9',
    },
    magSize: 36,
    reloadTime: 1.4,
    baseDamage: 20,
    baseFireRate: 8.8,
    projectileSpeed: 880,
    pellets: 1,
    spreadRad: 0.06,
    pierce: 2,
    splashRadius: 0,
    color: '#67e8f9',
    tracerLength: 20,
    recoil: 3.5,
    knockback: 22,
    cryoSlow: 0.45,
  },
  sawblade: {
    id: 'sawblade',
    key: 'S5',
    name: 'Дискомет «Циркуляр»',
    shortName: 'Циркуляр',
    role: 'Стальні диски рикошетять між машинами',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 5',
    uniqueSkill: {
      kind: 'passive',
      name: 'Рикошет леза',
      description: 'Кожне лезо відскакує ще в +3 цілі поруч',
      color: '#e5e7eb',
    },
    magSize: 16,
    reloadTime: 1.55,
    baseDamage: 34,
    baseFireRate: 4.5,
    projectileSpeed: 760,
    pellets: 1,
    spreadRad: 0.04,
    pierce: 2,
    splashRadius: 0,
    color: '#e5e7eb',
    tracerLength: 16,
    recoil: 6,
    knockback: 45,
    ricochetBonus: 3,
  },
  tesla: {
    id: 'tesla',
    key: 'S7',
    name: 'Випромінювач «Тесла-Котушка»',
    shortName: 'Тесла',
    role: 'Блискавка перестрибує на сусідніх ворогів',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 7',
    uniqueSkill: {
      kind: 'passive',
      name: 'Ланцюгова дуга',
      description: 'Розряд автоматично б’є ще по 2 сусідніх машинах',
      color: '#818cf8',
    },
    magSize: 22,
    reloadTime: 1.45,
    baseDamage: 28,
    baseFireRate: 6.0,
    projectileSpeed: 1180,
    pellets: 1,
    spreadRad: 0.03,
    pierce: 1,
    splashRadius: 0,
    color: '#818cf8',
    tracerLength: 28,
    recoil: 4,
    knockback: 30,
    chainLightning: 2,
  },
  mortar_mg: {
    id: 'mortar_mg',
    key: 'S9',
    name: 'Автоміномет «Град-Міні»',
    shortName: 'Град-Міні',
    role: 'Швидка черга важких вибухових снарядів',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 9',
    uniqueSkill: {
      kind: 'passive',
      name: 'Осколковий дощ',
      description: 'Широка зона ураження 92px з підпалом уламками',
      color: '#fb923c',
    },
    magSize: 12,
    reloadTime: 1.85,
    baseDamage: 52,
    baseFireRate: 2.9,
    projectileSpeed: 720,
    pellets: 1,
    spreadRad: 0.1,
    pierce: 1,
    splashRadius: 92,
    color: '#fb923c',
    tracerLength: 18,
    recoil: 9.5,
    knockback: 90,
    burnDps: 18,
  },
  laser: {
    id: 'laser',
    key: 'S11',
    name: 'Промінь-гармата «Промінь-S»',
    shortName: 'Промінь-S',
    role: 'Надшвидкий пробивний лазер із пропаленням',
    cost: 0,
    unlockSource: 'story',
    unlockHint: 'Сюжет: рівень 11',
    uniqueSkill: {
      kind: 'passive',
      name: 'Пропалювання',
      description: 'Пробиває 6 ворогів, ігнорує щити і сильно підпалює',
      color: '#facc15',
    },
    magSize: 30,
    reloadTime: 1.45,
    baseDamage: 32,
    baseFireRate: 9.5,
    projectileSpeed: 1750,
    pellets: 1,
    spreadRad: 0.01,
    pierce: 6,
    splashRadius: 0,
    color: '#facc15',
    tracerLength: 60,
    recoil: 3,
    knockback: 20,
    burnDps: 28,
    ignoreShield: true,
  },

  // === ACHIEVEMENT-EXCLUSIVE WEAPONS ===
  vortex: {
    id: 'vortex',
    key: 'A1',
    name: 'Сингулярність «Вихор»',
    shortName: 'Вихор',
    role: 'Граві-сфери затягують ворогів у центр вибуху',
    cost: 0,
    unlockSource: 'achievement',
    unlockHint: 'Досягнення: 3 дуелі (Тяжк.+)',
    uniqueSkill: {
      kind: 'passive',
      name: 'Граві-стягнення',
      description: 'Вибух притягує сусідні машини у радіусі 140px',
      color: '#a855f7',
    },
    magSize: 10,
    reloadTime: 1.65,
    baseDamage: 58,
    baseFireRate: 3.1,
    projectileSpeed: 760,
    pellets: 1,
    spreadRad: 0.025,
    pierce: 1,
    splashRadius: 96,
    color: '#a855f7',
    tracerLength: 20,
    recoil: 8,
    knockback: -25,
    gravityPull: 140,
  },
  omega: {
    id: 'omega',
    key: 'A2',
    name: 'Комплекс «Омега-Джавелін»',
    shortName: 'Омега',
    role: 'Подвійні самонавідні супер-ракети',
    cost: 0,
    unlockSource: 'achievement',
    unlockHint: 'Досягнення: 12/12 сюжету',
    uniqueSkill: {
      kind: 'passive',
      name: 'Екзекуція',
      description: '+50% шкоди по босах і ворогах із бронею <35%',
      color: '#f59e0b',
    },
    magSize: 14,
    reloadTime: 1.55,
    baseDamage: 52,
    baseFireRate: 3.8,
    projectileSpeed: 680,
    pellets: 2,
    spreadRad: 0.18,
    pierce: 1,
    splashRadius: 72,
    color: '#f59e0b',
    tracerLength: 20,
    recoil: 7,
    knockback: 75,
    homing: true,
    twinBarrel: true,
    executeBonus: 0.5,
  },
  ...EXTRA_WEAPONS,
  ...EXTRA_EXCLUSIVE_WEAPONS,
};

// Apply global economy balance: 1.5× shop prices & 0.75× base credit rewards (1.5× earnings boost)
for (const ch of STORY_CHAPTERS) {
  ch.rewardCredits = Math.max(1, Math.round(ch.rewardCredits * CREDIT_REWARD_MULT));
}
for (const ach of ACHIEVEMENTS) {
  if (ach.rewardCredits > 0) {
    ach.rewardCredits = Math.max(1, Math.round(ach.rewardCredits * CREDIT_REWARD_MULT));
  }
}
for (const vId of Object.keys(VEHICLES) as VehicleId[]) {
  if (VEHICLES[vId].cost > 0) {
    VEHICLES[vId].cost = Math.round(VEHICLES[vId].cost * PRICE_MULT);
  }
}
for (const wId of Object.keys(WEAPONS) as WeaponId[]) {
  if (WEAPONS[wId].cost > 0) {
    WEAPONS[wId].cost = Math.round(WEAPONS[wId].cost * PRICE_MULT);
  }
}

export const SKILL_ORDER = ['nitro', 'emp', 'missiles', 'overdrive'] as const;

export const SKILLS: Record<'nitro' | 'emp' | 'missiles' | 'overdrive', SkillDef> = {
  nitro: {
    id: 'nitro',
    key: 'Shift',
    keyLabel: 'Shift',
    name: 'Нітро-таран',
    description: 'Ривок, невразливість і таранний удар',
    baseCooldown: 6.5,
    color: '#f97316',
  },
  emp: {
    id: 'emp',
    key: 'KeyQ',
    keyLabel: 'Q',
    name: 'ЕМІ-хвиля',
    description: 'Знищує кулі, знімає щити і глушить ворогів',
    baseCooldown: 10.5,
    color: '#38bdf8',
  },
  missiles: {
    id: 'missiles',
    key: 'KeyE',
    keyLabel: 'E',
    name: 'Залп ракет',
    description: 'Самонавідні ракети по найнебезпечніших цілях',
    baseCooldown: 9.0,
    color: '#ef4444',
  },
  overdrive: {
    id: 'overdrive',
    key: 'KeyR',
    keyLabel: 'R',
    name: 'Форсаж турелі',
    description: 'Подвійна скорострільність, авто-перезарядка і ремонт',
    baseCooldown: 15.0,
    color: '#10b981',
  },
};

export interface UpgradeStateContext {
  level: number;
  unlockedWeapons: Set<WeaponId>;
  weaponLevels: Record<WeaponId, number>;
  tiers: Record<string, number>;
}

interface InternalUpgradeDef {
  id: string;
  category: UpgradeChoice['category'];
  categoryLabel: string;
  title: string;
  effectText: string;
  maxTier: number;
  accentColor: string;
  iconKey: string;
  weaponId?: WeaponId;
  skillId?: 'nitro' | 'emp' | 'missiles' | 'overdrive';
  weight: number;
  condition?: (ctx: UpgradeStateContext) => boolean;
}

const UPGRADE_POOL: InternalUpgradeDef[] = [
  {
    id: 'wpn_dshk_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Посилений ДШК-12',
    effectText: '+24% шкоди і +1 пробиття броні для ДШК-12',
    maxTier: 5,
    accentColor: '#fbbf24',
    iconKey: 'dshk',
    weaponId: 'dshk',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('dshk'),
  },
  {
    id: 'wpn_shotgun_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Розширений «Буревій»',
    effectText: '+2 дробини в залпі та +18% шкоди',
    maxTier: 5,
    accentColor: '#fb923c',
    iconKey: 'shotgun',
    weaponId: 'shotgun',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('shotgun'),
  },
  {
    id: 'wpn_vulcan_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Охолодження «Вулкана»',
    effectText: '+22% скорострільності та +20% шкоди кулі',
    maxTier: 5,
    accentColor: '#fde047',
    iconKey: 'vulcan',
    weaponId: 'vulcan',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('vulcan'),
  },
  {
    id: 'wpn_railgun_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Котушки «Блискавки»',
    effectText: '+28% шкоди та +2 наскрізних пробиття',
    maxTier: 5,
    accentColor: '#38bdf8',
    iconKey: 'railgun',
    weaponId: 'railgun',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('railgun'),
  },
  {
    id: 'wpn_plasma_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Перегрів «Імпульсу»',
    effectText: '+24% радіус вибуху і +25% шкоди від вогню',
    maxTier: 5,
    accentColor: '#f43f5e',
    iconKey: 'plasma',
    weaponId: 'plasma',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('plasma'),
  },
  {
    id: 'wpn_viper_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Отрута «Змія»',
    effectText: '+22% шкоди і +30% кислотного горіння',
    maxTier: 5,
    accentColor: '#4ade80',
    iconKey: 'viper',
    weaponId: 'viper',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('viper'),
  },
  {
    id: 'wpn_flak_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Шрапнель «Стріли»',
    effectText: '+20% радіус вибуху і +22% шкоди',
    maxTier: 5,
    accentColor: '#eab308',
    iconKey: 'flak',
    weaponId: 'flak',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('flak'),
  },
  {
    id: 'wpn_hydra_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Рой «Гідри»',
    effectText: '+1 ракета в залпі та +18% шкоди вибуху',
    maxTier: 5,
    accentColor: '#fb7185',
    iconKey: 'hydra',
    weaponId: 'hydra',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('hydra'),
  },
  {
    id: 'wpn_solar_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Напалм «Сонця»',
    effectText: '+1 струмінь вогню і +30% шкоди від горіння',
    maxTier: 5,
    accentColor: '#f97316',
    iconKey: 'solar',
    weaponId: 'solar',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('solar'),
  },
  {
    id: 'wpn_thunder_up',
    category: 'weapon_upgrade',
    categoryLabel: 'Поліпшення зброї',
    title: 'Резонанс «Грому-М2»',
    effectText: '+26% шкоди, +1 пробиття і ширший розряд',
    maxTier: 5,
    accentColor: '#a78bfa',
    iconKey: 'thunder',
    weaponId: 'thunder',
    weight: 10,
    condition: (c) => c.unlockedWeapons.has('thunder'),
  },
  {
    id: 'mod_caliber',
    category: 'weapon_upgrade',
    categoryLabel: 'Модуль турелі',
    title: 'Бронебійні набої',
    effectText: '+16% шкоди для всіх кулеметів',
    maxTier: 6,
    accentColor: '#f59e0b',
    iconKey: 'caliber',
    weight: 12,
  },
  {
    id: 'mod_firerate',
    category: 'weapon_upgrade',
    categoryLabel: 'Модуль турелі',
    title: 'Швидкострільний затвор',
    effectText: '+14% швидкості стрільби для всієї зброї',
    maxTier: 5,
    accentColor: '#f59e0b',
    iconKey: 'firerate',
    weight: 12,
  },
  {
    id: 'mod_loader',
    category: 'weapon_upgrade',
    categoryLabel: 'Модуль турелі',
    title: 'Швидкий магазин',
    effectText: '-20% часу перезарядки і +20% розмір магазину',
    maxTier: 4,
    accentColor: '#38bdf8',
    iconKey: 'firerate',
    weight: 10,
  },
  {
    id: 'mod_ricochet',
    category: 'weapon_upgrade',
    categoryLabel: 'Модуль турелі',
    title: 'Рикошетні кулі',
    effectText: 'Снаряди відскакують ще в +1 найближчого ворога',
    maxTier: 3,
    accentColor: '#eab308',
    iconKey: 'ricochet',
    weight: 7,
  },
  {
    id: 'mod_stabilizer',
    category: 'weapon_upgrade',
    categoryLabel: 'Модуль турелі',
    title: 'Гіростабілізатор',
    effectText: 'Зменшує розкид на 22% і додає +1 пробиття',
    maxTier: 3,
    accentColor: '#fbbf24',
    iconKey: 'stabilizer',
    weight: 8,
  },
  {
    id: 'veh_armor',
    category: 'vehicle',
    categoryLabel: 'Корпус і ходова',
    title: 'Композитна броня',
    effectText: '+35 до макс. броні та миттєвий ремонт 35 HP',
    maxTier: 6,
    accentColor: '#10b981',
    iconKey: 'armor',
    weight: 11,
  },
  {
    id: 'veh_regen',
    category: 'vehicle',
    categoryLabel: 'Корпус і ходова',
    title: 'Авто-зварювальник',
    effectText: '+2.2 HP відновлення броні щосекунди',
    maxTier: 4,
    accentColor: '#10b981',
    iconKey: 'regen',
    weight: 8,
  },
  {
    id: 'veh_engine',
    category: 'vehicle',
    categoryLabel: 'Корпус і ходова',
    title: 'Форсований двигун',
    effectText: '+14% маневреність і -12% перезарядка Нітро',
    maxTier: 4,
    accentColor: '#f97316',
    iconKey: 'engine',
    weight: 9,
  },
  {
    id: 'veh_magnet',
    category: 'vehicle',
    categoryLabel: 'Корпус і ходова',
    title: 'Магніт брухту',
    effectText: '+45% радіус збору досвіду, монет та аптечок',
    maxTier: 4,
    accentColor: '#38bdf8',
    iconKey: 'magnet',
    weight: 8,
  },
  {
    id: 'veh_spikes',
    category: 'vehicle',
    categoryLabel: 'Корпус і ходова',
    title: 'Шипований відбійник',
    effectText: '+60% шкоди від тарану та вогняний слід Нітро',
    maxTier: 3,
    accentColor: '#ef4444',
    iconKey: 'spikes',
    weight: 7,
  },
  {
    id: 'sk_emp',
    category: 'skill',
    categoryLabel: 'Активна навичка',
    title: 'Потужний ЕМІ',
    effectText: '+32% радіус хвилі, +35 шкоди, -15% перезарядка',
    maxTier: 4,
    accentColor: '#38bdf8',
    iconKey: 'emp',
    skillId: 'emp',
    weight: 9,
  },
  {
    id: 'sk_missiles',
    category: 'skill',
    categoryLabel: 'Активна навичка',
    title: 'Касетний залп',
    effectText: '+2 самонавідні ракети та +25% шкоди вибуху',
    maxTier: 4,
    accentColor: '#ef4444',
    iconKey: 'missiles',
    skillId: 'missiles',
    weight: 10,
  },
  {
    id: 'sk_overdrive',
    category: 'skill',
    categoryLabel: 'Активна навичка',
    title: 'Довгий форсаж',
    effectText: '+2 сек дії Форсажу і +15 HP додаткового ремонту',
    maxTier: 4,
    accentColor: '#10b981',
    iconKey: 'overdrive',
    skillId: 'overdrive',
    weight: 8,
  },
  {
    id: 'sk_nitro',
    category: 'skill',
    categoryLabel: 'Активна навичка',
    title: 'Подвійний Нітро',
    effectText: '-20% перезарядка Нітро-тарану і довгий ривок',
    maxTier: 4,
    accentColor: '#f97316',
    iconKey: 'nitro',
    skillId: 'nitro',
    weight: 8,
  },
  {
    id: 'drone_wingman',
    category: 'drone',
    categoryLabel: 'Підтримка',
    title: 'Бойовий дрон',
    effectText: 'Додає +1 літаючий дрон із авто-кулеметом',
    maxTier: 3,
    accentColor: '#38bdf8',
    iconKey: 'drone',
    weight: 9,
  },
];

export function rollLevelUpChoices(ctx: UpgradeStateContext, count = 3): UpgradeChoice[] {
  const picked: UpgradeChoice[] = [];
  const usedIds = new Set<string>();

  const dynamicWeaponUpgrades: InternalUpgradeDef[] = [];
  const staticWeaponIds = new Set(UPGRADE_POOL.map((u) => u.weaponId).filter(Boolean));
  for (const wId of ctx.unlockedWeapons) {
    if (staticWeaponIds.has(wId)) continue;
    const w = WEAPONS[wId];
    if (!w) continue;
    dynamicWeaponUpgrades.push({
      id: `wpn_${wId}_up`,
      category: 'weapon_upgrade',
      categoryLabel: 'Поліпшення зброї',
      title: `Апгрейд «${w.shortName}»`,
      effectText: `+22% шкоди, +8% швидкості стрільби та підсилення параметрів`,
      maxTier: 5,
      accentColor: w.color,
      iconKey: w.id,
      weaponId: w.id,
      weight: 10,
    });
  }

  const candidates = [...UPGRADE_POOL, ...dynamicWeaponUpgrades].filter((item) => {
    const current = ctx.tiers[item.id] ?? 0;
    if (current >= item.maxTier) return false;
    if (item.condition && !item.condition(ctx)) return false;
    return true;
  });

  while (picked.length < count && candidates.length > 0) {
    const available = candidates.filter((c) => !usedIds.has(c.id));
    if (available.length === 0) break;

    const totalWeight = available.reduce((sum, item) => sum + item.weight, 0);
    let r = Math.random() * totalWeight;
    let chosen = available[0];
    for (const item of available) {
      r -= item.weight;
      if (r <= 0) {
        chosen = item;
        break;
      }
    }

    usedIds.add(chosen.id);
    const currentTier = ctx.tiers[chosen.id] ?? 0;
    picked.push({
      id: chosen.id,
      category: chosen.category,
      categoryLabel: chosen.categoryLabel,
      title: chosen.title,
      effectText: chosen.effectText,
      currentTier,
      maxTier: chosen.maxTier,
      accentColor: chosen.accentColor,
      weaponId: chosen.weaponId,
      skillId: chosen.skillId,
      iconKey: chosen.iconKey,
    });
  }

  while (picked.length < count) {
    picked.push({
      id: 'fallback_repair',
      category: 'vehicle',
      categoryLabel: 'Польовий ремонт',
      title: 'Повне відновлення',
      effectText: 'Ремонтує +50% броні та дає +250 очок',
      currentTier: 0,
      maxTier: 1,
      accentColor: '#10b981',
      iconKey: 'armor',
    });
    break;
  }

  return picked;
}
