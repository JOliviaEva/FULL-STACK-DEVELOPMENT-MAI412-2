// Coloured gradient header that every page sits under (topbar floats above it)
export default function PageHero({ color = '#404040', children, className = '' }) {
  return (
    <div
      className={`relative px-4 pb-6 pt-20 md:px-6 md:pb-7 ${className}`}
      style={{ background: `linear-gradient(180deg, ${color} 0%, ${color}b3 45%, #121212 100%)` }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/30" />
      <div className="relative">{children}</div>
    </div>
  );
}
