import {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Globe2,
  Heart,
  HelpCircle,
  Medal,
  ShieldCheck,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {ESPORTS_CIRCUITS, ESPORTS_TITLES} from '../data/esports';
import {
  EsportsMarketEntry,
  EsportsOrg,
  EsportsTitle,
  Game,
  MarketMovementType,
  ProPlayer,
} from '../types';
import {OrgEmblem} from './OrgEmblem';

export type EsportsSubSection =
  | 'central'
  | 'jogadores'
  | 'equipes'
  | 'comparar'
  | 'mercado';

const MARKET_MOVEMENT_TYPES: MarketMovementType[] = [
  'Transferência confirmada',
  'Rumor',
  'Jogador contratado',
  'Dispensado',
  'Emprestado',
  'Sem equipe',
  'Aposentado',
  'Retornando',
];

interface EsportsTabProps {
  selectedTitle: EsportsTitle;
  onSelectTitle: (title: EsportsTitle) => void;
  marketEntries: EsportsMarketEntry[];
  players: ProPlayer[];
  orgs: EsportsOrg[];
  games: Game[];
  favoritePlayerIds: string[];
  favoriteOrgIds: string[];
  initialSubSection?: EsportsSubSection;
  initialComparePlayerId?: string | null;
  onSelectGame: (gameId: string) => void;
  onSelectPlayer: (playerId: string) => void;
  onSelectOrg: (orgId: string) => void;
  onToggleFavoritePlayer: (playerId: string) => void;
  onToggleFavoriteOrg: (orgId: string) => void;
}

export function EsportsTab({
  selectedTitle,
  onSelectTitle,
  marketEntries,
  players,
  orgs,
  games,
  favoritePlayerIds,
  favoriteOrgIds,
  initialSubSection = 'central',
  initialComparePlayerId = null,
  onSelectGame,
  onSelectPlayer,
  onSelectOrg,
  onToggleFavoritePlayer,
  onToggleFavoriteOrg,
}: EsportsTabProps) {
  const [subSection, setSubSection] = useState<EsportsSubSection>(initialSubSection);

  // Market filters
  const [marketGameFilter, setMarketGameFilter] = useState<'Todos' | EsportsTitle>('Todos');
  const [marketTypeFilter, setMarketTypeFilter] = useState<'Todos' | MarketMovementType>('Todos');

  // Player comparison state
  const [compareAId, setCompareAId] = useState<string>(
    initialComparePlayerId || players[0]?.id || ''
  );
  const [compareBId, setCompareBId] = useState<string>(players[1]?.id || '');

  useEffect(() => {
    setSubSection(initialSubSection);
  }, [initialSubSection]);

  useEffect(() => {
    if (initialComparePlayerId) {
      setCompareAId(initialComparePlayerId);
      setSubSection('comparar');
    }
  }, [initialComparePlayerId]);

  const circuit = ESPORTS_CIRCUITS[selectedTitle];
  const linkedGame = games.find((g) => g.id === circuit.gameId);

  // Players & Orgs scoped to selected game or ranked globally
  const gamePlayers = useMemo(
    () =>
      [...players]
        .filter((p) => p.gameTitle === selectedTitle)
        .sort((a, b) => b.rankingPoints - a.rankingPoints),
    [players, selectedTitle]
  );

  const gameOrgs = useMemo(
    () =>
      [...orgs]
        .filter((o) => o.games.includes(selectedTitle))
        .sort((a, b) => b.rankingScore - a.rankingScore),
    [orgs, selectedTitle]
  );

  const filteredMarket = useMemo(() => {
    return marketEntries.filter((entry) => {
      if (marketGameFilter !== 'Todos' && entry.gameTitle !== marketGameFilter) {
        return false;
      }
      if (marketTypeFilter !== 'Todos' && entry.movementType !== marketTypeFilter) {
        return false;
      }
      return true;
    });
  }, [marketEntries, marketGameFilter, marketTypeFilter]);

  const confirmedMovements = filteredMarket.filter(
    (entry) => entry.movementType !== 'Rumor'
  );
  const rumorMovements = filteredMarket.filter(
    (entry) => entry.movementType === 'Rumor'
  );

  const playerA = players.find((p) => p.id === compareAId) || players[0];
  const playerB = players.find((p) => p.id === compareBId) || players[1] || players[0];

  return (
    <div className="space-y-7 pb-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Central Esports
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Circuitos competitivos, perfis de jogadores e equipes, rankings, comparação lado a lado e Mercado Esports.
        </p>
      </div>

      {/* 10 Esports Game Tabs */}
      <div className="nex-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {ESPORTS_TITLES.map((title) => {
          const active = selectedTitle === title;
          return (
            <button
              key={title}
              type="button"
              onClick={() => onSelectTitle(title)}
              className={`min-h-[44px] shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#9D4EDD] bg-[#9D4EDD] text-white'
                  : 'border-white/10 bg-[#0F0F1A] text-slate-300 hover:border-[#9D4EDD]/50 hover:text-white'
              }`}
            >
              {title}
            </button>
          );
        })}
      </div>

      {/* Sub-navigation inside Central Esports */}
      <div className="nex-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {(
          [
            {id: 'central', label: 'Visão Geral e Rankings', icon: Medal},
            {id: 'jogadores', label: `Jogadores (${players.length})`, icon: UserCheck},
            {id: 'equipes', label: `Organizações (${orgs.length})`, icon: Building2},
            {id: 'comparar', label: 'Comparar Jogadores', icon: BarChart3},
            {id: 'mercado', label: 'Mercado Esports', icon: Trophy},
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubSection(tab.id)}
              className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#9D4EDD]/70 bg-[#9D4EDD]/20 text-[#E0AAFF]'
                  : 'border-white/8 bg-[#0D0D18] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBSECTION 1: CENTRAL & RANKINGS */}
      {subSection === 'central' && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-white/10 bg-[#0E0E1A] p-5 sm:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#C77DFF]">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  <span>Circuito Oficial · {circuit.developer}</span>
                </div>
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  {circuit.title}
                </h2>
                <p className="text-sm font-semibold text-slate-200">
                  {circuit.officialCircuit} — Organização: {circuit.circuitOrganizer}
                </p>
                <p className="text-sm leading-relaxed text-slate-300">
                  {circuit.formatSummary}
                </p>
                <div className="flex items-start gap-2 pt-1 text-xs text-slate-400">
                  <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9D4EDD]" aria-hidden="true" />
                  <span>Regiões oficiais: {circuit.regions.join(' · ')}</span>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2.5">
                {linkedGame && (
                  <button
                    type="button"
                    onClick={() => onSelectGame(linkedGame.id)}
                    className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#151526] px-4 text-xs font-semibold text-white hover:border-[#9D4EDD]/60 whitespace-nowrap"
                  >
                    <span>Ver jogo no Catálogo</span>
                    <ArrowRight className="h-4 w-4 text-[#C77DFF]" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMarketGameFilter(selectedTitle);
                    setSubSection('mercado');
                  }}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-4 text-xs font-semibold text-white hover:bg-[#8B3FD0] whitespace-nowrap"
                >
                  <span>Ver Mercado de {selectedTitle}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Rankings: Jogadores e Organizações em destaque para o título selecionado */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Ranking de Jogadores */}
            <section className="rounded-3xl border border-white/10 bg-[#0D0D18] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Ranking de Jogadores · {selectedTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setSubSection('comparar')}
                  className="text-xs font-semibold text-[#C77DFF] hover:underline"
                >
                  Comparar
                </button>
              </div>

              {gamePlayers.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Nenhum jogador cadastrado para {selectedTitle} ainda.
                </p>
              ) : (
                <div className="space-y-2">
                  {gamePlayers.map((player, index) => (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => onSelectPlayer(player.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#131322] px-4 py-3 text-left transition-colors hover:border-[#9D4EDD]/50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-6 shrink-0 font-mono text-sm font-bold text-[#C77DFF] tabular-nums">
                          #{index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-white">
                            {player.nickname}
                          </p>
                          <p className="truncate text-xs text-slate-400">
                            {player.currentTeamName} · {player.country}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-slate-200 tabular-nums">
                        {player.rankingPoints} pts
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Ranking de Organizações */}
            <section className="rounded-3xl border border-white/10 bg-[#0D0D18] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Ranking de Equipes · {selectedTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setSubSection('equipes')}
                  className="text-xs font-semibold text-[#C77DFF] hover:underline"
                >
                  Todas as equipes
                </button>
              </div>

              {gameOrgs.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Nenhuma equipe vinculada a {selectedTitle} no momento.
                </p>
              ) : (
                <div className="space-y-2">
                  {gameOrgs.map((org, index) => (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => onSelectOrg(org.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#131322] px-4 py-3 text-left transition-colors hover:border-[#9D4EDD]/50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-6 shrink-0 font-mono text-sm font-bold text-[#C77DFF] tabular-nums">
                          #{index + 1}
                        </span>
                        <OrgEmblem org={org} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-white">
                            {org.name}
                          </p>
                          <p className="truncate text-xs text-slate-400">
                            {org.country} · {org.achievements[0] || org.games.join(', ')}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-slate-200 tabular-nums">
                        {org.rankingScore} idx
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* SUBSECTION 2: JOGADORES PROFISSIONAIS */}
      {subSection === 'jogadores' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-white">
              Jogadores Profissionais ({players.length})
            </h2>
            <p className="text-xs text-slate-400">
              Toque em qualquer jogador para abrir estatísticas completas, histórico e títulos.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {players.map((player) => {
              const isFav = favoritePlayerIds.includes(player.id);
              const isHighlightedGame = player.gameTitle === selectedTitle;

              return (
                <article
                  key={player.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                    isHighlightedGame
                      ? 'border-[#9D4EDD]/45 bg-[#121022]'
                      : 'border-white/8 bg-[#0E0E1A]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectPlayer(player.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="text-xs font-semibold text-[#C77DFF]">
                          {player.gameTitle} · {player.country}
                        </p>
                        <h3 className="mt-1 truncate font-display text-lg font-bold text-white hover:text-[#E0AAFF]">
                          {player.nickname}
                        </h3>
                        <p className="truncate text-xs text-slate-400">
                          {player.fullName} · {player.currentTeamName}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavoritePlayer(player.id)}
                        aria-label={
                          isFav
                            ? `Remover ${player.nickname} dos favoritos`
                            : `Favoritar ${player.nickname}`
                        }
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                          isFav
                            ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                            : 'border-white/10 bg-[#141424] text-slate-300 hover:text-white'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/8 pt-3">
                      {player.stats.slice(0, 3).map((s) => (
                        <div key={s.key}>
                          <p className="truncate text-[11px] text-slate-400">{s.label}</p>
                          <p className="font-mono text-sm font-bold text-white tabular-nums">
                            {s.value.toLocaleString('pt-BR')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlayer(player.id)}
                    className="mt-4 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#151526] text-xs font-semibold text-slate-200 hover:border-[#9D4EDD]/50 hover:text-white"
                  >
                    <span>Ver perfil completo</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C77DFF]" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SUBSECTION 3: ORGANIZAÇÕES / EQUIPES */}
      {subSection === 'equipes' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-white">
              Organizações e Equipes ({orgs.length})
            </h2>
            <p className="text-xs text-slate-400">
              Elenco atual, ex-jogadores, modalidades e conquistas oficiais.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {orgs.map((org) => {
              const isFav = favoriteOrgIds.includes(org.id);
              return (
                <article
                  key={org.id}
                  className="flex flex-col justify-between rounded-3xl border border-white/8 bg-[#0E0E1A] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectOrg(org.id)}
                        className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                      >
                        <OrgEmblem org={org} size="md" />
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-lg font-bold text-white hover:text-[#E0AAFF]">
                            {org.name}
                          </h3>
                          <p className="truncate text-xs text-slate-400">
                            {org.country} · {org.games.join(', ')}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavoriteOrg(org.id)}
                        aria-label={
                          isFav ? `Remover ${org.name} dos favoritos` : `Favoritar ${org.name}`
                        }
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                          isFav
                            ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                            : 'border-white/10 bg-[#141424] text-slate-300 hover:text-white'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-300">
                      {org.historySummary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3.5">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Users className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                      <span>{org.achievements.length} conquistas principais</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectOrg(org.id)}
                      className="min-h-[38px] rounded-xl border border-[#9D4EDD]/40 bg-[#9D4EDD]/15 px-3 text-xs font-semibold text-[#E0AAFF] hover:bg-[#9D4EDD]/25"
                    >
                      Abrir equipe
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SUBSECTION 4: COMPARAÇÃO DE JOGADORES LADO A LADO */}
      {subSection === 'comparar' && playerA && playerB && (
        <section className="space-y-5 rounded-3xl border border-white/10 bg-[#0D0D18] p-5 sm:p-6">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Comparação de Jogadores Lado a Lado
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Selecione dois atletas para comparar pontuação de ranking, aproveitamento, títulos e estatísticas específicas.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#C77DFF]">
                Jogador A
              </span>
              <select
                value={playerA.id}
                onChange={(e) => setCompareAId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#9D4EDD]/45 bg-[#141426] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
              >
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nickname} — {p.gameTitle} ({p.currentTeamName})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-sky-300">
                Jogador B
              </span>
              <select
                value={playerB.id}
                onChange={(e) => setCompareBId(e.target.value)}
                className="h-11 w-full rounded-xl border border-sky-400/45 bg-[#141426] px-3 text-sm text-white focus:border-sky-400 focus:outline-none"
              >
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nickname} — {p.gameTitle} ({p.currentTeamName})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Comparative Header Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onSelectPlayer(playerA.id)}
              className="rounded-2xl border border-[#9D4EDD]/35 bg-[#141226] p-4 text-left hover:border-[#9D4EDD]"
            >
              <p className="text-xs font-semibold text-[#C77DFF]">
                {playerA.gameTitle} · {playerA.country}
              </p>
              <p className="mt-1 font-display text-xl font-extrabold text-white">
                {playerA.nickname}
              </p>
              <p className="text-xs text-slate-300">
                {playerA.currentTeamName} · {playerA.titles.length} título(s)
              </p>
            </button>

            <button
              type="button"
              onClick={() => onSelectPlayer(playerB.id)}
              className="rounded-2xl border border-sky-400/35 bg-[#101829] p-4 text-left hover:border-sky-400"
            >
              <p className="text-xs font-semibold text-sky-300">
                {playerB.gameTitle} · {playerB.country}
              </p>
              <p className="mt-1 font-display text-xl font-extrabold text-white">
                {playerB.nickname}
              </p>
              <p className="text-xs text-slate-300">
                {playerB.currentTeamName} · {playerB.titles.length} título(s)
              </p>
            </button>
          </div>

          {/* Stat-by-Stat Bars */}
          <div className="space-y-3 border-t border-white/8 pt-4">
            {/* Ranking Points */}
            {(() => {
              const maxPts = Math.max(playerA.rankingPoints, playerB.rankingPoints, 1);
              return (
                <div className="rounded-2xl border border-white/8 bg-[#121220] p-3.5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#E0AAFF] tabular-nums">
                      {playerA.rankingPoints} pts
                    </span>
                    <span className="font-semibold text-slate-300">Pontuação Ranking</span>
                    <span className="font-mono font-bold text-sky-300 tabular-nums">
                      {playerB.rankingPoints} pts
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex justify-end overflow-hidden rounded-full bg-white/8 h-2">
                      <div
                        className="h-full rounded-full bg-[#9D4EDD]"
                        style={{width: `${(playerA.rankingPoints / maxPts) * 100}%`}}
                      />
                    </div>
                    <div className="overflow-hidden rounded-full bg-white/8 h-2">
                      <div
                        className="h-full rounded-full bg-sky-400"
                        style={{width: `${(playerB.rankingPoints / maxPts) * 100}%`}}
                      />
                    </div>
                  </div>
                </div>
              );
            })()}

            {playerA.stats.map((statA, idx) => {
              const statB =
                playerB.stats.find((s) => s.key === statA.key) || playerB.stats[idx];
              if (!statB) return null;
              const maxVal = Math.max(statA.value, statB.value, 1);
              const label =
                statA.label === statB.label
                  ? statA.label
                  : `${statA.label} / ${statB.label}`;

              return (
                <div
                  key={statA.key}
                  className="rounded-2xl border border-white/8 bg-[#121220] p-3.5"
                >
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#E0AAFF] tabular-nums">
                      {statA.value.toLocaleString('pt-BR')}
                    </span>
                    <span className="font-semibold text-slate-300">{label}</span>
                    <span className="font-mono font-bold text-sky-300 tabular-nums">
                      {statB.value.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex justify-end overflow-hidden rounded-full bg-white/8 h-2">
                      <div
                        className="h-full rounded-full bg-[#9D4EDD]"
                        style={{width: `${(statA.value / maxVal) * 100}%`}}
                      />
                    </div>
                    <div className="overflow-hidden rounded-full bg-white/8 h-2">
                      <div
                        className="h-full rounded-full bg-sky-400"
                        style={{width: `${(statB.value / maxVal) * 100}%`}}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SUBSECTION 5: MERCADO ESPORTS COMPLETO */}
      {subSection === 'mercado' && (
        <section aria-labelledby="mercado-esports-heading" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="mercado-esports-heading"
                className="font-display text-xl font-bold text-white"
              >
                Central de Mercado Esports
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Filtre por jogo e tipo de movimentação, com separação clara entre Confirmadas e Rumores.
              </p>
            </div>
          </div>

          {/* Market Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#0D0D18] p-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Filtrar por jogo
              </span>
              <select
                value={marketGameFilter}
                onChange={(e) =>
                  setMarketGameFilter(e.target.value as 'Todos' | EsportsTitle)
                }
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
              >
                <option value="Todos">Todos os 10 jogos</option>
                {ESPORTS_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                Tipo de movimentação
              </span>
              <select
                value={marketTypeFilter}
                onChange={(e) =>
                  setMarketTypeFilter(
                    e.target.value as 'Todos' | MarketMovementType
                  )
                }
                className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
              >
                <option value="Todos">Todas as movimentações</option>
                {MARKET_MOVEMENT_TYPES.map((mt) => (
                  <option key={mt} value={mt}>
                    {mt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-white/8 bg-[#0C0C16] p-4 text-xs leading-relaxed text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C77DFF]" aria-hidden="true" />
            <p>
              Compromisso editorial NEXGG: nenhuma transferência ou rumor fictício é exibido sem confirmação ou fonte registrada.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Confirmadas / Oficiais */}
            <div className="rounded-3xl border border-emerald-500/20 bg-[#0D0D18] p-5">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/8 pb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-white">
                    Movimentações Confirmadas
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                  {confirmedMovements.length}
                </span>
              </div>

              {confirmedMovements.length === 0 ? (
                <div className="rounded-2xl border border-white/6 bg-[#121220] p-5 text-center">
                  <p className="text-sm font-medium text-white">
                    Nenhuma movimentação confirmada encontrada
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Ajuste os filtros ou aguarde novas movimentações confirmadas com fonte oficial.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {confirmedMovements.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-white/8 bg-[#121220] p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-emerald-300">
                        <span className="font-semibold">
                          {entry.movementType} · {entry.gameTitle}
                        </span>
                        <span className="font-mono text-slate-400 tabular-nums">
                          {entry.date}
                        </span>
                      </div>
                      <h4 className="mt-1.5 font-display text-base font-bold text-white">
                        {entry.playerOrCoach}
                      </h4>
                      <p className="mt-1 text-sm text-slate-200">
                        {entry.fromTeam} → <strong className="text-white">{entry.toTeam}</strong>
                      </p>
                      {entry.roleOrNote && (
                        <p className="mt-1.5 text-xs text-slate-400">{entry.roleOrNote}</p>
                      )}
                      <p className="mt-2 border-t border-white/6 pt-2 text-[11px] text-slate-400">
                        Fonte: {entry.source}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Rumores */}
            <div className="rounded-3xl border border-amber-500/20 bg-[#0D0D18] p-5">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/8 pb-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-amber-400" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-white">Rumores</h3>
                </div>
                <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                  {rumorMovements.length}
                </span>
              </div>

              {rumorMovements.length === 0 ? (
                <div className="rounded-2xl border border-white/6 bg-[#121220] p-5 text-center">
                  <p className="text-sm font-medium text-white">
                    Nenhum rumor registrado no momento
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Nenhum rumor com fonte verificada publicado para os filtros selecionados.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {rumorMovements.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-white/8 bg-[#121220] p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-amber-300">
                        <span className="font-semibold">Rumor · {entry.gameTitle}</span>
                        <span className="font-mono text-slate-400 tabular-nums">
                          {entry.date}
                        </span>
                      </div>
                      <h4 className="mt-1.5 font-display text-base font-bold text-white">
                        {entry.playerOrCoach}
                      </h4>
                      <p className="mt-1 text-sm text-slate-200">
                        {entry.fromTeam} → <strong className="text-white">{entry.toTeam}</strong>
                      </p>
                      {entry.roleOrNote && (
                        <p className="mt-1.5 text-xs text-slate-400">{entry.roleOrNote}</p>
                      )}
                      <p className="mt-2 border-t border-white/6 pt-2 text-[11px] text-slate-400">
                        Fonte citada: {entry.source}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
