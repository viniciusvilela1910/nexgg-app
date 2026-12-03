import {useEffect} from 'react';
import {Award, Flag, Heart, History, Users, X} from 'lucide-react';
import {EsportsOrg, ProPlayer} from '../types';
import {OrgEmblem} from './OrgEmblem';

interface OrgDetailModalProps {
  org: EsportsOrg | null;
  players: ProPlayer[];
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (orgId: string) => void;
  onSelectPlayer: (playerId: string) => void;
}

export function OrgDetailModal({
  org,
  players,
  isFavorite,
  onClose,
  onToggleFavorite,
  onSelectPlayer,
}: OrgDetailModalProps) {
  useEffect(() => {
    if (!org) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [org, onClose]);

  if (!org) return null;

  const roster = players.filter(
    (p) => p.currentTeamId === org.id || org.currentRosterIds.includes(p.id)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="org-detail-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#0B0B14] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-3.5 sm:px-6">
          <span className="text-xs font-medium text-[#C77DFF]">
            Organização Esports · {org.country}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar página da equipe"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/4 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121222] p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <OrgEmblem org={org} size="lg" />
              <div>
                <h2
                  id="org-detail-title"
                  className="font-display text-2xl font-extrabold text-white"
                >
                  {org.name}
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Flag className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                    {org.country}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{org.games.join(', ')}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(org.id)}
              className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                isFavorite
                  ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                  : 'border-white/12 bg-[#18182C] text-slate-200 hover:border-white/30'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              <span>{isFavorite ? 'Equipe Favoritada' : 'Favoritar Equipe'}</span>
            </button>
          </div>

          <section className="rounded-2xl border border-white/8 bg-[#121222] p-4">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
              <History className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
              <span>Histórico da Organização</span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {org.historySummary}
            </p>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-white">
              <Users className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
              <span>Elenco Registrado ({roster.length})</span>
            </h3>
            {roster.length === 0 ? (
              <p className="rounded-2xl border border-white/8 bg-[#121222] p-4 text-xs text-slate-400">
                Nenhum jogador vinculado ao elenco atual desta organização.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {roster.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectPlayer(p.id);
                    }}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#121222] p-3.5 text-left transition-colors hover:border-[#9D4EDD]/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-white">
                        {p.nickname}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {p.fullName} · {p.gameTitle} ({p.role})
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#C77DFF] tabular-nums">
                      {p.rankingPoints} pts
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-white/8 bg-[#121222] p-4">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <Award className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
                <span>Conquistas Principais</span>
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-300">
                {org.achievements.map((ach) => (
                  <li key={ach} className="border-b border-white/6 pb-1.5 last:border-0">
                    {ach}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/8 bg-[#121222] p-4">
              <h3 className="font-display text-sm font-bold text-white">
                Ex-Jogadores Notáveis
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-300">
                {org.formerPlayers.length === 0 ? (
                  <li className="text-slate-400">Sem registros anteriores.</li>
                ) : (
                  org.formerPlayers.map((fp) => (
                    <li key={fp} className="border-b border-white/6 pb-1.5 last:border-0">
                      {fp}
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
