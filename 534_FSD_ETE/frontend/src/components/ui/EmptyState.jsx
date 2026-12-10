export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-16 text-center">
      {Icon && (
        <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-white/[0.06]">
          <Icon className="size-7 text-muted" />
        </div>
      )}
      <h3 className="text-xl font-bold tracking-tight">{title}</h3>
      {message && <p className="mt-2 max-w-sm text-sm text-muted">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
