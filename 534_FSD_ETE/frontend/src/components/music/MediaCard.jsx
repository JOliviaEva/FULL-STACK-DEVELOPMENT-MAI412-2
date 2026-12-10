import { Link } from 'react-router-dom';
import Cover from '../ui/Cover';
import PlayButton from '../ui/PlayButton';

// Album / playlist / track card with a hover play button
export default function MediaCard({ title, subtitle, colors, mosaic, icon, to, onPlay, playing = false, round = false, badge, children }) {
  const Wrapper = to ? Link : 'div';
  return (
    <Wrapper
      to={to}
      onClick={!to ? onPlay : undefined}
      className="group relative block cursor-pointer rounded-lg p-3 transition-colors duration-200 hover:bg-white/[0.07]"
    >
      <div className="relative">
        <Cover
          colors={colors}
          mosaic={mosaic}
          icon={icon}
          className="aspect-square w-full"
          rounded={round ? 'rounded-full' : 'rounded-md'}
          iconClass="size-1/3"
        />
        {onPlay && (
          <div className={`absolute bottom-2 right-2 transition-all duration-200 ${playing ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100'}`}>
            <PlayButton size="md" playing={playing} onClick={onPlay} />
          </div>
        )}
        {badge && <div className="absolute left-2 top-2">{badge}</div>}
      </div>
      <p className={`mt-3 truncate font-bold tracking-tight ${round ? 'text-center' : ''}`}>{title}</p>
      {subtitle && <p className={`mt-1 line-clamp-2 text-sm text-muted ${round ? 'text-center' : ''}`}>{subtitle}</p>}
      {children}
    </Wrapper>
  );
}

// Compact horizontal tile used in the "quick access" grid on Home
export function ShortcutTile({ title, colors, mosaic, icon, to, onPlay, playing = false }) {
  return (
    <Link to={to} className="group relative flex h-14 items-center gap-3 overflow-hidden rounded-md bg-white/[0.08] pr-3 transition-colors hover:bg-white/[0.16] md:h-16">
      <Cover colors={colors} mosaic={mosaic} icon={icon} className="h-full aspect-square" rounded="rounded-none" iconClass="size-6" />
      <span className="line-clamp-2 flex-1 text-sm font-bold leading-tight">{title}</span>
      {onPlay && (
        <span className={`hidden transition-opacity md:block ${playing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          <PlayButton size="sm" playing={playing} onClick={onPlay} />
        </span>
      )}
    </Link>
  );
}
