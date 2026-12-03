import {useEffect} from 'react';
import {
  Award,
  BarChart3,
  Building2,
  Flag,
  Gamepad2,
  Heart,
  History,
  X,
} from 'lucide-react';
import {EsportsOrg, ProPlayer} from '../types';

interface PlayerDetailModalProps {
  player: ProPlayer | null;
  orgs: EsportsOrg[];
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (playerId: string) => void;
  onSelectOrg: (orgId: string) => void;
  onComparePlayer: (playerId: string) => void;
}

export function PlayerDetailModal({
  player,
  orgs,
  isFavorite,
  onClose,
  onToggleFavorite,
  onSelectOrg,
  onComparePlayer,
}: PlayerDetailModalProps) {
  useEffect(() => {
    if (!player) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [player, onClose]);

  if (!player) return null;

  const currentOrg = player.currentTeamId
    ? orgs.find((o) => o.id === player.currentTeamId)
    : undefined;

  const matchesStat = player.stats.find((s) => s.key === 'matches');
  const winsStat = player.stats.find((s) => s.key === 'wins');
  const winRate =
    matchesStat && winsStat && matchesStat.value > 0
      ? Math.round((winsStat.value / matchesStat.value) * 100)
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-detail-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#0B0B14] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2 text-xs font-medium text-[#C77DFF]">
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            <span>Perfil de Jogador · {player.gameTitle}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar perfil do jogador"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/4 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Header Summary */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121222] p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#9D4EDD]/45 bg-[#9D4EDD]/20 font-display text-xl font-extrabold text-white">
                {player.nickname.slice(0, 3).toUpperCase()}
              </div>
              <div>
                <h2
                  id="player-detail-title"
                  className="font-display text-2xl font-extrabold text-white"
                >
                  {player.nickname}
                </h2>
                <p className="text-sm text-slate-300">{player.fullName}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Flag className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                    {player.country}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{player.role}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {player.rankingPoints} pts
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(player.id)}
                className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                  isFavorite
                    ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                    : 'border-white/12 bg-[#18182C] text-slate-200 hover:border-white/30'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                <span>{isFavorite ? 'Favoritado' : 'Favoritar'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onComparePlayer(player.id);
                }}
                className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-4 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Comparar</span>
              </button>
            </div>
          </div>

          {/* Current Team */}
          <div className="rounded-2xl border border-white/8 bg-[#121222] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Building2 className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                  <span>Equipe Atual</span>
                </p>
                <p className="mt-1 font-display text-base font-bold text-white">
                  {player.currentTeamName}
                </p>
              </div>
              {currentOrg && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectOrg(currentOrg.id);
                  }}
                  className="min-h-[40px] rounded-xl border border-[#9D4EDD]/40 bg-[#9D4EDD]/15 px-3.5 text-xs font-semibold text-[#E0AAFF] hover:bg-[#9D4EDD]/25"
                >
                  Ver página da equipe
                </button>
              )}
            </div>
          </div>

          {/* Game-specific stats */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">
                Estatísticas em {player.gameTitle}
              </h3>
              {winRate !== null && (
                <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                  Aproveitamento: {winRate}%
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {player.stats.map((stat) => (
                <div
                  key={stat.key}
                  className="rounded-2xl border border-white/8 bg-[#121222] p-3.5"
                >
                  <p className="text-xs text-slate-400">{stat.label}</p>
                  <p className="mt-1.5 font-mono text-xl font-bold text-white tabular-nums">
                    {stat.value.toLocaleString('pt-BR')}
                    {stat.unit ? ` ${stat.unit}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Team History & Titles */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-white/8 bg-[#121222] p-4">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <History className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
                <span>Histórico de Equipes</span>
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-300">
                {player.teamHistory.map((item) => (
                  <li key={item} className="border-b border-white/6 pb-1.5 last:border-0">
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/8 bg-[#121222] p-4">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <Award className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
                <span>Títulos e Prêmios</span>
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-300">
                {player.titles.length === 0 ? (
                  <li className="text-slate-400">Nenhum título registrado.</li>
                ) : (
                  player.titles.map((t) => (
                    <li key={t} className="border-b border-white/6 pb-1.5 last:border-0">
                      {t}
                    </li>
                  ))
                )}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
