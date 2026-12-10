import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import PlayerBar from './PlayerBar';
import MobileNav from './MobileNav';
import Footer from './Footer';
import QueuePanel from './QueuePanel';
import { usePlayer } from '../../context/PlayerContext';

// Main shell: sidebar | scrollable page | queue, with the player bar along the bottom
export default function AppLayout() {
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  const { current, queueOpen } = usePlayer();

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-dvh flex-col bg-black md:gap-2 md:p-2 md:pb-0">
      <div className="flex min-h-0 flex-1 md:gap-2">
        <Sidebar />
        <main ref={mainRef} id="main" className="relative min-w-0 flex-1 overflow-y-auto bg-surface md:rounded-lg">
          <TopBar scrollRef={mainRef} />
          <div className="-mt-16 min-h-[calc(100%-4rem)]">
            <Outlet />
          </div>
          <Footer />
          <div className={`md:hidden ${current ? 'h-36' : 'h-20'}`} />
        </main>
        {queueOpen && <QueuePanel />}
      </div>
      <PlayerBar />
      <MobileNav />
    </div>
  );
}
