import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LogOut, BarChart3, ExternalLink, User } from 'lucide-react';
import Dropdown, { MenuItem, MenuDivider } from '../ui/Dropdown';
import { LogoMark } from '../ui/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

// Sticky header: history arrows + user menu. Turns opaque once the page scrolls.
export default function TopBar({ scrollRef }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const toast = useToast();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const onScroll = () => setScrolled(el.scrollTop > 40);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [scrollRef]);

  return (
    <header
      className={`sticky top-0 z-30 flex h-16 items-center gap-2 px-4 transition-colors duration-300 md:px-6 ${scrolled ? 'bg-[#121212]/90 shadow-lg shadow-black/20 backdrop-blur-md' : 'bg-transparent'}`}
    >
      <Link to="/" className="md:hidden" aria-label="Home"><LogoMark className="size-8" /></Link>
      <div className="hidden gap-2 md:flex">
        <button onClick={() => navigate(-1)} aria-label="Go back" className="rounded-full bg-black/60 p-1.5 text-white/90 transition hover:bg-black/80">
          <ChevronLeft className="size-5" />
        </button>
        <button onClick={() => navigate(1)} aria-label="Go forward" className="rounded-full bg-black/60 p-1.5 text-white/90 transition hover:bg-black/80">
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="flex-1" />

      <a href="/landing.html" className="hidden rounded-full px-4 py-1.5 text-sm font-bold text-muted transition hover:scale-105 hover:text-white lg:block">
        About Sonora
      </a>

      <Dropdown
        width="w-56"
        trigger={({ toggle, open }) => (
          <button
            onClick={toggle}
            aria-label="Account menu"
            className={`flex items-center rounded-full bg-black/60 p-1 transition hover:scale-105 ${open ? 'ring-2 ring-white/30' : ''}`}
          >
            <span className="flex size-8 items-center justify-center rounded-full text-sm font-extrabold text-black" style={{ background: user?.avatarColor }}>
              {user?.name?.[0]?.toUpperCase()}
            </span>
          </button>
        )}
      >
        {({ close }) => (
          <>
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-bold">{user?.name}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
            <MenuDivider />
            <MenuItem icon={User} onClick={() => { navigate('/dashboard'); close(); }}>Profile & stats</MenuItem>
            <MenuItem icon={BarChart3} onClick={() => { navigate('/dashboard'); close(); }}>Listening dashboard</MenuItem>
            <MenuItem icon={ExternalLink} onClick={() => { window.location.href = '/landing.html'; }}>About Sonora</MenuItem>
            <MenuDivider />
            <MenuItem icon={LogOut} onClick={() => { logout(); toast.info('You have been logged out'); }}>Log out</MenuItem>
          </>
        )}
      </Dropdown>
    </header>
  );
}
