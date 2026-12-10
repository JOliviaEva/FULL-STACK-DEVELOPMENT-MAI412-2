import { Link } from 'react-router-dom';
import { Sparkles, Tags, BarChart3, HelpCircle } from 'lucide-react';
import Logo from '../components/ui/Logo';

const FEATURES = [
  { icon: Tags, title: 'Smart Library', text: 'Tags, smart folders and bulk actions keep 100+ playlists tidy.' },
  { icon: HelpCircle, title: '"Why this?" recommendations', text: 'Every suggestion tells you why. You decide what counts.' },
  { icon: BarChart3, title: 'Listening dashboard', text: 'See your top genres, artists and listening habits.' },
];

// Split-screen shell shared by the Login and Register pages
export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-dvh bg-black lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,#1ed76055,transparent_55%),radial-gradient(ellipse_at_80%_70%,#7c5cff55,transparent_55%),linear-gradient(160deg,#0b2f25,#000_70%)]" />
        <div className="absolute -right-24 top-1/4 grid rotate-12 grid-cols-3 gap-4 opacity-60">
          {[
            ['#509bf5', '#0f2a55'], ['#ff4f8b', '#6b1036'], ['#f59b23', '#4a2a05'],
            ['#a78bfa', '#2e2357'], ['#27856a', '#0b2f25'], ['#e91429', '#4a060d'],
            ['#ba5d07', '#3a1d03'], ['#af2896', '#3a0b31'], ['#22d3ee', '#073642'],
          ].map((c, i) => (
            <div key={i} className="size-36 rounded-xl shadow-2xl" style={{ background: `linear-gradient(135deg, ${c[0]}, ${c[1]})` }} />
          ))}
        </div>
        <div className="relative flex h-full flex-col justify-between p-12">
          <a href="/landing.html"><Logo /></a>
          <div className="max-w-md">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold backdrop-blur"><Sparkles className="size-3.5 text-brand" /> Your music, organised</p>
            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tighter">Millions of moods.<br />One tidy library.</h1>
            <ul className="mt-10 space-y-5">
              {FEATURES.map((f) => (
                <li key={f.title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 backdrop-blur"><f.icon className="size-5 text-brand" /></span>
                  <span><b className="block">{f.title}</b><span className="text-sm text-white/70">{f.text}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-white/50">All artists and songs on Sonora are fictional demo content.</p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-gradient-to-b from-[#1a1a1a] to-black px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px] animate-slide-up">
          <Link to="/" className="mb-8 block lg:hidden"><Logo /></Link>
          {children}
        </div>
      </div>
    </div>
  );
}
