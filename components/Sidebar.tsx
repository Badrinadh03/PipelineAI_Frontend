"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BellRing, Settings, Zap } from "lucide-react";

const nav = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/alerts", icon: BellRing, label: "Alerts" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-56 bg-bg-surface border-r border-bg-border flex flex-col z-40">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-bg-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-accent-cyan/10 border border-accent-cyan/30 flex items-center justify-center">
            <Zap size={14} className="text-accent-cyan" />
          </div>
          <div>
            <p className="text-text-primary font-semibold text-sm leading-tight">AirDebug</p>
            <p className="text-text-muted text-[10px] font-mono uppercase tracking-widest">AI Monitor</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-150 group ${
                active
                  ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20"
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated"
              }`}
            >
              <Icon size={15} className={active ? "text-accent-cyan" : "text-text-muted group-hover:text-text-secondary"} />
              <span className="font-medium">{label}</span>
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-accent-cyan" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-bg-border">
        <p className="text-text-muted text-[10px] font-mono">v1.0.0 · gpt-4o</p>
      </div>
    </aside>
  );
}
