import type { DeviceMode, UpgradeChoice } from '../game/types';
import { UpgradeIcon } from './Icons';

interface LevelUpModalProps {
  level: number;
  choices: UpgradeChoice[];
  deviceMode?: DeviceMode | null;
  onPick: (choiceId: string) => void;
}

export function LevelUpModal({ level, choices, deviceMode, onPick }: LevelUpModalProps) {
  const isPhone = deviceMode === 'phone';
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0f1215]/78 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#3c434c] bg-[#1a1e22] p-5 sm:p-8 shadow-2xl space-y-5 my-auto">
        <div className="text-center space-y-1.5">
          <div className="text-xs font-medium text-[#fbbf24]">
            Рівень {level} досягнуто
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f4f6f8]">
            Оберіть покращення
          </h2>
          <p className="text-sm text-[#9ca3af]">
            {isPhone ? 'Натисніть на потрібну картку' : 'Натисніть на картку або клавіші 1, 2, 3'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {choices.map((choice, idx) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => onPick(choice.id)}
              className="group text-left rounded-xl border border-[#343b43] bg-[#21262c] hover:bg-[#272e36] hover:border-[#f59e0b] p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all duration-150 focus-visible:border-[#f59e0b]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium" style={{ color: choice.accentColor }}>
                    {choice.categoryLabel}
                  </span>
                  {!isPhone && (
                    <span className="font-mono text-xs text-[#9ca3af] bg-[#171b1f] px-1.5 py-0.5 rounded border border-[#323840]">
                      {idx + 1}
                    </span>
                  )}
                </div>

                <div className="h-11 w-14 rounded-lg bg-[#181c20] border border-[#2f353c] flex items-center justify-center">
                  <UpgradeIcon iconKey={choice.iconKey} color={choice.accentColor} />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-bold text-[#f4f6f8] group-hover:text-[#fbbf24] transition-colors leading-tight">
                    {choice.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[#c2c9d1]">
                    {choice.effectText}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#2f363e] flex items-center justify-between text-xs text-[#9ca3af] tabular-nums">
                {choice.category === 'weapon_unlock' ? (
                  <span className="text-[#fbbf24] font-medium">Новий ствол</span>
                ) : (
                  <span>
                    Рівень моду: {choice.currentTier} → <strong className="text-[#f4f6f8]">{choice.currentTier + 1}</strong>/{choice.maxTier}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
