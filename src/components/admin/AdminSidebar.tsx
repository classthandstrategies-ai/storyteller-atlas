"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Library, Pencil, Users, Building2, Settings,
  TrendingUp, Menu, X, ArrowLeft, type LucideIcon,
} from "lucide-react";

const navSections: {
  label: string;
  items: { href: string; label: string; icon: LucideIcon }[];
}[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/stories",     label: "Story Queue", icon: Library },
      { href: "/admin/corrections", label: "Corrections", icon: Pencil },
    ],
  },
  {
    label: "Users",
    items: [
      { href: "/admin/users", label: "User Directory", icon: Users },
    ],
  },
  {
    label: "Towns",
    items: [{ href: "/admin/towns", label: "Town Manager", icon: Building2 }],
  },
  {
    label: "Data",
    items: [
      { href: "/admin/data-engine", label: "Data Engine", icon: Settings },
    ],
  },
  {
    label: "Analytics",
    items: [
      { href: "/admin/analytics/growth", label: "Growth", icon: TrendingUp },
    ],
  },
];

export default function AdminSidebar() {
  const pathname   = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-ink-900">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/8">
        <Link href="/admin" className="flex flex-col gap-0.5">
          <span className="font-serif text-base text-white leading-tight">Storyteller Atlas</span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/25">Admin Console</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2.5">
        {navSections.map((section) => (
          <div key={section.label} className="mb-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/20 px-2.5 mb-1.5">
              {section.label}
            </p>
            {section.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors mb-0.5",
                  isActive(item.href)
                    ? "bg-white/10 text-white border-r-2 border-saffron-500"
                    : "text-white/45 hover:bg-white/6 hover:text-white/80"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/8">
        <Link href="/" className="flex items-center gap-1.5 text-xs text-white/25 hover:text-white/60 transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          Back to Atlas
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-ink-900 text-white"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle sidebar"
      >
        {mobileOpen ? (
          <X className="h-5 w-5" strokeWidth={2} />
        ) : (
          <Menu className="h-5 w-5" strokeWidth={2} />
        )}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile sidebar */}
      <aside className={cn(
        "md:hidden fixed top-0 left-0 z-40 w-60 h-full transition-transform duration-200",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-52 flex-shrink-0 flex-col h-full">
        {sidebarContent}
      </aside>
    </>
  );
}
