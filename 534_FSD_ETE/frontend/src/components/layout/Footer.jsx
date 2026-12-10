import { Link } from 'react-router-dom';

const COLUMNS = [
  { title: 'Sonora', links: [['About', '/landing.html'], ['Features', '/landing.html#features'], ['Trending', '/landing.html#trending']] },
  { title: 'Your music', links: [['Smart Library', '/library'], ['Liked Songs', '/liked'], ['Search', '/search']] },
  { title: 'Insights', links: [['Dashboard', '/dashboard'], ['Taste profile', '/dashboard#taste']] },
];

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-white/10 px-4 pb-10 pt-8 md:px-6">
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <h3 className="mb-3 text-sm font-bold">{c.title}</h3>
            <ul className="space-y-2">
              {c.links.map(([label, href]) => (
                <li key={label}>
                  {href.startsWith('/landing') ? (
                    <a href={href} className="text-sm text-muted hover:text-white hover:underline">{label}</a>
                  ) : (
                    <Link to={href} className="text-sm text-muted hover:text-white hover:underline">{label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="col-span-2 sm:col-span-1">
          <h3 className="mb-3 text-sm font-bold">Built with</h3>
          <div className="flex flex-wrap gap-1.5">
            {['React', 'Tailwind', 'Node.js', 'Express', 'MongoDB'].map((t) => (
              <span key={t} className="rounded-full bg-white/[0.07] px-2.5 py-1 text-xs text-muted">{t}</span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-8 text-xs text-faint">© {new Date().getFullYear()} Sonora · 534 FSD ETE project. All artists and songs are fictional.</p>
    </footer>
  );
}
