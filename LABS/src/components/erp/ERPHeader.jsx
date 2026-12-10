import { Sparkles } from "lucide-react";

export default function ERPHeader() {
  return (
    <header className="bg-plum-500 text-paper-light">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper-light/10 text-teal-300 ring-1 ring-paper-light/25">
            <Sparkles size={18} strokeWidth={1.75} />
          </span>
          <div>
            <p className="font-serif text-lg font-semibold leading-tight">UniAI ERP</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-rose-200/90 sm:text-[11px]">
              AI-Powered University ERP Management System
            </p>
          </div>
        </div>
        <span className="rounded-full border border-teal-300/40 bg-teal-500/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-teal-200">
          Frontend Demo
        </span>
      </div>
    </header>
  );
}
