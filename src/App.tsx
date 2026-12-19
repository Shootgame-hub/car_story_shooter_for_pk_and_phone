import { useEffect, useRef, useState } from 'react';
import { AchievementsModal } from './components/AchievementsModal';
import { DeviceSelectModal } from './components/DeviceSelectModal';
import { Hud } from './components/Hud';
import { LevelUpModal } from './components/LevelUpModal';
import { GameOverModal, PauseModal, VictoryModal } from './components/Overlays';
import { StoryBriefingOverlay } from './components/StoryDialogue';
import { TitleScreen } from './components/TitleScreen';
import { STORY_CHAPTERS } from './game/catalog';
import { ConvoyEngine } from './game/engine';
import type {
  DeviceMode,
  GameDifficulty,
  GameMode,
  HudSnapshot,
  PermanentStatId,
  SkillId,
  WeaponId,
} from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ConvoyEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [showAchievements, setShowAchievements] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new ConvoyEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleStart = () => engineRef.current?.startNewGame();
  const handleNextChapter = () => engineRef.current?.startNextStoryChapter();
  const handlePause = () => engineRef.current?.togglePause();
  const handleMenu = () => engineRef.current?.returnToTitle();
  const handleMute = () => engineRef.current?.toggleMute();
  const handleAutoFire = () => engineRef.current?.toggleAutoFire();
  const handleSetDeviceMode = (mode: DeviceMode) => engineRef.current?.setDeviceMode(mode);
  const handleTouchMoveVector = (dx: number, dy: number) =>
    engineRef.current?.setTouchMoveVector(dx, dy);
  const handleTouchFiring = (active: boolean) => engineRef.current?.setTouchFiring(active);
  const handleSelectMode = (mode: GameMode) => engineRef.current?.selectMode(mode);
  const handleSelectDifficulty = (diff: GameDifficulty) => engineRef.current?.selectDifficulty(diff);
  const handleSelectStoryChapter = (chapterId: number) => engineRef.current?.selectStoryChapter(chapterId);
  const handleSelectWeapon = (id: WeaponId) => engineRef.current?.selectWeapon(id);
  const handleSelectStartWeapon = (id: WeaponId) => engineRef.current?.selectStartWeapon(id);
  const handleBuyWeapon = (id: WeaponId) => engineRef.current?.buyWeapon(id);
  const handleSelectVehicle = (id: HudSnapshot['selectedVehicle']) => engineRef.current?.selectVehicle(id);
  const handleBuyVehicle = (id: HudSnapshot['selectedVehicle']) => engineRef.current?.buyVehicle(id);
  const handleUpgradeStat = (id: PermanentStatId) => engineRef.current?.upgradePermanentStat(id);
  const handleUpgradeVehicle = (id: HudSnapshot['selectedVehicle']) => engineRef.current?.upgradeVehicle(id);
  const handleUpgradeWeapon = (id: WeaponId) => engineRef.current?.upgradeWeapon(id);
  const handleBuyShopSkill = (id: string) => engineRef.current?.buyShopSkill(id);
  const handleTriggerSkill = (id: SkillId) => engineRef.current?.triggerSkill(id);
  const handleTriggerUniqueSkill = () => engineRef.current?.triggerUniqueSkill();
  const handleReloadWeapon = () => engineRef.current?.reloadWeapon();
  const handlePickUpgrade = (choiceId: string) => engineRef.current?.applyUpgrade(choiceId);
  const handleAdvanceBriefing = () => engineRef.current?.advanceBriefing();
  const handleSkipBriefing = () => engineRef.current?.skipBriefing();
  const handleResetProgress = () => {
    setShowAchievements(false);
    engineRef.current?.resetAllProgress();
  };

  const isPlaying = hud?.gameState === 'PLAYING' && !hud?.briefingActive;
  const hideCursor = isPlaying && hud?.deviceMode !== 'phone';
  const activeStoryChapter = hud
    ? STORY_CHAPTERS.find((c) => c.id === hud.storyChapter) ?? STORY_CHAPTERS[0]
    : STORY_CHAPTERS[0];

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#16191d] select-none">
      <canvas
        ref={canvasRef}
        className={`block h-full w-full touch-none ${hideCursor ? 'cursor-none' : 'cursor-default'}`}
      />

      {hud && hud.gameState !== 'TITLE_MENU' && (
        <Hud
          hud={hud}
          onSelectWeapon={handleSelectWeapon}
          onTriggerSkill={handleTriggerSkill}
          onTriggerUniqueSkill={handleTriggerUniqueSkill}
          onReloadWeapon={handleReloadWeapon}
          onTogglePause={handlePause}
          onToggleMute={handleMute}
          onToggleAutoFire={handleAutoFire}
          onTouchMoveVector={handleTouchMoveVector}
          onTouchFiring={handleTouchFiring}
        />
      )}

      {hud && hud.gameState === 'TITLE_MENU' && (
        <TitleScreen
          hud={hud}
          onStart={handleStart}
          onSelectMode={handleSelectMode}
          onSelectDifficulty={handleSelectDifficulty}
          onSelectStoryChapter={handleSelectStoryChapter}
          onSelectVehicle={handleSelectVehicle}
          onBuyVehicle={handleBuyVehicle}
          onSelectStartWeapon={handleSelectStartWeapon}
          onBuyWeapon={handleBuyWeapon}
          onUpgradeStat={handleUpgradeStat}
          onUpgradeVehicle={handleUpgradeVehicle}
          onUpgradeWeapon={handleUpgradeWeapon}
          onBuyShopSkill={handleBuyShopSkill}
          onToggleMute={handleMute}
          onOpenAchievements={() => setShowAchievements(true)}
          onResetProgress={handleResetProgress}
          onSetDeviceMode={handleSetDeviceMode}
        />
      )}

      {hud && hud.deviceMode === null && (
        <DeviceSelectModal onSelect={handleSetDeviceMode} />
      )}

      {hud && showAchievements && (
        <AchievementsModal hud={hud} onClose={() => setShowAchievements(false)} />
      )}

      {hud && hud.gameState === 'LEVEL_UP' && (
        <LevelUpModal
          level={hud.level}
          choices={hud.levelUpChoices}
          deviceMode={hud.deviceMode}
          onPick={handlePickUpgrade}
        />
      )}

      {hud && hud.gameState === 'PAUSED' && (
        <PauseModal
          hud={hud}
          onResume={handlePause}
          onRestart={handleStart}
          onMenu={handleMenu}
          onSetDeviceMode={handleSetDeviceMode}
        />
      )}

      {hud && hud.gameState === 'VICTORY' && (
        <VictoryModal
          hud={hud}
          onNextChapter={handleNextChapter}
          onRestart={handleStart}
          onMenu={handleMenu}
        />
      )}

      {hud && hud.gameState === 'GAME_OVER' && (
        <GameOverModal hud={hud} onRestart={handleStart} onMenu={handleMenu} />
      )}

      {hud && hud.gameState === 'PLAYING' && hud.briefingActive && hud.briefingLines.length > 0 && (
        <StoryBriefingOverlay
          chapterNumber={hud.story?.chapterNumber ?? activeStoryChapter.chapterNumber}
          levelInChapter={hud.story?.levelInChapter ?? activeStoryChapter.levelInChapter}
          title={hud.story?.title ?? activeStoryChapter.title}
          location={hud.story?.location ?? activeStoryChapter.location}
          lines={hud.briefingLines}
          index={hud.briefingIndex}
          isMiniBoss={activeStoryChapter.isMiniBoss}
          isChapterBoss={activeStoryChapter.isChapterBoss}
          onAdvance={handleAdvanceBriefing}
          onSkip={handleSkipBriefing}
        />
      )}
    </main>
  );
}
