import { AlertCircle } from 'lucide-react';

// Labelled form input with inline validation message
export default function Field({ label, error, hint, icon: Icon, right, as = 'input', className = '', id, ...props }) {
  const Tag = as;
  const inputId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-2 block text-sm font-bold">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />}
        <Tag
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`w-full rounded-md bg-[#1f1f1f] px-3.5 py-3 text-sm text-white placeholder:text-faint outline-none ring-1 transition-shadow ${
            error ? 'ring-danger focus:ring-2' : 'ring-white/15 hover:ring-white/40 focus:ring-2 focus:ring-white'
          } ${Icon ? 'pl-10' : ''} ${right ? 'pr-11' : ''} ${as === 'textarea' ? 'min-h-24 resize-none' : ''}`}
          {...props}
        />
        {right && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
          <AlertCircle className="size-3.5" /> {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-faint">{hint}</p>
      )}
    </div>
  );
}
