import {useEffect} from 'react';
import {
  Building2,
  Calendar,
  Gamepad2,
  Heart,
  Layers,
  Monitor,
  Radar,
  ShieldAlert,
  Tag,
  Trophy,
  X,
} from 'lucide-react';
import {EsportsTitle, Game} from '../types';
import {GameCoverArt} from './GameCoverArt';

interface GameDetailModalProps {
  game: Game | null;
  allGames: Game[];
  isFavorite: boolean;
  isOnRadar: boolean;
  matchingEsportsTitle?: EsportsTitle;
  onClose: () => void;
  onSelectGame: (gameId: string) => void;
  onToggleFavorite: (gameId: string) => void;
  onToggleRadar: (gameId: string) => void;
  onOpenEsports: (title: EsportsTitle) => void;
}

export function GameDetailModal({
  game,
  allGames,
  isFavorite,
  isOnRadar,
  matchingEsportsTitle,
  onClose,
  onSelectGame,
  onToggleFavorite,
  onToggleRadar,
  onOpenEsports,
}: GameDetailModalProps) {
  useEffect(() => {
    if (!game) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game, onClose]);

  if (!game) return null;

  const explicitSimilar = game.similarGameIds
    .map((id) => allGames.find((g) => g.id === id))
    .filter((g): g is Game => Boolean(g));

  const fallbackSimilar =
    explicitSimilar.length >= 3
      ? explicitSimilar
      : [
          ...explicitSimilar,
          ...allGames
            .filter(
              (other) =>
                other.id !== game.id &&
                !explicitSimilar.some((s) => s.id === other.id) &&
                other.genres.some((genre) => game.genres.includes(genre))
            )
            .slice(0, 4 - explicitSimilar.length),
        ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-detail-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#0B0B14] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
            <Gamepad2 className="h-4 w-4 shrink-0 text-[#C77DFF]" aria-hidden="true" />
            <span className="truncate font-medium text-slate-300">
              Ficha Técnica · {game.model}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do jogo"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/4 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[240px_1fr]">
            {/* Left Cover */}
            <div className="mx-auto w-48 sm:w-56 md:mx-0 md:w-full">
              <div className="overflow-hidden rounded-2xl border border-white/10">
                <GameCoverArt game={game} className="aspect-[3/4] w-full" />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(game.id)}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    isFavorite
                      ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                      : 'border-white/10 bg-[#131322] text-slate-200 hover:border-white/25'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                  <span>{isFavorite ? 'Favoritado' : 'Favoritar'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleRadar(game.id)}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    isOnRadar
                      ? 'border-[#9D4EDD] bg-[#9D4EDD]/25 text-[#E0AAFF]'
                      : 'border-white/10 bg-[#131322] text-slate-200 hover:border-[#9D4EDD]/60'
                  }`}
                >
                  <Radar className="h-4 w-4" />
                  <span>{isOnRadar ? 'No Radar' : 'Radar'}</span>
                </button>
              </div>

              {matchingEsportsTitle && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEsports(matchingEsportsTitle);
                  }}
                  className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#9D4EDD] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#8B3FD0]"
                >
                  <Trophy className="h-4 w-4" />
                  <span>Ver circuito Esports</span>
                </button>
              )}
            </div>

            {/* Right Metadata & Description */}
            <div className="space-y-5">
              <div>
                <p className="text-xs font-medium text-[#C77DFF]">
                  {game.genres.join(' · ')}
                </p>
                <h2
                  id="game-detail-title"
                  className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                >
                  {game.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  {game.description}
                </p>
              </div>

              {/* Technical Specs Grid */}
              <div className="grid grid-cols-1 gap-3 border-t border-white/8 pt-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/8 bg-[#121220] p-3.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Building2 className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                    <span>Desenvolvedora</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">{game.developer}</p>
                </div>

                <div className="rounded-2xl border border-white/8 bg-[#121220] p-3.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Layers className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                    <span>Distribuidora</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">{game.publisher}</p>
                </div>

                <div className="rounded-2xl border border-white/8 bg-[#121220] p-3.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                    <span>Data de lançamento</span>
                  </div>
                  <p className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                    {game.releaseDate}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/8 bg-[#121220] p-3.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                    <span>Classificação indicativa</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {game.ageRating} · Modelo {game.model}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/8 bg-[#121220] p-3.5 sm:col-span-2">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Monitor className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                    <span>Plataformas disponíveis</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {game.platforms.join(' · ')}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/8 bg-[#121220] p-3.5 sm:col-span-2">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Tag className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                    <span>Gêneros e categorias</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {game.genres.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Similar Games */}
          {fallbackSimilar.length > 0 && (
            <section className="mt-7 border-t border-white/8 pt-6">
              <h3 className="mb-3.5 font-display text-base font-bold text-white">
                Jogos Semelhantes
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {fallbackSimilar.map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => onSelectGame(sim.id)}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#121220] text-left transition-colors hover:border-[#9D4EDD]/50"
                  >
                    <GameCoverArt game={sim} compact className="aspect-[4/3] w-full" />
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold text-white group-hover:text-[#E0AAFF]">
                        {sim.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {sim.genres[0]} · {sim.releaseYear}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
