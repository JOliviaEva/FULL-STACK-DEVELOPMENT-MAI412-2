import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  "Dashboard",
  "Students",
  "Faculty",
  "Courses",
  "Academic Performance",
  "AI Insights",
];

export default function ERPNavigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("Dashboard");

  return (
    <nav className="relative border-b border-plum-700/20 bg-paper-light">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-2.5 sm:px-7">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="erp-mobile-nav"
          className="flex items-center gap-2 rounded-sm border border-plum-500/20 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-plum-500 md:hidden"
        >
          {open ? <X size={14} /> : <Menu size={14} />}
          Menu
        </button>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link}>
              <button
                type="button"
                onClick={() => setActive(link)}
                className={`rounded-sm px-3 py-1.5 font-mono text-[11.5px] uppercase tracking-[0.06em] transition-colors ${
                  active === link
                    ? "bg-plum-500 text-paper-light"
                    : "text-ink-soft hover:bg-plum-50 hover:text-plum-500"
                }`}
              >
                {link}
              </button>
            </li>
          ))}
        </ul>

        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
          {active}
        </span>
      </div>

      {/* mobile menu */}
      <div
        id="erp-mobile-nav"
        className={`grid overflow-hidden border-t border-plum-500/10 bg-paper-light transition-[grid-template-rows] duration-300 ease-out md:hidden ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <ul className="min-h-0 divide-y divide-paper-line px-5">
          {links.map((link) => (
            <li key={link}>
              <button
                type="button"
                onClick={() => {
                  setActive(link);
                  setOpen(false);
                }}
                className={`block w-full py-2.5 text-left font-mono text-[12px] uppercase tracking-[0.08em] ${
                  active === link ? "text-plum-500" : "text-ink-soft"
                }`}
              >
                {link}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
