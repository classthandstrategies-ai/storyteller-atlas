import Link from "next/link";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface FooterColumn {
  heading: string;
  links: { label: string; href: string }[];
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const COLUMNS: FooterColumn[] = [
  {
    heading: "Explore",
    links: [
      { label: "Browse stories", href: "/explore" },
      { label: "Heritage map", href: "/map" },
      { label: "Towns & villages", href: "/towns" },
      { label: "Walking tours", href: "/tours" },
    ],
  },
  {
    heading: "Contribute",
    links: [
      { label: "Contributor guide", href: "/guide" },
      { label: "Submit a story", href: "/contribute" },
      { label: "Document an elder", href: "/contribute/elder" },
      { label: "Create a tour", href: "/contribute/tour" },
    ],
  },
  {
    heading: "Community",
    links: [
      { label: "Challenges", href: "/challenges" },
      { label: "Leaderboard", href: "/leaderboard" },
      { label: "Discover", href: "/discover" },
    ],
  },
  {
    heading: "About",
    links: [
      { label: "Our mission", href: "/about" },
      { label: "Community guidelines", href: "/guidelines" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];

const CURRENT_YEAR = new Date().getFullYear();

// ---------------------------------------------------------------------------
// Footer component (Server Component — no "use client")
// ---------------------------------------------------------------------------
export function Footer() {
  return (
    <footer className="bg-teal-700 text-white/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main content */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand column */}
          <div className="space-y-4 lg:col-span-1">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 font-serif text-xl text-gold-400 transition-colors hover:text-gold-300"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-saffron-500 transition-transform group-hover:scale-125"
              />
              <span>Storyteller Atlas</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/45">
              Preserving India&apos;s living heritage, one story at a time.
            </p>
            {/* Social / optional icons placeholder */}
            <div className="flex gap-3 pt-1">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="text-white/30 transition-colors hover:text-white/80"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.13 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58C20.57 21.8 24 17.3 24 12 24 5.37 18.63 0 12 0z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Link columns */}
          {COLUMNS.map((col) => (
            <div key={col.heading} className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-white/35">
                {col.heading}
              </h3>
              <ul className="space-y-2">
                {col.links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-white/55 transition-colors hover:text-white"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-white/30 sm:flex-row">
          <p>
            Open source&nbsp;&bull;&nbsp;Not for profit&nbsp;&bull;&nbsp;Made in
            India
          </p>
          <p>
            &copy; {CURRENT_YEAR} Storyteller Atlas. The stories belong to the
            communities they come from.
          </p>
        </div>
      </div>
    </footer>
  );
}
