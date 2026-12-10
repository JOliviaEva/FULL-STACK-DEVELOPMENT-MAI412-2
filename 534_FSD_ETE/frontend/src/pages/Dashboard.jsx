import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Headphones, Clock, Heart, ListMusic, EyeOff } from 'lucide-react';
import PageHero from '../components/ui/PageHero';
import Chip from '../components/ui/Chip';
import Cover from '../components/ui/Cover';
import { Skeleton } from '../components/ui/Skeleton';
import { analyticsApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import { number } from '../lib/format';

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg bg-white/[0.05] p-5">
      <Icon className="size-5 text-muted" />
      <p className="mt-3 text-3xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  );
}

// Simple column chart: one series, value in tooltip, labels underneath
function ColumnChart({ data, label, valueKey, format }) {
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  return (
    <div className="flex h-44 items-end gap-[2px]" role="img" aria-label={label}>
      {data.map((d, i) => (
        <div key={i} className="group relative flex h-full flex-1 flex-col justify-end">
          <div className="mx-auto w-full max-w-6 rounded-t bg-brand-600 transition-opacity group-hover:opacity-80" style={{ height: `${(d[valueKey] / max) * 100}%`, minHeight: d[valueKey] ? 3 : 0 }} />
          <span className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-white px-2 py-1 text-xs font-semibold text-black group-hover:block">
            {format(d)}: {d[valueKey]} plays
          </span>
        </div>
      ))}
    </div>
  );
}

function BarList({ items }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label}>
          <div className="mb-1 flex justify-between text-sm"><span>{i.label}</span><span className="tabular-nums text-muted">{i.display}</span></div>
          <div className="h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-brand-600" style={{ width: `${(i.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

const Card = ({ title, children, id }) => (
  <section id={id} className="rounded-lg bg-white/[0.04] p-5">
    <h2 className="mb-4 text-lg font-bold">{title}</h2>
    {children}
  </section>
);

// Dashboard analytics (MongoDB aggregation results)
export default function Dashboard() {
  const toast = useToast();
  const [days, setDays] = useState(14);
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    analyticsApi
      .overview({ days, tz: Intl.DateTimeFormat().resolvedOptions().timeZone })
      .then((r) => setData(r.data))
      .catch((e) => toast.error(e.message));
  }, [days, toast]);

  const dayLabel = (d) => new Date(`${d.date}T00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' });

  return (
    <div>
      <PageHero color="#7a3b12">
        <p className="text-sm font-bold">Insights</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tighter md:text-6xl">Your listening</h1>
        <div className="mt-5 flex gap-2">
          {[7, 14, 30].map((d) => <Chip key={d} active={days === d} onClick={() => setDays(d)}>Last {d} days</Chip>)}
        </div>
      </PageHero>

      <div className="space-y-6 px-4 md:px-6">
        {!data ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}</div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard icon={Headphones} label="Plays" value={number(data.totals.plays)} />
              <StatCard icon={Clock} label="Minutes listened" value={number(data.totals.minutes)} />
              <StatCard icon={Heart} label="Liked songs" value={data.totals.liked} />
              <StatCard icon={ListMusic} label="Playlists" value={data.totals.playlists} />
            </div>

            <Card title={`Plays per day, last ${days} days`}>
              <ColumnChart data={data.byDay} valueKey="plays" label="Plays per day" format={dayLabel} />
              <div className="mt-2 flex justify-between text-xs text-faint">
                <span>{dayLabel(data.byDay[0])}</span><span>Today</span>
              </div>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Top genres by plays">
                {data.topGenres.length ? (
                  <BarList items={data.topGenres.map((g) => ({ label: g.genre, value: g.plays, display: `${g.plays}` }))} />
                ) : <p className="text-sm text-muted">No plays yet.</p>}
              </Card>

              <Card title="Top artists">
                <ol className="space-y-3">
                  {data.topArtists.map((a, i) => (
                    <li key={a.artist} className="flex items-center gap-3">
                      <span className="w-4 text-sm text-muted">{i + 1}</span>
                      <Cover colors={a.colors} className="size-10" rounded="rounded-full" />
                      <Link to={`/search?q=${encodeURIComponent(a.artist)}`} className="flex-1 truncate font-medium hover:underline">{a.artist}</Link>
                      <span className="text-sm tabular-nums text-muted">{a.plays} plays</span>
                    </li>
                  ))}
                  {!data.topArtists.length && <p className="text-sm text-muted">No plays yet.</p>}
                </ol>
              </Card>

              <Card title="Listening by hour of day">
                <ColumnChart data={data.byHour} valueKey="plays" label="Plays by hour" format={(d) => `${d.hour}:00`} />
                <div className="mt-2 flex justify-between text-xs text-faint"><span>0:00</span><span>12:00</span><span>23:00</span></div>
              </Card>

              <Card title="Taste profile (share of genre weight)" id="taste">
                {data.taste.genres.length ? (
                  <BarList items={data.taste.genres.map((g) => ({ label: g.genre, value: g.share, display: `${g.share}%` }))} />
                ) : <p className="text-sm text-muted">Like or play songs to build your profile.</p>}
                {data.taste.excluded.length > 0 && (
                  <div className="mt-5 border-t border-white/10 pt-4 text-sm">
                    <p className="mb-2 flex items-center gap-1.5 font-bold"><EyeOff className="size-4 text-muted" /> Ignored for recommendations</p>
                    {data.taste.excluded.map((p) => (
                      <Link key={p._id} to={`/playlist/${p._id}`} className="block text-muted hover:text-white hover:underline">{p.name}</Link>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
