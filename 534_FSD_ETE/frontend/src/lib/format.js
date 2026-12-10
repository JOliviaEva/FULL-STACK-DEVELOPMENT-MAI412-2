// Small formatting helpers shared across the app

export function formatDuration(sec = 0) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function formatLong(sec = 0) {
  const mins = Math.round(sec / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

export const compact = (n = 0) => Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
export const number = (n = 0) => Intl.NumberFormat('en').format(n);

export function formatDate(d) {
  const date = new Date(d);
  const days = Math.floor((Date.now() - date) / 864e5);
  if (days < 1) return 'Today';
  if (days < 2) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export const gradient = (colors = ['#333', '#111'], angle = 135) => `linear-gradient(${angle}deg, ${colors[0]}, ${colors[1] || colors[0]})`;

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
