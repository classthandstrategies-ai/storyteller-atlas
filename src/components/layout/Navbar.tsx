"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Session } from "@supabase/supabase-js";
import { RituThemeSwitcher } from "./RituThemeSwitcher";

// ── Types ──────────────────────────────────────────────────────
interface NavLink { label: string; href: string }

// ── Constants ─────────────────────────────────────────────────
const NAV_LINKS: NavLink[] = [
  { label: "Explore",   href: "/explore"   },
  { label: "Map",       href: "/map"        },
  { label: "Timeline",  href: "/timeline"   },
  { label: "Towns",     href: "/towns"      },
  { label: "Elders",    href: "/elders"     },
  { label: "Tours",     href: "/tours"      },
];

// ── Logo ───────────────────────────────────────────────────────
function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 group">
      {/* Saffron dot */}
      <span className="w-2 h-2 rounded-full bg-saffron-500 group-hover:scale-125 transition-transform" />
      <span className="font-serif text-[19px] text-white tracking-tight leading-none">
        Storyteller Atlas
      </span>
    </Link>
  );
}

// ── Desktop nav links ──────────────────────────────────────────
function DesktopNavLinks({ pathname }: { pathname: string }) {
  return (
    <nav className="hidden md:flex items-center gap-0.5" aria-label="Main navigation">
      {NAV_LINKS.map(({ label, href }) => {
        const isActive = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={[
              "px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-150",
              isActive
                ? "bg-white/10 text-white font-semibold"
                : "text-white/55 hover:text-white hover:bg-white/8",
            ].join(" ")}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

// ── Auth buttons ───────────────────────────────────────────────
function AuthButtons({ session }: { session: Session | null }) {
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (session) {
    const displayName =
      (session.user.user_metadata?.display_name as string | undefined) ??
      session.user.email?.split("@")[0] ??
      "U";
    const avatarUrl = session.user.user_metadata?.avatar_url as string | undefined;

    return (
      <div className="relative group">
        <button
          type="button"
          aria-label="Open user menu"
          className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 hover:border-white/30 transition-all"
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={displayName} width={24} height={24} className="rounded-full w-6 h-6 object-cover" />
          ) : (
            <span className="w-6 h-6 rounded-full bg-saffron-500 flex items-center justify-center text-xs font-bold text-white">
              {displayName[0]?.toUpperCase() ?? "U"}
            </span>
          )}
          <span className="text-[13px] font-medium text-white/80 hidden sm:block">{displayName}</span>
        </button>

        {/* Dropdown */}
        <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl border border-ink-200 bg-ink-50 shadow-xl opacity-0 invisible group-focus-within:opacity-100 group-focus-within:visible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-ink-200">
            <p className="text-sm font-semibold text-ink-900 truncate">{displayName}</p>
            <p className="text-xs text-ink-500 truncate">{session.user.email}</p>
          </div>
          <nav className="py-1.5">
            {[
              { label: "My Profile",  href: "/profile"    },
              { label: "Leaderboard", href: "/leaderboard" },
              { label: "Contribute",  href: "/contribute"  },
            ].map(({ label, href }) => (
              <Link key={href} href={href} className="block px-4 py-2 text-sm text-ink-700 hover:bg-teal-50 hover:text-teal-700 transition-colors">
                {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              Sign Out
            </button>
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/auth/login"
        className="px-3.5 py-1.5 text-[13px] font-medium text-white/65 hover:text-white transition-colors"
      >
        Sign In
      </Link>
      <Link
        href="/contribute"
        className="px-4 py-1.5 text-[13px] font-bold rounded-full bg-saffron-500 text-white hover:bg-saffron-600 transition-colors"
      >
        Contribute
      </Link>
    </div>
  );
}

// ── Mobile menu ────────────────────────────────────────────────
function MobileMenu({
  open, onClose, pathname, session,
}: {
  open: boolean; onClose: () => void; pathname: string; session: Session | null;
}) {
  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label="Mobile navigation"
        className="fixed inset-y-0 left-0 z-50 w-72 bg-teal-700 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <Logo />
          <button type="button" onClick={onClose} aria-label="Close menu"
            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        {/* Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-0.5">
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link key={href} href={href} onClick={onClose}
                className={[
                  "flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive ? "bg-white/12 text-white" : "text-white/60 hover:bg-white/8 hover:text-white",
                ].join(" ")}>
                {label}
              </Link>
            );
          })}
        </nav>
        {/* Theme */}
        <div className="border-t border-white/10 px-4 py-4 flex items-center justify-between">
          <span className="text-sm font-medium text-white/70">Theme</span>
          <RituThemeSwitcher />
        </div>
        {/* Auth */}
        <div className="border-t border-white/10 px-4 py-4">
          {session ? (
            <Link href="/profile" onClick={onClose} className="text-sm font-medium text-white/70 hover:text-white transition-colors">
              My Profile →
            </Link>
          ) : (
            <div className="flex flex-col gap-2">
              <Link href="/auth/login" onClick={onClose}
                className="text-center px-4 py-2.5 text-sm font-medium rounded-xl border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-colors">
                Sign In
              </Link>
              <Link href="/contribute" onClick={onClose}
                className="text-center px-4 py-2.5 text-sm font-bold rounded-xl bg-saffron-500 text-white hover:bg-saffron-600 transition-colors">
                Contribute
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ── Main Navbar ────────────────────────────────────────────────
export function Navbar() {
  const pathname  = usePathname();
  const [session, setSession]     = useState<Session | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-teal-700">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-[58px] items-center justify-between gap-4">
            {/* Left: hamburger + logo */}
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Open navigation menu"
                className="md:hidden p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                onClick={() => setMobileOpen(true)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="4" x2="20" y1="6" y2="6" />
                  <line x1="4" x2="20" y1="12" y2="12" />
                  <line x1="4" x2="20" y1="18" y2="18" />
                </svg>
              </button>
              <Logo />
            </div>

            {/* Center: desktop nav */}
            <DesktopNavLinks pathname={pathname} />

            {/* Right: seasonal theme + auth */}
            <div className="flex items-center gap-2 sm:gap-3">
              <RituThemeSwitcher />
              <AuthButtons session={session} />
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} pathname={pathname} session={session} />
    </>
  );
}
