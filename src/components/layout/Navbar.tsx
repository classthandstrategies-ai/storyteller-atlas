"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Session } from "@supabase/supabase-js";
import { RituThemeSwitcher } from "./RituThemeSwitcher";

// ── Types ──────────────────────────────────────────────────────
interface NavLink {
  label: string;
  href: string;
}

// ── Constants ─────────────────────────────────────────────────
const NAV_LINKS: NavLink[] = [
  { label: "Explore", href: "/explore" },
  { label: "Map", href: "/map" },
  { label: "Timeline", href: "/timeline" },
  { label: "Towns", href: "/towns" },
  { label: "Elders", href: "/elders" },
  { label: "Tours", href: "/tours" },
];

// ── Logo ───────────────────────────────────────────────────────
function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      {/* Saffron dot */}
      <span className="h-2 w-2 rounded-full bg-saffron-500 transition-transform group-hover:scale-125" />
      <span className="font-serif text-[19px] leading-none tracking-tight text-white">
        Storyteller Atlas
      </span>
    </Link>
  );
}

// ── Desktop nav links ──────────────────────────────────────────
function DesktopNavLinks({ pathname }: { pathname: string }) {
  return (
    <nav
      className="hidden items-center gap-0.5 md:flex"
      aria-label="Main navigation"
    >
      {NAV_LINKS.map(({ label, href }) => {
        const isActive = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={[
              "rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-150",
              isActive
                ? "bg-white/10 font-semibold text-white"
                : "hover:bg-white/8 text-white/55 hover:text-white",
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
    const avatarUrl = session.user.user_metadata?.avatar_url as
      | string
      | undefined;

    return (
      <div className="group relative">
        <button
          type="button"
          aria-label="Open user menu"
          className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 transition-all hover:border-white/30"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-saffron-500 text-xs font-bold text-white">
              {displayName[0]?.toUpperCase() ?? "U"}
            </span>
          )}
          <span className="hidden text-[13px] font-medium text-white/80 sm:block">
            {displayName}
          </span>
        </button>

        {/* Dropdown */}
        <div className="invisible absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-ink-200 bg-ink-50 opacity-0 shadow-xl transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
          <div className="border-b border-ink-200 px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink-900">
              {displayName}
            </p>
            <p className="truncate text-xs text-ink-500">
              {session.user.email}
            </p>
          </div>
          <nav className="py-1.5">
            {[
              { label: "My profile", href: "/profile" },
              { label: "Leaderboard", href: "/leaderboard" },
              { label: "Contribute", href: "/contribute" },
            ].map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="block px-4 py-2 text-sm text-ink-700 transition-colors hover:bg-teal-50 hover:text-teal-700"
              >
                {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
            >
              Sign out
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
        className="px-3.5 py-1.5 text-[13px] font-medium text-white/65 transition-colors hover:text-white"
      >
        Sign in
      </Link>
      <Link
        href="/contribute"
        className="rounded-full bg-saffron-500 px-4 py-1.5 text-[13px] font-bold text-white transition-colors hover:bg-saffron-600"
      >
        Contribute
      </Link>
    </div>
  );
}

// ── Mobile menu ────────────────────────────────────────────────
function MobileMenu({
  open,
  onClose,
  pathname,
  session,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  session: Session | null;
}) {
  if (!open) return null;
  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-teal-700 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        {/* Links */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-5">
          {NAV_LINKS.map(({ label, href }) => {
            const isActive =
              pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={[
                  "flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-white/12 text-white"
                    : "hover:bg-white/8 text-white/60 hover:text-white",
                ].join(" ")}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        {/* Theme */}
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-4">
          <span className="text-sm font-medium text-white/70">Theme</span>
          <RituThemeSwitcher />
        </div>
        {/* Auth */}
        <div className="border-t border-white/10 px-4 py-4">
          {session ? (
            <Link
              href="/profile"
              onClick={onClose}
              className="text-sm font-medium text-white/70 transition-colors hover:text-white"
            >
              My profile →
            </Link>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                href="/auth/login"
                onClick={onClose}
                className="rounded-xl border border-white/20 px-4 py-2.5 text-center text-sm font-medium text-white/70 transition-colors hover:border-white/40 hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/contribute"
                onClick={onClose}
                className="rounded-xl bg-saffron-500 px-4 py-2.5 text-center text-sm font-bold text-white transition-colors hover:bg-saffron-600"
              >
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
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => setSession(session));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-teal-700">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-[58px] items-center justify-between gap-4">
            {/* Left: hamburger + logo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation menu"
                className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white md:hidden"
                onClick={() => setMobileOpen(true)}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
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

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
        session={session}
      />
    </>
  );
}
