import {useMemo} from 'react';
import {RotateCcw, Search, SlidersHorizontal, X} from 'lucide-react';
import {GAME_CATEGORIES, PLATFORMS} from '../data/categories';
import {Game, Platform, PricingModel} from '../types';
import {GameCard} from './GameCard';

export interface CatalogFilters {
  query: string;
  genre: string;
  platform: Platform | 'Todas';
  yearRange: string;
  model: PricingModel | 'Todos';
}

interface CatalogTabProps {
  games: Game[];
  filters: CatalogFilters;
  onChangeFilters: (next: CatalogFilters) => void;
  favorites: string[];
  radarGameIds: string[];
  onSelectGame: (gameId: string) => void;
  onToggleFavorite: (gameId: string) => void;
  onToggleRadar: (gameId: string) => void;
}

const YEAR_OPTIONS = [
  {value: 'Todos', label: 'Todos os anos'},
  {value: '2026', label: '2026 / Previstos'},
  {value: '2025', label: '2025'},
  {value: '2024', label: '2024'},
  {value: '2023', label: '2023'},
  {value: '2020-2022', label: '2020 a 2022'},
  {value: 'classic', label: 'Anteriores a 2020'},
];

export function CatalogTab({
  games,
  filters,
  onChangeFilters,
  favorites,
  radarGameIds,
  onSelectGame,
  onToggleFavorite,
  onToggleRadar,
}: CatalogTabProps) {
  const filteredGames = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    return games.filter((game) => {
      if (q) {
        const matchesQuery =
          game.name.toLowerCase().includes(q) ||
          game.developer.toLowerCase().includes(q) ||
          game.publisher.toLowerCase().includes(q) ||
          game.genres.some((g) => g.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      if (filters.genre !== 'Todos' && !game.genres.includes(filters.genre)) {
        return false;
      }

      if (
        filters.platform !== 'Todas' &&
        !game.platforms.includes(filters.platform)
      ) {
        return false;
      }

      if (filters.model !== 'Todos' && game.model !== filters.model) {
        return false;
      }

      if (filters.yearRange !== 'Todos') {
        if (filters.yearRange === '2026' && game.releaseYear !== 2026) return false;
        if (filters.yearRange === '2025' && game.releaseYear !== 2025) return false;
        if (filters.yearRange === '2024' && game.releaseYear !== 2024) return false;
        if (filters.yearRange === '2023' && game.releaseYear !== 2023) return false;
        if (
          filters.yearRange === '2020-2022' &&
          (game.releaseYear < 2020 || game.releaseYear > 2022)
        ) {
          return false;
        }
        if (filters.yearRange === 'classic' && game.releaseYear >= 2020) {
          return false;
        }
      }

      return true;
    });
  }, [games, filters]);

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.genre !== 'Todos' ||
    filters.platform !== 'Todas' ||
    filters.yearRange !== 'Todos' ||
    filters.model !== 'Todos';

  function resetFilters() {
    onChangeFilters({
      query: '',
      genre: 'Todos',
      platform: 'Todas',
      yearRange: 'Todos',
      model: 'Todos',
    });
  }

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Catálogo Mundial de Jogos
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Pesquisa em tempo real e filtros combinados por gênero, plataforma, ano e modelo.
          </p>
        </div>

        <p className="font-mono text-xs font-medium text-slate-300 tabular-nums">
          {filteredGames.length} de {games.length} título(s)
        </p>
      </div>

      {/* Filter Bar Container */}
      <section
        aria-label="Filtros do catálogo"
        className="space-y-4 rounded-3xl border border-white/10 bg-[#0D0D18] p-4 sm:p-5"
      >
        {/* Real-time search input */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={filters.query}
              onChange={(e) =>
                onChangeFilters({...filters, query: e.target.value})
              }
              placeholder="Filtrar por nome do jogo, estúdio, distribuidora ou gênero..."
              aria-label="Pesquisar no catálogo de jogos"
              className="h-11 w-full rounded-xl border border-white/10 bg-[#131322] pl-10 pr-9 text-sm text-white placeholder:text-slate-400 focus:border-[#9D4EDD] focus:outline-none"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => onChangeFilters({...filters, query: ''})}
                aria-label="Limpar pesquisa do catálogo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-4 text-xs font-semibold text-slate-200 hover:bg-white/10 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Limpar filtros</span>
            </button>
          )}
        </div>

        {/* Combined Selects */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
              Gênero
            </span>
            <select
              value={filters.genre}
              onChange={(e) =>
                onChangeFilters({...filters, genre: e.target.value})
              }
              className="h-11 w-full rounded-xl border border-white/10 bg-[#131322] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
            >
              <option value="Todos">Todos os gêneros</option>
              {GAME_CATEGORIES.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Plataforma
            </span>
            <select
              value={filters.platform}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  platform: e.target.value as Platform | 'Todas',
                })
              }
              className="h-11 w-full rounded-xl border border-white/10 bg-[#131322] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
            >
              <option value="Todas">Todas as plataformas</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Ano de lançamento
            </span>
            <select
              value={filters.yearRange}
              onChange={(e) =>
                onChangeFilters({...filters, yearRange: e.target.value})
              }
              className="h-11 w-full rounded-xl border border-white/10 bg-[#131322] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
            >
              {YEAR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Modelo
            </span>
            <div className="grid h-11 grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#131322] p-1">
              {(['Todos', 'Gratuito', 'Pago'] as const).map((modelOption) => {
                const active = filters.model === modelOption;
                return (
                  <button
                    key={modelOption}
                    type="button"
                    onClick={() =>
                      onChangeFilters({...filters, model: modelOption})
                    }
                    className={`rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#9D4EDD] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {modelOption}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Results Grid */}
      {filteredGames.length === 0 ? (
        <div className="rounded-3xl border border-white/8 bg-[#0E0E1A] px-6 py-12 text-center">
          <p className="font-display text-lg font-bold text-white">
            Nenhum jogo corresponde aos filtros combinados
          </p>
          <p className="mt-1.5 text-sm text-slate-400">
            Ajuste o gênero, plataforma, ano ou termo de busca para visualizar resultados.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-sm font-semibold text-white hover:bg-[#8B3FD0]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Redefinir filtros</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              isFavorite={favorites.includes(game.id)}
              isOnRadar={radarGameIds.includes(game.id)}
              onSelect={onSelectGame}
              onToggleFavorite={onToggleFavorite}
              onToggleRadar={onToggleRadar}
            />
          ))}
        </div>
      )}
    </div>
  );
}
