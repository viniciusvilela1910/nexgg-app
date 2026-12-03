import {Heart, Radar} from 'lucide-react';
import {Game} from '../types';
import {GameCoverArt} from './GameCoverArt';

interface GameCardProps {
  game: Game;
  isFavorite: boolean;
  isOnRadar: boolean;
  onSelect: (gameId: string) => void;
  onToggleFavorite: (gameId: string) => void;
  onToggleRadar: (gameId: string) => void;
}

export function GameCard({
  game,
  isFavorite,
  isOnRadar,
  onSelect,
  onToggleFavorite,
  onToggleRadar,
}: GameCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#0F0F1A] transition-colors duration-200 hover:border-[#9D4EDD]/45">
      <div className="relative">
        <button
          type="button"
          onClick={() => onSelect(game.id)}
          className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9D4EDD]"
          aria-label={`Abrir detalhes de ${game.name}`}
        >
          <GameCoverArt game={game} className="aspect-[3/4] w-full" />
        </button>

        {/* Quick actions overlay */}
        <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleRadar(game.id);
            }}
            aria-label={
              isOnRadar ? `Remover ${game.name} do Radar` : `Adicionar ${game.name} ao Radar`
            }
            title={isOnRadar ? 'No NEXGG Radar' : 'Seguir no Radar'}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-md transition-colors ${
              isOnRadar
                ? 'border-[#9D4EDD] bg-[#9D4EDD]/85 text-white'
                : 'border-white/15 bg-black/55 text-slate-200 hover:border-[#9D4EDD]/70 hover:text-white'
            }`}
          >
            <Radar className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(game.id);
            }}
            aria-label={
              isFavorite ? `Remover ${game.name} dos favoritos` : `Favoritar ${game.name}`
            }
            title={isFavorite ? 'Remover dos favoritos' : 'Favoritar'}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-md transition-colors ${
              isFavorite
                ? 'border-rose-400/70 bg-rose-500/80 text-white'
                : 'border-white/15 bg-black/55 text-slate-200 hover:border-rose-400/60 hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(game.id)}
        className="flex flex-1 flex-col justify-between p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9D4EDD]"
      >
        <div>
          <h3 className="line-clamp-1 font-display text-sm font-bold text-white transition-colors group-hover:text-[#E0AAFF] sm:text-base">
            {game.name}
          </h3>
          <p className="mt-1 truncate text-xs text-slate-400">
            {game.genres.slice(0, 2).join(' · ')}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/6 pt-2.5 text-xs text-slate-400">
          <span className="truncate">{game.platforms.slice(0, 2).join(', ')}</span>
          <span className="shrink-0 font-mono text-[11px] font-medium text-slate-300 tabular-nums">
            {game.model} · {game.releaseYear}
          </span>
        </div>
      </button>
    </article>
  );
}
