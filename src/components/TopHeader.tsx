import {useEffect, useMemo, useRef, useState} from 'react';
import {
  Bell,
  Building2,
  Calendar,
  Gamepad2,
  Radar,
  Search,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AgendaEvent,
  EsportsCircuit,
  EsportsOrg,
  Game,
  MainTab,
  ProPlayer,
} from '../types';
import {PWAInstallButton} from './PWAInstallButton';

interface TopHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  games: Game[];
  players: ProPlayer[];
  orgs: EsportsOrg[];
  esportsCircuits: EsportsCircuit[];
  agendaEvents: AgendaEvent[];
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenRadar: () => void;
  onSelectGame: (gameId: string) => void;
  onSelectPlayer: (playerId: string) => void;
  onSelectOrg: (orgId: string) => void;
  onNavigateTab: (tab: MainTab, esportsTitle?: EsportsCircuit['title']) => void;
  onSecretAdminTrigger: () => void;
  radarCount: number;
}

export function TopHeader({
  searchQuery,
  onSearchChange,
  games,
  players,
  orgs,
  esportsCircuits,
  agendaEvents,
  unreadCount,
  onOpenNotifications,
  onOpenRadar,
  onSelectGame,
  onSelectPlayer,
  onSelectOrg,
  onNavigateTab,
  onSecretAdminTrigger,
  radarCount,
}: TopHeaderProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const logoTapTimestampsRef = useRef<number[]>([]);

  function handleLogoTap() {
    const now = Date.now();
    const recent = logoTapTimestampsRef.current.filter((t) => now - t <= 2200);
    recent.push(now);
    logoTapTimestampsRef.current = recent;

    if (recent.length >= 5) {
      logoTapTimestampsRef.current = [];
      onSecretAdminTrigger();
      return;
    }

    onNavigateTab('inicio');
  }

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const results = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return {games: [], players: [], orgs: [], esports: [], agenda: []};

    return {
      games: games
        .filter(
          (g) =>
            g.name.toLowerCase().includes(q) ||
            g.developer.toLowerCase().includes(q) ||
            g.genres.some((genre) => genre.toLowerCase().includes(q))
        )
        .slice(0, 4),
      players: players
        .filter(
          (p) =>
            p.nickname.toLowerCase().includes(q) ||
            p.fullName.toLowerCase().includes(q) ||
            p.currentTeamName.toLowerCase().includes(q)
        )
        .slice(0, 3),
      orgs: orgs
        .filter(
          (o) =>
            o.name.toLowerCase().includes(q) ||
            o.tag.toLowerCase().includes(q) ||
            o.country.toLowerCase().includes(q)
        )
        .slice(0, 3),
      esports: esportsCircuits
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.officialCircuit.toLowerCase().includes(q)
        )
        .slice(0, 2),
      agenda: agendaEvents
        .filter(
          (ev) =>
            ev.title.toLowerCase().includes(q) ||
            ev.gameOrCircuit.toLowerCase().includes(q)
        )
        .slice(0, 2),
    };
  }, [searchQuery, games, players, orgs, esportsCircuits, agendaEvents]);

  const hasQuery = searchQuery.trim().length > 0;
  const totalResults =
    results.games.length +
    results.players.length +
    results.orgs.length +
    results.esports.length +
    results.agenda.length;

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#07070E]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2.5 px-4 sm:gap-5 sm:px-6">
        {/* Brand Logo NEXGG */}
        <button
          type="button"
          onClick={handleLogoTap}
          className="flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4EDD]"
          aria-label="NEXGG Início"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#9D4EDD]/40 bg-[#9D4EDD]/15">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
              <path
                d="M4 18V6L12 14L20 6V18"
                stroke="#C77DFF"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 18H15.5"
                stroke="#9D4EDD"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap">
            NEX<span className="text-[#9D4EDD]">GG</span>
          </span>
        </button>

        {/* Global Search Bar */}
        <div ref={searchContainerRef} className="relative hidden max-w-xl flex-1 md:block">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
            />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Buscar jogos, jogadores, equipes, esports ou agenda..."
              aria-label="Pesquisa global NEXGG"
              className="h-10 w-full rounded-xl border border-white/10 bg-[#10101D] pl-10 pr-9 text-sm text-white placeholder:text-slate-400 transition-colors focus:border-[#9D4EDD] focus:outline-none"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpar busca"
                className="absolute right-2 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {searchFocused && hasQuery && (
            <div className="absolute left-0 right-0 top-12 z-50 max-h-[72vh] overflow-y-auto rounded-2xl border border-white/12 bg-[#0E0E1A] p-3 shadow-2xl">
              {totalResults === 0 ? (
                <div className="px-3 py-6 text-center text-sm text-slate-400">
                  Nenhum resultado encontrado para &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="space-y-3">
                  {results.games.length > 0 && (
                    <div>
                      <p className="px-2 pb-1.5 text-xs font-semibold text-slate-400">
                        Jogos no Catálogo
                      </p>
                      <div className="space-y-1">
                        {results.games.map((game) => (
                          <button
                            key={game.id}
                            type="button"
                            onClick={() => {
                              onSelectGame(game.id);
                              setSearchFocused(false);
                            }}
                            className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-white/6"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Gamepad2 className="h-4 w-4 shrink-0 text-[#C77DFF]" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">
                                  {game.name}
                                </p>
                                <p className="truncate text-xs text-slate-400">
                                  {game.developer} · {game.genres.slice(0, 2).join(', ')}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                              {game.releaseYear}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.players.length > 0 && (
                    <div className="border-t border-white/8 pt-2.5">
                      <p className="px-2 pb-1.5 text-xs font-semibold text-slate-400">
                        Jogadores Profissionais
                      </p>
                      <div className="space-y-1">
                        {results.players.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              onSelectPlayer(p.id);
                              setSearchFocused(false);
                            }}
                            className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-white/6"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <UserCheck className="h-4 w-4 shrink-0 text-[#C77DFF]" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">
                                  {p.nickname}
                                </p>
                                <p className="truncate text-xs text-slate-400">
                                  {p.fullName} · {p.currentTeamName}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 text-xs text-slate-400">
                              {p.gameTitle}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.orgs.length > 0 && (
                    <div className="border-t border-white/8 pt-2.5">
                      <p className="px-2 pb-1.5 text-xs font-semibold text-slate-400">
                        Organizações / Equipes
                      </p>
                      <div className="space-y-1">
                        {results.orgs.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => {
                              onSelectOrg(o.id);
                              setSearchFocused(false);
                            }}
                            className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-white/6"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Building2 className="h-4 w-4 shrink-0 text-[#C77DFF]" />
                              <p className="truncate text-sm font-medium text-white">
                                {o.name} ({o.tag})
                              </p>
                            </div>
                            <span className="shrink-0 text-xs text-slate-400">
                              {o.country}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.esports.length > 0 && (
                    <div className="border-t border-white/8 pt-2.5">
                      <p className="px-2 pb-1.5 text-xs font-semibold text-slate-400">
                        Circuitos Esports
                      </p>
                      <div className="space-y-1">
                        {results.esports.map((circuit) => (
                          <button
                            key={circuit.title}
                            type="button"
                            onClick={() => {
                              onNavigateTab('esports', circuit.title);
                              setSearchFocused(false);
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-white/6"
                          >
                            <Trophy className="h-4 w-4 shrink-0 text-[#C77DFF]" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-white">
                                {circuit.title}
                              </p>
                              <p className="truncate text-xs text-slate-400">
                                {circuit.officialCircuit}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.agenda.length > 0 && (
                    <div className="border-t border-white/8 pt-2.5">
                      <p className="px-2 pb-1.5 text-xs font-semibold text-slate-400">
                        Agenda
                      </p>
                      <div className="space-y-1">
                        {results.agenda.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => {
                              onNavigateTab('agenda');
                              setSearchFocused(false);
                            }}
                            className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-white/6"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Calendar className="h-4 w-4 shrink-0 text-[#C77DFF]" />
                              <p className="truncate text-sm font-medium text-white">
                                {ev.title}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs text-slate-400">
                              {ev.category}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Actions: Mobile Search + PWA Install + NEXGG RADAR + Notifications */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label={mobileSearchOpen ? 'Fechar pesquisa' : 'Abrir pesquisa'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#10101D] text-slate-200 transition-colors hover:border-[#9D4EDD]/60 hover:text-white md:hidden"
          >
            {mobileSearchOpen ? <X className="h-4.5 w-4.5" /> : <Search className="h-4.5 w-4.5" />}
          </button>

          <PWAInstallButton compact />

          <button
            type="button"
            onClick={onOpenRadar}
            className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#9D4EDD]/45 bg-[#9D4EDD]/15 px-3 sm:px-3.5 text-xs font-semibold text-[#E0AAFF] transition-colors hover:bg-[#9D4EDD]/25 hover:text-white whitespace-nowrap"
          >
            <Radar className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
            <span>NEXGG RADAR</span>
            {radarCount > 0 && (
              <span className="font-mono text-[11px] text-white/80 tabular-nums">
                ({radarCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Notificações${unreadCount > 0 ? ` (${unreadCount} não lidas)` : ''}`}
            className="relative flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#10101D] text-slate-200 transition-colors hover:border-[#9D4EDD]/60 hover:text-white"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#9D4EDD] px-1 font-mono text-[10px] font-bold text-white tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="border-t border-white/8 bg-[#0B0B15] px-4 py-3 md:hidden">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar jogos, jogadores, equipes ou agenda..."
              aria-label="Pesquisa global mobile NEXGG"
              autoFocus
              className="h-11 w-full rounded-xl border border-white/12 bg-[#121222] pl-10 pr-9 text-sm text-white placeholder:text-slate-400 focus:border-[#9D4EDD] focus:outline-none"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpar busca"
                className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {hasQuery && (
            <div className="mt-2.5 max-h-64 overflow-y-auto rounded-2xl border border-white/10 bg-[#0E0E1A] p-2">
              {totalResults === 0 ? (
                <p className="p-3 text-center text-xs text-slate-400">
                  Nenhum resultado para &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <div className="space-y-1">
                  {results.games.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        onSelectGame(g.id);
                        setMobileSearchOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/6"
                    >
                      <span className="truncate text-sm font-medium text-white">
                        {g.name}
                      </span>
                      <span className="shrink-0 text-xs text-slate-400">Jogo</span>
                    </button>
                  ))}
                  {results.players.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectPlayer(p.id);
                        setMobileSearchOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/6"
                    >
                      <span className="truncate text-sm font-medium text-white">
                        {p.nickname}
                      </span>
                      <span className="shrink-0 text-xs text-[#C77DFF]">Jogador</span>
                    </button>
                  ))}
                  {results.orgs.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        onSelectOrg(o.id);
                        setMobileSearchOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/6"
                    >
                      <span className="truncate text-sm font-medium text-white">
                        {o.name}
                      </span>
                      <span className="shrink-0 text-xs text-[#C77DFF]">Equipe</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
