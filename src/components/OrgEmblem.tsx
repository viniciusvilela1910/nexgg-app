import {EsportsOrg} from '../types';

interface OrgEmblemProps {
  org: Pick<EsportsOrg, 'name' | 'tag' | 'accentColor'>;
  size?: 'sm' | 'md' | 'lg';
}

export function OrgEmblem({org, size = 'md'}: OrgEmblemProps) {
  const dims =
    size === 'lg'
      ? 'h-16 w-16 rounded-2xl text-lg'
      : size === 'sm'
      ? 'h-9 w-9 rounded-xl text-[11px]'
      : 'h-12 w-12 rounded-2xl text-sm';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/15 font-display font-extrabold tracking-tight text-white ${dims}`}
      style={{
        background: `radial-gradient(circle at 25% 20%, ${org.accentColor}38 0%, #10101E 75%)`,
      }}
      aria-label={`Logo ${org.name}`}
    >
      <span className="relative z-10">{org.tag.slice(0, 4)}</span>
    </div>
  );
}
