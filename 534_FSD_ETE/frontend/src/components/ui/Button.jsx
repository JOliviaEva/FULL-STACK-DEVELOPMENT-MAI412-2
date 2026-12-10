import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand text-black hover:bg-[#3be477] hover:scale-[1.03] active:scale-100',
  white: 'bg-white text-black hover:scale-[1.03] active:scale-100',
  outline: 'border border-white/30 text-white hover:border-white hover:scale-[1.03]',
  ghost: 'text-muted hover:text-white hover:bg-white/10',
  danger: 'bg-[#e22134] text-white hover:bg-[#f0394b]',
};
const SIZES = {
  sm: 'h-8 px-4 text-sm gap-1.5',
  md: 'h-10 px-5 text-sm gap-2',
  lg: 'h-12 px-8 text-base gap-2',
};

// Reusable pill button with variants, sizes, an optional icon and a loading state
export default function Button({ variant = 'primary', size = 'md', loading = false, icon: Icon, children, className = '', disabled, ...props }) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight transition-all duration-150 disabled:opacity-50 disabled:hover:scale-100 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : Icon && <Icon className="size-4" />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, active = false, className = '', size = 'md', ...props }) {
  const s = size === 'sm' ? 'size-8' : size === 'lg' ? 'size-12' : 'size-10';
  const i = size === 'sm' ? 'size-4' : size === 'lg' ? 'size-6' : 'size-5';
  return (
    <button
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-full transition-colors ${s} ${active ? 'text-brand' : 'text-muted hover:text-white'} ${className}`}
      {...props}
    >
      <Icon className={i} />
    </button>
  );
}
