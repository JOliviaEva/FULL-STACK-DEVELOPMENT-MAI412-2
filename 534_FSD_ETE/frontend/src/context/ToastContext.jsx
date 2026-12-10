import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const STYLES = {
  success: { icon: CheckCircle2, box: 'bg-white text-black', iconCls: 'text-brand-600' },
  error: { icon: AlertCircle, box: 'bg-[#e22134] text-white', iconCls: 'text-white' },
  info: { icon: Info, box: 'bg-[#2e77d0] text-white', iconCls: 'text-white' },
};

// Success / error / info pop-up messages with an optional action (e.g. "Undo")
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (type, message, opts = {}) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((list) => [...list.slice(-2), { id, type, message, action: opts.action }]);
      setTimeout(() => dismiss(id), opts.duration || (opts.action ? 6000 : 3500));
      return id;
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({
      success: (m, o) => push('success', m, o),
      error: (m, o) => push('error', m, o),
      info: (m, o) => push('info', m, o),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-36 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-28"
      >
        {toasts.map((t) => {
          const s = STYLES[t.type];
          const Icon = s.icon;
          return (
            <div
              key={t.id}
              role={t.type === 'error' ? 'alert' : 'status'}
              className={`pointer-events-auto flex max-w-md animate-slide-up items-center gap-3 rounded-lg py-2.5 pl-3.5 pr-2 text-sm font-semibold shadow-2xl shadow-black/60 ${s.box}`}
            >
              <Icon className={`size-5 shrink-0 ${s.iconCls}`} />
              <span className="pr-1">{t.message}</span>
              {t.action && (
                <button
                  onClick={() => {
                    t.action.onClick();
                    dismiss(t.id);
                  }}
                  className="rounded-full px-3 py-1 text-sm font-bold underline-offset-2 hover:underline"
                >
                  {t.action.label}
                </button>
              )}
              <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="rounded-full p-1 opacity-60 hover:opacity-100">
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
