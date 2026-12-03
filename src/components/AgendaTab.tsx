import {useMemo, useState} from 'react';
import {BellRing, Calendar, Check, Gamepad2, Layers, RefreshCw, Trophy} from 'lucide-react';
import {AgendaCategory, AgendaEvent} from '../types';

interface AgendaTabProps {
  events: AgendaEvent[];
  radarAgendaIds: string[];
  onToggleRadarAgenda: (eventId: string) => void;
  onSelectGame: (gameId: string) => void;
}

const AGENDA_FILTERS: ('Todos' | AgendaCategory)[] = [
  'Todos',
  'Lançamentos',
  'Campeonatos',
  'Atualizações',
];

export function AgendaTab({
  events,
  radarAgendaIds,
  onToggleRadarAgenda,
  onSelectGame,
}: AgendaTabProps) {
  const [activeFilter, setActiveFilter] = useState<'Todos' | AgendaCategory>('Todos');

  const filteredEvents = useMemo(() => {
    const base =
      activeFilter === 'Todos'
        ? events
        : events.filter((ev) => ev.category === activeFilter);
    return [...base].sort((a, b) => a.isoSortDate.localeCompare(b.isoSortDate));
  }, [events, activeFilter]);

  const featuredEvent = useMemo(
    () =>
      filteredEvents.find(
        (ev) =>
          ev.id === 'agenda-rlcs-2027-england-kickoff' ||
          ev.verifiedStatus.toLowerCase().includes('destaque')
      ) ?? null,
    [filteredEvents]
  );

  const regularEvents = useMemo(
    () =>
      featuredEvent
        ? filteredEvents.filter((ev) => ev.id !== featuredEvent.id)
        : filteredEvents,
    [filteredEvents, featuredEvent]
  );

  function getCategoryIcon(category: AgendaCategory) {
    if (category === 'Lançamentos') return Gamepad2;
    if (category === 'Campeonatos') return Trophy;
    return RefreshCw;
  }

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Agenda Gamer
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Lançamentos previstos, campeonatos oficiais e ciclos de atualização em um só calendário.
          </p>
        </div>

        <span className="font-mono text-xs font-medium text-slate-300 tabular-nums">
          {filteredEvents.length} evento(s)
        </span>
      </div>

      {/* Category Filter Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {AGENDA_FILTERS.map((filter) => {
          const active = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`min-h-[44px] rounded-xl border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#9D4EDD] bg-[#9D4EDD] text-white'
                  : 'border-white/10 bg-[#0F0F1A] text-slate-300 hover:border-[#9D4EDD]/50 hover:text-white'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Featured Major Event */}
      {featuredEvent && (
        <article className="rounded-3xl border border-[#9D4EDD]/45 bg-gradient-to-br from-[#16102B] via-[#100D1E] to-[#0B0B14] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E0AAFF]">
              <Trophy className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
              <span>Próximo Grande Campeonato em Destaque · {featuredEvent.category}</span>
            </span>
            <span className="font-mono text-xs font-semibold text-white tabular-nums">
              {featuredEvent.dateLabel}
            </span>
          </div>

          <h2 className="mt-2.5 font-display text-xl font-extrabold text-white sm:text-2xl">
            {featuredEvent.title}
          </h2>
          <p className="mt-1 text-xs font-medium text-[#C77DFF]">
            {featuredEvent.gameOrCircuit} · {featuredEvent.platformsOrRegion}
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-200">
            {featuredEvent.summary}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
            <span className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <Layers className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
              <span>{featuredEvent.verifiedStatus}</span>
            </span>

            <div className="flex items-center gap-2">
              {featuredEvent.relatedGameId && (
                <button
                  type="button"
                  onClick={() => onSelectGame(featuredEvent.relatedGameId!)}
                  className="min-h-[40px] rounded-xl border border-white/15 bg-[#151526] px-3.5 text-xs font-semibold text-white hover:border-[#9D4EDD]/60 whitespace-nowrap"
                >
                  Ver jogo
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggleRadarAgenda(featuredEvent.id)}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  radarAgendaIds.includes(featuredEvent.id)
                    ? 'border-[#9D4EDD] bg-[#9D4EDD] text-white'
                    : 'border-[#9D4EDD]/50 bg-[#9D4EDD]/20 text-[#E0AAFF] hover:bg-[#9D4EDD]/30'
                }`}
              >
                {radarAgendaIds.includes(featuredEvent.id) ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <BellRing className="h-3.5 w-3.5" />
                )}
                <span>
                  {radarAgendaIds.includes(featuredEvent.id) ? 'No Radar' : 'Lembrar'}
                </span>
              </button>
            </div>
          </div>
        </article>
      )}

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div className="rounded-3xl border border-white/8 bg-[#0E0E1A] p-8 text-center">
          <Calendar className="mx-auto h-7 w-7 text-slate-500" />
          <p className="mt-2 font-display text-base font-bold text-white">
            Nenhum evento em {activeFilter}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Nenhum evento programado nesta categoria no momento.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {regularEvents.map((ev) => {
            const Icon = getCategoryIcon(ev.category);
            const isTracked = radarAgendaIds.includes(ev.id);

            return (
              <article
                key={ev.id}
                className="flex flex-col justify-between rounded-3xl border border-white/8 bg-[#0E0E1A] p-5 transition-colors hover:border-[#9D4EDD]/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#C77DFF]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ev.category}</span>
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-300 tabular-nums">
                      {ev.dateLabel}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold leading-snug text-white">
                    {ev.title}
                  </h2>

                  <p className="mt-1 text-xs font-medium text-slate-400">
                    {ev.gameOrCircuit} · {ev.platformsOrRegion}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {ev.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/8 pt-3.5">
                  <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Layers className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    <span>{ev.verifiedStatus}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    {ev.relatedGameId && (
                      <button
                        type="button"
                        onClick={() => onSelectGame(ev.relatedGameId!)}
                        className="min-h-[40px] rounded-xl border border-white/12 bg-[#141424] px-3 text-xs font-semibold text-slate-200 hover:border-[#9D4EDD]/50 hover:text-white whitespace-nowrap"
                      >
                        Ver jogo
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleRadarAgenda(ev.id)}
                      className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isTracked
                          ? 'border-[#9D4EDD] bg-[#9D4EDD]/20 text-[#E0AAFF]'
                          : 'border-white/12 bg-[#141424] text-slate-200 hover:border-[#9D4EDD]/50'
                      }`}
                    >
                      {isTracked ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <BellRing className="h-3.5 w-3.5" />
                      )}
                      <span>{isTracked ? 'No Radar' : 'Lembrar'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
