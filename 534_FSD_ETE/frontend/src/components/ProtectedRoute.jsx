import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LibraryProvider } from '../context/LibraryContext';
import { PlayerProvider } from '../context/PlayerContext';
import { LogoMark } from './ui/Logo';

export function Splash() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-5 bg-black">
      <LogoMark className="size-14 animate-pulse" />
      <span className="eq"><span /><span /><span /></span>
    </div>
  );
}

// Only logged-in users get past this; they also get the library + player state
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return (
    <LibraryProvider>
      <PlayerProvider>
        <Outlet />
      </PlayerProvider>
    </LibraryProvider>
  );
}

// Login / register pages redirect away if already logged in
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
