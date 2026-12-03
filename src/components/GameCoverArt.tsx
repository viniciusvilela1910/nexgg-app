import {useState} from 'react';
import {Gamepad2} from 'lucide-react';
import {Game} from '../types';

interface GameCoverArtProps {
  game: Game;
  className?: string;
  compact?: boolean;
}

export function GameCoverArt({game, className = '', compact = false}: GameCoverArtProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(game.coverImage) && !imgError;

  const initials = game.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden bg-[#10101C] ${className}`}
      >
        <img
          src={game.coverImage}
          alt={`Capa de ${game.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070E]/85 via-[#07070E]/15 to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-3.5 ${className}`}
      style={{
        background: `radial-gradient(circle at 82% 18%, ${game.accentColor}38 0%, transparent 56%), linear-gradient(155deg, ${game.secondaryColor} 0%, #090913 100%)`,
      }}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        viewBox="0 0 240 320"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id={`grid-${game.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="240" height="320" fill={`url(#grid-${game.id})`} />
        <circle cx="195" cy="52" r="56" fill="none" stroke={game.accentColor} strokeWidth="1.2" opacity="0.55" />
        <path d="M 0 245 L 240 190" stroke={game.accentColor} strokeWidth="1" opacity="0.35" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-white/75 tabular-nums">
          {game.releaseYear}
        </span>
        <Gamepad2 className="h-4 w-4 text-white/60" aria-hidden="true" />
      </div>

      <div className="relative z-10 mt-auto">
        {!compact && (
          <div
            className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/35 font-display text-sm font-bold text-white"
            style={{boxShadow: `0 0 20px ${game.accentColor}26`}}
          >
            {initials || 'NX'}
          </div>
        )}
        <p
          className={`font-display font-bold leading-tight text-white ${
            compact ? 'line-clamp-2 text-xs' : 'line-clamp-3 text-base'
          }`}
        >
          {game.name}
        </p>
        {!compact && (
          <p className="mt-1 truncate text-[11px] text-white/65">{game.developer}</p>
        )}
      </div>
    </div>
  );
}
