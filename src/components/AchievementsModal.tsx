import { useMemo, useState } from 'react';
import { Check, Lock, Search, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS, getAchievementProgress, VEHICLES, WEAPONS } from '../game/catalog';
import type { AchievementTier, HudSnapshot } from '../game/types';

interface AchievementsModalProps {
  hud: HudSnapshot;
  onClose: () => void;
}

export function AchievementsModal({ hud, onClose }: AchievementsModalProps) {
  const [filter, setFilter] = useState<'all' | AchievementTier>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'done' | 'todo'>('all');
  const [query, setQuery] = useState('');

  const unlockedSet = useMemo(() => new Set(hud.unlockedAchievements), [hud.unlockedAchievements]);
  const unlockedCount = unlockedSet.size;
  const overallPct = Math.min(100, (unlockedCount / Math.max(1, ACHIEVEMENTS.length)) * 100);

  const counts = useMemo(() => {
    const easy = ACHIEVEMENTS.filter((a) => a.tier === 'easy').length;
    const medium = ACHIEVEMENTS.filter((a) => a.tier === 'medium').length;
    const hard = ACHIEVEMENTS.filter((a) => a.tier === 'hard').length;
    return { easy, medium, hard };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ACHIEVEMENTS.filter((a) => {
      if (filter !== 'all' && a.tier !== filter) return false;
      const done = unlockedSet.has(a.id);
      if (statusFilter === 'done' && !done) return false;
      if (statusFilter === 'todo' && done) return false;
      if (q && !a.title.toLowerCase().includes(q) && !a.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [filter, statusFilter, query, unlockedSet]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0f1215]/82 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl border border-[#3a4048] bg-[#1a1e22] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#2d333a] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[#252c34] border border-[#f59e0b]/40 flex items-center justify-center text-[#fbbf24] shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f4f6f8] leading-tight">
                  Досягнення
                </h2>
                <span className="font-mono text-sm font-semibold text-[#fbbf24] tabular-nums shrink-0">
                  {unlockedCount}/{ACHIEVEMENTS.length} ({Math.round(overallPct)}%)
                </span>
              </div>
              <div className="mt-1.5 h-1.5 rounded bg-[#14171b] overflow-hidden max-w-md">
                <div
                  className="h-full bg-[#f59e0b] transition-all duration-200"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-[#343b43] bg-[#21262c] text-[#b9c1ca] hover:text-white hover:border-[#4b5563] flex items-center justify-center transition-colors shrink-0"
            aria-label="Закрити"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filters & Search */}
        <div className="px-5 py-3 border-b border-[#2d333a] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: `Усі (${ACHIEVEMENTS.length})` },
                { id: 'easy', label: `Легкі (${counts.easy})` },
                { id: 'medium', label: `Середні (${counts.medium})` },
                { id: 'hard', label: `Важкі (${counts.hard})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                  filter === tab.id
                    ? 'bg-[#2a3139] text-[#fbbf24] border border-[#f59e0b]/60'
                    : 'bg-[#15181c] text-[#9ca3af] border border-[#2d333a] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'done' | 'todo')}
              aria-label="Фільтр статусу"
              className="h-8 px-2.5 rounded-lg border border-[#2d333a] bg-[#15181c] text-xs text-[#e5e7eb] focus:outline-none focus:border-[#f59e0b]"
            >
              <option value="all">Будь-який статус</option>
              <option value="done">Виконані ({unlockedCount})</option>
              <option value="todo">Невиконані ({ACHIEVEMENTS.length - unlockedCount})</option>
            </select>
            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-[#6b7280] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Пошук..."
                className="w-full h-8 pl-8 pr-3 rounded-lg border border-[#2d333a] bg-[#15181c] text-xs text-[#f4f6f8] placeholder-[#6b7280] focus:outline-none focus:border-[#f59e0b]"
              />
            </div>
          </div>
        </div>

        {/* List */}
        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filtered.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-[#9ca3af]">
              Нічого не знайдено за вибраними фільтрами.
            </div>
          ) : (
            filtered.map((ach) => {
              const done = unlockedSet.has(ach.id);
              const rawProg = getAchievementProgress(ach, hud.achievementStats);
              const prog = Math.min(ach.goal, Math.floor(rawProg));
              const pct = Math.min(100, (prog / Math.max(1, ach.goal)) * 100);
              const vehUnlock = ach.unlockVehicleId ? VEHICLES[ach.unlockVehicleId] : null;
              const wpnUnlock = ach.unlockWeaponId ? WEAPONS[ach.unlockWeaponId] : null;

              return (
                <div
                  key={ach.id}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                    done
                      ? 'bg-[#17241f] border-[#1f4d3b]'
                      : 'bg-[#1f242a] border-[#313840]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-medium" style={{ color: ach.accentColor }}>
                          {ach.tierLabel}
                        </div>
                        <div className="font-display text-base font-bold text-[#f4f6f8] leading-tight mt-0.5 truncate">
                          {ach.title}
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 border ${
                          done
                            ? 'bg-[#10b981]/20 border-[#10b981] text-[#34d399]'
                            : 'bg-[#15181c] border-[#2d333a] text-[#6b7280]'
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : <Lock className="w-3 h-3" />}
                      </div>
                    </div>
                    <p className="text-[11.5px] text-[#aeb6bf] leading-snug">{ach.description}</p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10.5px] tabular-nums">
                        <span className={done ? 'text-[#34d399] font-medium' : 'text-[#9ca3af]'}>
                          {done ? 'Виконано' : 'Прогрес'}
                        </span>
                        <span className="font-mono text-[#e5e7eb]">
                          {prog}/{ach.goal}
                        </span>
                      </div>
                      <div className="h-1.5 rounded bg-[#14171b] overflow-hidden">
                        <div
                          className="h-full transition-all duration-200"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: done ? '#10b981' : ach.accentColor,
                          }}
                        />
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-[#2d333a]/80 flex flex-wrap items-center justify-between gap-1.5 text-[11px] tabular-nums">
                      {ach.rewardCredits > 0 ? (
                        <span className="font-mono text-[#34d399] font-semibold">
                          +{ach.rewardCredits} кр.
                        </span>
                      ) : (
                        <span className="text-[#9ca3af]">Ексклюзив</span>
                      )}
                      {vehUnlock && (
                        <span className="text-[#facc15] font-medium truncate">
                          {vehUnlock.name}
                        </span>
                      )}
                      {wpnUnlock && (
                        <span className="text-[#c084fc] font-medium truncate">
                          {wpnUnlock.shortName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
