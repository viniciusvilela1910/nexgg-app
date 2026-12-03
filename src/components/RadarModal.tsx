import {Calendar, Check, Gamepad2, Radar, Trash2, Trophy, X} from 'lucide-react';
import {AgendaEvent, EsportsCircuit, Game, MainTab} from '../types';

interface RadarModalProps {
  open: boolean;
  onClose: () => void;
  games: Game[];
  radarGameIds: string[];
  radarAgendaIds: string[];
  esportsCircuits: EsportsCircuit[];
  agendaEvents: AgendaEvent[];
  onToggleRadarGame: (gameId: string) => void;
  onToggleRadarAgenda: (eventId: string) => void;
  onOpenGame: (gameId: string) => void;
  onNavigateTab: (tab: MainTab, esportsTitle?: EsportsCircuit['title']) => void;
}

export function RadarModal({
  open,
  onClose,
  games,
  radarGameIds,
  radarAgendaIds,
  esportsCircuits,
  agendaEvents,
  onToggleRadarGame,
  onToggleRadarAgenda,
  onOpenGame,
  onNavigateTab,
}: RadarModalProps) {
  if (!open) return null;

  const trackedGames = games.filter((g) => radarGameIds.includes(g.id));
  const trackedEvents = agendaEvents.filter((e) => radarAgendaIds.includes(e.id));
  const upcomingGames = games.filter((g) => g.isUpcoming);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="radar-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#0D0D18] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#9D4EDD]/20 border border-[#9D4EDD]/40">
              <Radar className="h-5 w-5 text-[#C77DFF]" aria-hidden="true" />
            </span>
            <div>
              <h2 id="radar-modal-title" className="font-display text-lg font-bold text-white">
                NEXGG RADAR
              </h2>
              <p className="text-xs text-slate-400">
                Monitoramento personalizado de lançamentos, jogos e agenda
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar NEXGG Radar"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/4 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Jogos monitorados */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-white">
                Jogos no seu Radar ({trackedGames.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab('jogos');
                }}
                className="text-xs font-medium text-[#C77DFF] hover:underline"
              >
                Explorar catálogo
              </button>
            </div>

            {trackedGames.length === 0 ? (
              <div className="rounded-2xl border border-white/8 bg-[#121222] p-4 text-sm text-slate-400">
                Você ainda não adicionou jogos ao Radar. Abra qualquer jogo ou ative abaixo um dos próximos lançamentos.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {trackedGames.map((game) => (
                  <div
                    key={game.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#121222] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenGame(game.id);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <Gamepad2 className="h-4.5 w-4.5 shrink-0 text-[#9D4EDD]" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{game.name}</p>
                        <p className="truncate text-xs text-slate-400">
                          {game.releaseDate} · {game.platforms.slice(0, 2).join(', ')}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleRadarGame(game.id)}
                      aria-label={`Remover ${game.name} do Radar`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-white/8 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Próximos Lançamentos para acompanhar */}
          <section className="border-t border-white/8 pt-5">
            <h3 className="mb-3 font-display text-sm font-semibold text-white">
              Próximos Lançamentos no Radar
            </h3>
            <div className="space-y-2">
              {upcomingGames.map((game) => {
                const tracked = radarGameIds.includes(game.id);
                return (
                  <div
                    key={game.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#121222] p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenGame(game.id);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-sm font-semibold text-white">{game.name}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {game.developer} · {game.releaseDate} · {game.platforms.join(', ')}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleRadarGame(game.id)}
                      className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        tracked
                          ? 'bg-[#9D4EDD]/25 text-[#E0AAFF] border border-[#9D4EDD]/50'
                          : 'bg-white/6 text-slate-200 border border-white/10 hover:bg-white/12'
                      }`}
                    >
                      {tracked ? <Check className="h-3.5 w-3.5" /> : <Radar className="h-3.5 w-3.5" />}
                      <span>{tracked ? 'Seguindo' : 'Seguir'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Eventos da Agenda no Radar */}
          <section className="border-t border-white/8 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-white">
                Lembretes de Agenda ({trackedEvents.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab('agenda');
                }}
                className="text-xs font-medium text-[#C77DFF] hover:underline"
              >
                Abrir Agenda completa
              </button>
            </div>
            {trackedEvents.length === 0 ? (
              <p className="text-xs text-slate-400">
                Ative lembretes na aba Agenda para acompanhar campeonatos, lançamentos e atualizações aqui.
              </p>
            ) : (
              <div className="space-y-2">
                {trackedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#121222] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Calendar className="h-4 w-4 shrink-0 text-[#C77DFF]" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">{ev.title}</p>
                        <p className="truncate text-xs text-slate-400">
                          {ev.category} · {ev.dateLabel}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleRadarAgenda(ev.id)}
                      className="rounded-xl px-2.5 py-1.5 text-xs text-slate-400 hover:bg-white/8 hover:text-rose-400"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Atalho rápido Esports */}
          <section className="border-t border-white/8 pt-5">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-white">
                Circuitos Esports Conectados
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab('esports');
                }}
                className="text-xs font-medium text-[#C77DFF] hover:underline"
              >
                Ver todos (10)
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {esportsCircuits.slice(0, 6).map((c) => (
                <button
                  key={c.title}
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTab('esports', c.title);
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#121222] px-3 py-2 text-xs font-medium text-slate-200 hover:border-[#9D4EDD]/50 hover:text-white"
                >
                  <Trophy className="h-3.5 w-3.5 text-[#9D4EDD]" />
                  <span>{c.title}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
