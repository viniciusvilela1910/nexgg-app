import {useState} from 'react';
import {ArrowRight, CalendarClock, Flame, Newspaper, Radar, Sparkles} from 'lucide-react';
import {GAME_CATEGORIES} from '../data/categories';
import {Game, MainTab, NewsArticle} from '../types';
import {GameCard} from './GameCard';

interface HomeTabProps {
  games: Game[];
  news: NewsArticle[];
  favorites: string[];
  radarGameIds: string[];
  onSelectGame: (gameId: string) => void;
  onToggleFavorite: (gameId: string) => void;
  onToggleRadar: (gameId: string) => void;
  onOpenRadar: () => void;
  onExploreCategoryInCatalog: (category: string) => void;
  onNavigateTab: (tab: MainTab) => void;
}

export function HomeTab({
  games,
  news,
  favorites,
  radarGameIds,
  onSelectGame,
  onToggleFavorite,
  onToggleRadar,
  onOpenRadar,
  onExploreCategoryInCatalog,
  onNavigateTab,
}: HomeTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const featuredGames = games.filter((g) => g.homeSections?.includes('destaque'));
  const popularGames = games.filter((g) => g.homeSections?.includes('popular'));
  const upcomingGames = games.filter(
    (g) => g.homeSections?.includes('lancamento') || g.isUpcoming
  );

  const categoryMatches = selectedCategory
    ? games.filter((g) => g.genres.includes(selectedCategory))
    : [];

  return (
    <div className="space-y-10 pb-6">
      {/* Banner Principal */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0D0D18]">
        <div className="relative flex min-h-[260px] items-end sm:min-h-[340px] lg:min-h-[380px]">
          <img
            src="./src/assets/images/nexgg_hero_arena_1796263162093.jpg"
            alt="Arena gamer futurista NEXGG"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#07070E] via-[#07070E]/75 to-[#07070E]/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#07070E]/90 via-[#07070E]/55 to-transparent"
          />

          <div className="relative z-10 w-full max-w-3xl p-6 sm:p-8 lg:p-10">
            <p className="font-mono text-xs font-semibold tracking-wider text-[#C77DFF]">
              NEXGG · THE GAMING WORLD, CONNECTED.
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white text-balance sm:text-4xl lg:text-5xl">
              O ecossistema conectado de jogos, esports e lançamentos.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Explore o catálogo mundial por plataforma e gênero, acompanhe os dez principais cenários competitivos, compare jogadores e organize sua agenda no Radar.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('jogos')}
                className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8B3FD0] whitespace-nowrap"
              >
                <span>Explorar Catálogo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenRadar}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#0F0F1C]/85 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-[#9D4EDD]/60 hover:bg-[#17172B] whitespace-nowrap"
              >
                <Radar className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
                <span>Abrir NEXGG Radar</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 28 Categorias Horizontais Roláveis */}
      <section aria-labelledby="categories-heading">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 id="categories-heading" className="font-display text-lg font-bold text-white sm:text-xl">
            Categorias ({GAME_CATEGORIES.length})
          </h2>
          {selectedCategory && (
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="text-xs font-semibold text-[#C77DFF] hover:underline"
            >
              Limpar filtro ({selectedCategory})
            </button>
          )}
        </div>

        <div className="nex-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {GAME_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setSelectedCategory((prev) => (prev === category ? null : category))
                }
                className={`min-h-[40px] shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#9D4EDD] bg-[#9D4EDD] text-white'
                    : 'border-white/10 bg-[#0F0F1A] text-slate-300 hover:border-[#9D4EDD]/50 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {selectedCategory && (
          <div className="mt-5 rounded-3xl border border-[#9D4EDD]/30 bg-[#0C0C18] p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-white sm:text-lg">
                  Categoria: {selectedCategory}
                </h3>
                <p className="text-xs text-slate-400 tabular-nums">
                  {categoryMatches.length} jogo(s) encontrado(s) no catálogo
                </p>
              </div>
              <button
                type="button"
                onClick={() => onExploreCategoryInCatalog(selectedCategory)}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#9D4EDD]/45 bg-[#9D4EDD]/15 px-3.5 text-xs font-semibold text-[#E0AAFF] hover:bg-[#9D4EDD]/25"
              >
                <span>Filtrar no Catálogo Mundial</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {categoryMatches.length === 0 ? (
              <p className="py-4 text-sm text-slate-400">
                Nenhum título cadastrado nesta categoria ainda.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {categoryMatches.map((game) => (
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
        )}
      </section>

      {/* Notícias Publicadas pelo Admin (exibido apenas quando há notícias reais publicadas) */}
      {news.length > 0 && (
        <section aria-labelledby="news-heading">
          <div className="mb-4 flex items-center gap-2.5">
            <Newspaper className="h-5 w-5 text-[#9D4EDD]" aria-hidden="true" />
            <h2 id="news-heading" className="font-display text-xl font-bold text-white">
              Notícias Recentes
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {news.map((article) => (
              <article
                key={article.id}
                className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#0E0E1A] p-4"
              >
                <div>
                  <p className="text-xs font-semibold text-[#C77DFF]">
                    {article.category}
                    {article.relatedGameTitle ? ` · ${article.relatedGameTitle}` : ''}
                    {' · '}
                    <span className="font-mono text-slate-400 tabular-nums">
                      {article.publishedAt}
                    </span>
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-bold text-white">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {article.summary}
                  </p>
                </div>
                <p className="mt-3 border-t border-white/6 pt-2 text-[11px] text-slate-400">
                  Fonte: {article.source}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Jogos em Destaque */}
      <section aria-labelledby="featured-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#9D4EDD]" aria-hidden="true" />
            <h2 id="featured-heading" className="font-display text-xl font-bold text-white">
              Jogos em Destaque
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('jogos')}
            className="text-xs font-semibold text-[#C77DFF] hover:underline whitespace-nowrap"
          >
            Ver catálogo completo
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {featuredGames.slice(0, 5).map((game) => (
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
      </section>

      {/* Jogos Populares */}
      <section aria-labelledby="popular-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Flame className="h-5 w-5 text-[#9D4EDD]" aria-hidden="true" />
            <h2 id="popular-heading" className="font-display text-xl font-bold text-white">
              Jogos Populares
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('jogos')}
            className="text-xs font-semibold text-[#C77DFF] hover:underline whitespace-nowrap"
          >
            Explorar todos
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {popularGames.slice(0, 10).map((game) => (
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
      </section>

      {/* Próximos Lançamentos */}
      <section aria-labelledby="upcoming-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="h-5 w-5 text-[#9D4EDD]" aria-hidden="true" />
            <h2 id="upcoming-heading" className="font-display text-xl font-bold text-white">
              Próximos Lançamentos
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('agenda')}
            className="text-xs font-semibold text-[#C77DFF] hover:underline whitespace-nowrap"
          >
            Ver na Agenda
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingGames.map((game) => (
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
      </section>
    </div>
  );
}
