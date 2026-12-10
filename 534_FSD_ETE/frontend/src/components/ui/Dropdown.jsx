import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';

// Context menu. `trigger` is a render prop receiving { open, toggle }.
// Children may be a function receiving { close }.
export default function Dropdown({ trigger, children, align = 'right', width = 'w-60' }) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = (e) => {
    e?.stopPropagation();
    e?.preventDefault();
    if (!open && ref.current) setUp(window.innerHeight - ref.current.getBoundingClientRect().bottom < 340);
    setOpen((o) => !o);
  };
  const close = () => setOpen(false);

  return (
    <div ref={ref} className="relative inline-flex">
      {trigger({ open, toggle })}
      {open && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-50 ${up ? 'bottom-full mb-2' : 'top-full mt-2'} ${align === 'right' ? 'right-0' : 'left-0'} ${width} max-h-80 animate-pop overflow-y-auto rounded-md bg-[#282828] p-1 shadow-2xl shadow-black/60 ring-1 ring-white/5`}
        >
          {typeof children === 'function' ? children({ close }) : children}
        </div>
      )}
    </div>
  );
}

export function MenuItem({ icon: Icon, children, onClick, danger = false, checked, disabled = false, hint }) {
  return (
    <button
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left text-sm transition-colors disabled:opacity-40 ${danger ? 'text-danger hover:bg-white/10' : 'text-white/90 hover:bg-white/10 hover:text-white'}`}
    >
      {Icon && <Icon className="size-4 shrink-0 text-muted" />}
      <span className="flex-1 truncate">{children}</span>
      {hint && <span className="text-xs text-faint">{hint}</span>}
      {checked && <Check className="size-4 text-brand" />}
    </button>
  );
}

export const MenuLabel = ({ children }) => <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-faint">{children}</p>;
export const MenuDivider = () => <div className="my-1 h-px bg-white/10" />;
