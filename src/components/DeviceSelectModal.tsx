import { Monitor, Smartphone } from 'lucide-react';
import type { DeviceMode } from '../game/types';

interface DeviceSelectModalProps {
  onSelect: (mode: DeviceMode) => void;
}

export function DeviceSelectModal({ onSelect }: DeviceSelectModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1014]/88 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl border border-[#3a4048] bg-[#1a1e22] p-6 sm:p-8 shadow-2xl space-y-6 my-auto">
        <div className="text-center space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f4f6f8] tracking-tight">
            Оберіть ваш пристрій
          </h1>
          <p className="text-xs sm:text-sm text-[#b9c1ca] max-w-md mx-auto leading-relaxed">
            Гра автоматично налаштує зручне керування та інтерфейс. Змінити режим можна будь-коли у меню або під час паузи.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onSelect('pc')}
            className="group text-left rounded-xl border border-[#343b43] bg-[#21262c] hover:bg-[#272e36] hover:border-[#fbbf24] p-5 flex flex-col justify-between gap-4 min-h-[156px] transition-all focus-visible:outline-none focus-visible:border-[#fbbf24]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#161a1f] border border-[#343b43] group-hover:border-[#fbbf24]/70 flex items-center justify-center text-[#fbbf24] shrink-0">
                <Monitor className="w-5 h-5" />
              </div>
              <span className="font-display text-xl font-bold text-[#f4f6f8] group-hover:text-[#fbbf24] transition-colors flex-1">
                ПК
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#e5e7eb]">
                Клавіатура + Миша
              </div>
              <p className="text-xs text-[#9ca3af] leading-relaxed">
                Рух на WASD / стрілках, ручне прицілювання мишею, вогонь ЛКМ і швидкі клавіші умінь.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelect('phone')}
            className="group text-left rounded-xl border border-[#343b43] bg-[#21262c] hover:bg-[#272e36] hover:border-[#34d399] p-5 flex flex-col justify-between gap-4 min-h-[156px] transition-all focus-visible:outline-none focus-visible:border-[#34d399]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#161a1f] border border-[#343b43] group-hover:border-[#34d399]/70 flex items-center justify-center text-[#34d399] shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <span className="font-display text-xl font-bold text-[#f4f6f8] group-hover:text-[#34d399] transition-colors flex-1">
                Телефон
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#e5e7eb]">
                Сенсорне керування
              </div>
              <p className="text-xs text-[#9ca3af] leading-relaxed">
                Екранний джойстик руху, автоприціл по ворогах, великі сенсорні кнопки вогню, перезарядки та умінь.
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
