import { NavLink } from 'react-router-dom';
import { Home, Search, Library, BarChart3 } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/dashboard', label: 'Stats', icon: BarChart3 },
];

export default function MobileNav() {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 bg-gradient-to-t from-black via-black/95 to-black/70 pb-[env(safe-area-inset-bottom)] md:hidden">
      {ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive ? 'text-white' : 'text-muted'}`}>
          <Icon className="size-6" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
