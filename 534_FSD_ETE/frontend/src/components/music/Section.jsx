import { Link } from 'react-router-dom';

export default function Section({ title, subtitle, to, action, children, className = '' }) {
  return (
    <section className={`animate-slide-up ${className}`}>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div className="min-w-0">
          {subtitle && <p className="text-xs font-medium text-muted">{subtitle}</p>}
          <h2 className="truncate text-xl font-bold tracking-tight md:text-2xl">
            {to ? <Link to={to} className="hover:underline">{title}</Link> : title}
          </h2>
        </div>
        {action || (to && <Link to={to} className="shrink-0 text-sm font-bold text-muted hover:text-white hover:underline">Show all</Link>)}
      </div>
      {children}
    </section>
  );
}

// Horizontally scrolling row of cards that becomes a grid on wide screens
export function CardRow({ children }) {
  return (
    <div className="-mx-3 grid snap-x auto-cols-[44%] grid-flow-col overflow-x-auto scrollbar-none sm:auto-cols-[31%] md:auto-cols-[24%] lg:auto-cols-[19.5%] xl:auto-cols-[16.5%] 2xl:auto-cols-[14%]">
      {children}
    </div>
  );
}
