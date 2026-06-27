import Link from "next/link";
import {
  Feather,
  MapPin,
  ScrollText,
  Sparkles,
  BookOpen,
  Copy,
  Compass,
  PenLine,
  ShieldCheck,
  Award,
  ArrowRight,
  Quote,
  type LucideIcon,
  Map as MapIcon,
  Clock,
  Mic,
  Route,
  Users,
  Heart,
  Palette,
  BadgeCheck,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  eraMeta,
  categoryMeta,
  storyTypeMeta,
  type Era,
  type Category,
  type AppRole,
} from "@/lib/theme";

export const metadata = {
  title: "Contributor Guide – Storyteller Atlas",
  description:
    "Everything you need to start documenting India's hyperlocal heritage on Storyteller Atlas — what we are, how to write, and how to contribute your first story.",
};

/* ── Contribution template (copy-paste) ─────────────────────────── */
const CONTRIBUTION_TEMPLATE = `Title:        A clear, evocative name for the story
Town:         Town name, State
Era:          Ancient | Classical | Medieval | Mughal | Colonial | Post-Independence | Timeless
Category:     Temple & Monument | Battle & War | Folk Tale | Freedom Struggle | …
Story Type:   documented | legend

Summary:
  One or two sentences a reader sees before opening the story.

Body:
  The full story. Set the scene — what does the place look, sound,
  and feel like? Name people, dates, and landmarks where you know
  them. Mark what is known versus what is believed.

Sources / Citations:
  - Documented stories need at least one verifiable source:
    a book + page, a gazetteer, an ASI record, an academic paper,
    or a reputable site URL.
  - For a Living Legend, note the oral tradition instead:
    "As told by the elders of <village>" or "Recorded from <name>, 2024."`;

const eraOrder: Era[] = [
  "ancient",
  "classical",
  "medieval",
  "mughal",
  "colonial",
  "post_independence",
  "timeless",
];
const categoryOrder: Category[] = [
  "temple_monument",
  "battle_war",
  "cultural_festival",
  "trade_commerce",
  "mythology_legend",
  "colonial_era",
  "freedom_struggle",
  "natural_history",
  "folk_tale",
  "archaeological",
];

type RoleInfo = {
  role: AppRole;
  label: string;
  icon: string;
  blurb: string;
  unlock: string;
};
const roles: RoleInfo[] = [
  {
    role: "explorer",
    label: "Explorer",
    icon: "🧭",
    blurb: "Everyone begins here: reading, reacting, bookmarking.",
    unlock: "Join the Atlas",
  },
  {
    role: "storyteller",
    label: "Storyteller",
    icon: "✍️",
    blurb: "You're publishing stories and documenting elders.",
    unlock: "Contribute stories",
  },
  {
    role: "curator",
    label: "Curator",
    icon: "🪶",
    blurb: "Trusted to review, verify, and strengthen the archive.",
    unlock: "Earn community trust",
  },
  {
    role: "guardian",
    label: "Guardian",
    icon: "🛡️",
    blurb:
      "A steward of a region's heritage, mentoring others and protecting the record.",
    unlock: "Sustained stewardship",
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow mb-3 text-saffron-600">{children}</p>;
}

export default function GuidePage({
  searchParams,
}: {
  searchParams: { welcome?: string };
}) {
  const isWelcome = searchParams?.welcome === "1";

  return (
    <div className="min-h-screen bg-ink-50">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="atlas-hero atlas-contours text-white">
        <div className="mx-auto max-w-4xl px-6 py-20 md:py-28">
          {isWelcome && (
            <div className="bg-white/12 mb-8 inline-flex animate-[fade-in_0.5s_ease-out] items-center gap-2.5 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
              <span className="text-base">🙏</span>
              Welcome to the Atlas — your account is ready. Here&apos;s how to
              begin.
            </div>
          )}

          <div className="bg-white/12 mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 text-gold-300">
            <Feather className="h-7 w-7" strokeWidth={1.5} />
          </div>

          <SectionLabel>
            <span className="text-gold-300">The Contributor Guide</span>
          </SectionLabel>
          <h1 className="font-serif text-4xl leading-[1.05] text-white md:text-6xl">
            Help us map the memory of India, one town at a time.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80 md:text-xl">
            Storyteller Atlas is a community archive where every story is pinned
            to a real Indian town. This guide is everything you need to add your
            first — what we&apos;re building, how to write it, and the standards
            that keep it trustworthy.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="gold">
              <Link href="/contribute">
                Start contributing <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <a
              href="#template"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-base font-medium text-white/90 transition-colors hover:bg-white/10"
            >
              <Copy className="h-4 w-4" /> Jump to the template
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-20 px-6 py-16 md:py-20">
        {/* ── What Storyteller Atlas is ──────────────────────────── */}
        <section>
          <SectionLabel>What this is</SectionLabel>
          <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">
            A story for every town
          </h2>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-ink-800">
            <p>
              India&apos;s history doesn&apos;t live only in textbooks and
              capitals. It lives in the stepwell behind the bus stand, the
              festival only one valley keeps, the grandmother who remembers what
              stood here before the highway. That hyperlocal heritage is
              disappearing faster than anyone is writing it down.
            </p>
            <p>
              Storyteller Atlas exists to catch it. Every contribution is{" "}
              <strong className="font-semibold text-ink-900">
                pinned to a real Indian town
              </strong>
              , so the archive grows into a living map — searchable by place,
              era, and theme. It is{" "}
              <strong className="font-semibold text-ink-900">
                open-source and not-for-profit
              </strong>
              : no ads, no paywalls, no owner. The knowledge belongs to the
              communities it comes from.
            </p>
            <p>
              New here? The{" "}
              <Link
                href="/about"
                className="font-medium text-teal-700 hover:underline"
              >
                About page
              </Link>{" "}
              tells the fuller story of our mission, and the{" "}
              <Link
                href="/guidelines"
                className="font-medium text-teal-700 hover:underline"
              >
                Community Guidelines
              </Link>{" "}
              cover the ethics we all hold to.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {(
              [
                {
                  Icon: MapPin,
                  title: "Pinned to place",
                  desc: "Every story belongs to a town with real coordinates on the map.",
                },
                {
                  Icon: BookOpen,
                  title: "Open & free",
                  desc: "Open-source code, openly licensed knowledge, free for all to read.",
                },
                {
                  Icon: Compass,
                  title: "Community-led",
                  desc: "Travellers, scholars, and locals build the archive together.",
                },
              ] as { Icon: LucideIcon; title: string; desc: string }[]
            ).map((c) => (
              <div
                key={c.title}
                className="card-engraved rounded-2xl bg-card p-5"
              >
                <c.Icon
                  className="mb-3 h-6 w-6 text-teal-700"
                  strokeWidth={1.5}
                />
                <h3 className="font-serif text-lg text-ink-900">{c.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-500">
                  {c.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <Separator className="bg-ink-200" />

        {/* ── Ways to explore ────────────────────────────────────── */}
        <section>
          <SectionLabel>Ways to explore</SectionLabel>
          <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">
            Five ways into the archive
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800">
            Before you write, wander. The Atlas is built to be explored by
            place, by era, and by theme — each route surfaces stories you&apos;d
            never find by searching alone.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                {
                  Icon: MapIcon,
                  title: "Interactive Map",
                  desc: "Every story pinned to its real town across India — pan, zoom, and filter by era or theme.",
                  href: "/map",
                },
                {
                  Icon: Landmark,
                  title: "Towns",
                  desc: "Browse places and the stories, elders, tours, and timelines tied to each one.",
                  href: "/towns",
                },
                {
                  Icon: Clock,
                  title: "Timeline",
                  desc: "Travel through the eras, from Ancient to Post-Independence.",
                  href: "/timeline",
                },
                {
                  Icon: Compass,
                  title: "Explore by theme",
                  desc: "Filter by category, era, dynasty, or tag to follow a thread.",
                  href: "/explore",
                },
                {
                  Icon: Sparkles,
                  title: "Discover",
                  desc: "A story of the day and a “surprise me” for serendipitous finds.",
                  href: "/discover",
                },
                {
                  Icon: Route,
                  title: "Walking Tours",
                  desc: "GPS-guided routes that string heritage stops into a journey on foot.",
                  href: "/tours",
                },
              ] as {
                Icon: LucideIcon;
                title: string;
                desc: string;
                href: string;
              }[]
            ).map((c) => (
              <Link
                key={c.title}
                href={c.href}
                className="card-engraved group rounded-2xl bg-card p-5 transition-colors hover:border-teal-300"
              >
                <c.Icon
                  className="mb-3 h-6 w-6 text-teal-700"
                  strokeWidth={1.5}
                />
                <h3 className="font-serif text-lg text-ink-900 group-hover:text-teal-700">
                  {c.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-500">
                  {c.desc}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <Separator className="bg-ink-200" />

        {/* ── Two narrative modes ────────────────────────────────── */}
        <section>
          <SectionLabel>Two narrative modes</SectionLabel>
          <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">
            Documented History &amp; Living Legend
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800">
            Heritage comes in two forms, and the Atlas honours both. When you
            write, you choose which kind of story you&apos;re telling — and that
            choice sets the standard your story is held to.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Documented */}
            <div className="overflow-hidden rounded-2xl border border-ink-200 bg-card">
              <div className="parchment border-b border-ink-200 px-6 py-5">
                <div className="flex items-center gap-3">
                  <span className="text-2xl" aria-hidden>
                    {storyTypeMeta.documented.icon}
                  </span>
                  <h3 className="font-serif text-xl text-ink-900">
                    {storyTypeMeta.documented.label}
                  </h3>
                </div>
              </div>
              <div className="space-y-3 p-6 leading-relaxed text-ink-700">
                <p>
                  Verifiable, sourced history — backed by inscriptions,
                  gazetteers, ASI records, or reputable published accounts. If a
                  reader could check it, it belongs here.
                </p>
                <p className="text-sm">
                  <strong className="text-emerald-700">Use it when:</strong> you
                  can cite where the facts come from, and a reader could check
                  them.{" "}
                  <strong className="text-ink-900">
                    Requires at least one source.
                  </strong>
                </p>
              </div>
            </div>

            {/* Legend */}
            <div className="overflow-hidden rounded-2xl border border-ink-200 bg-card">
              <div className="legend-bg border-b border-ink-200 px-6 py-5">
                <div className="flex items-center gap-3">
                  <span className="text-2xl" aria-hidden>
                    {storyTypeMeta.legend.icon}
                  </span>
                  <h3 className="font-serif text-xl text-ink-900">
                    {storyTypeMeta.legend.label}
                  </h3>
                </div>
              </div>
              <div className="space-y-3 p-6 leading-relaxed text-ink-700">
                <p>
                  Folklore, myth, and oral tradition — the stories passed mouth
                  to mouth that may never reach a formal record, yet shape how a
                  place understands itself.
                </p>
                <p className="text-sm">
                  <strong className="text-purple-700">Use it when:</strong> the
                  story lives in memory rather than documents.{" "}
                  <strong className="text-ink-900">
                    Flag it as oral tradition
                  </strong>{" "}
                  and credit who you heard it from.
                </p>
              </div>
            </div>
          </div>
        </section>

        <Separator className="bg-ink-200" />

        {/* ── Copy-paste template ────────────────────────────────── */}
        <section id="template" className="scroll-mt-24">
          <SectionLabel>Your starting point</SectionLabel>
          <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">
            The contribution template
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800">
            Copy this, fill it in offline or in your notes, then paste the
            pieces into the{" "}
            <Link
              href="/contribute"
              className="font-medium text-teal-700 hover:underline"
            >
              contribute form
            </Link>
            . It mirrors exactly the fields we ask for.
          </p>

          <div className="mt-7 overflow-hidden rounded-2xl border border-ink-200 bg-ink-900 shadow-sm">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="eyebrow text-white/50">story-template.txt</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-white/40">
                <Copy className="h-3.5 w-3.5" /> select all &amp; copy
              </span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-sm leading-relaxed text-teal-100 selection:bg-saffron-500/40">
              {CONTRIBUTION_TEMPLATE}
            </pre>
          </div>

          {/* Field reference using real domain vocabulary */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-ink-200 bg-ink-50 p-6">
              <h3 className="mb-3 font-serif text-lg text-ink-900">
                Era options
              </h3>
              <ul className="space-y-2">
                {eraOrder.map((e) => (
                  <li
                    key={e}
                    className="flex items-baseline justify-between gap-3 text-sm"
                  >
                    <span className="font-medium text-ink-800">
                      {eraMeta[e].label}
                    </span>
                    <span className="font-mono text-xs text-ink-400">
                      {eraMeta[e].period}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-ink-200 bg-ink-50 p-6">
              <h3 className="mb-3 font-serif text-lg text-ink-900">
                Category options
              </h3>
              <ul className="grid grid-cols-1 gap-2">
                {categoryOrder.map((c) => (
                  <li
                    key={c}
                    className="flex items-center gap-2.5 text-sm text-ink-800"
                  >
                    <span className="text-base" aria-hidden>
                      {categoryMeta[c].icon}
                    </span>
                    <span className="font-medium">{categoryMeta[c].label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <Separator className="bg-ink-200" />

        {/* ── How to draft well ──────────────────────────────────── */}
        <section>
          <SectionLabel>Craft</SectionLabel>
          <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">
            How to draft a story worth keeping
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800">
            You don&apos;t need to be a scholar — you need to be honest and
            specific. A few principles keep the Atlas trustworthy.
          </p>

          <div className="mt-8 space-y-4">
            {(
              [
                {
                  Icon: PenLine,
                  title: "Be specific and vivid",
                  desc: "Real names, dates, and places where you know them. Bring in what the place looks, sounds, and smells like — sensory detail makes history breathe.",
                },
                {
                  Icon: ShieldCheck,
                  title: "Stay neutral and fair",
                  desc: "Document heritage; don't take sides. Where communities remember an event differently, present the perspectives rather than ruling between them.",
                },
                {
                  Icon: ScrollText,
                  title: "Cite sources for documented history",
                  desc: "At least one verifiable source — a book and page, a gazetteer, an ASI record, an academic paper, or a reputable site.",
                },
                {
                  Icon: Quote,
                  title: "Flag oral tradition honestly",
                  desc: "Writing a legend? Say so plainly. Distinguish what is known from what is believed — 'local tradition holds that…'.",
                },
              ] as { Icon: LucideIcon; title: string; desc: string }[]
            ).map((p) => (
              <div
                key={p.title}
                className="card-engraved flex items-start gap-4 rounded-2xl bg-card p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-700/10 text-teal-700">
                  <p.Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-ink-900">{p.title}</h3>
                  <p className="mt-1 leading-relaxed text-ink-600">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-ink-500">
            For the full ethics of documenting elders, verification, and what
            isn&apos;t allowed, read the{" "}
            <Link
              href="/guidelines"
              className="font-medium text-teal-700 hover:underline"
            >
              Community Guidelines
            </Link>
            .
          </p>
        </section>

        <Separator className="bg-ink-200" />

        {/* ── Heritage points & roles ────────────────────────────── */}
        <section>
          <SectionLabel>Heritage points &amp; roles</SectionLabel>
          <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">
            Grow from explorer to guardian
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800">
            Every contribution earns heritage points, and points open new roles.
            It isn&apos;t about leaderboards — it&apos;s about trust. The more
            you give to the archive, the more you&apos;re entrusted to shape and
            protect it.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {roles.map((r, i) => (
              <div
                key={r.role}
                className={cn(
                  "relative rounded-2xl border border-ink-200 bg-card p-5",
                  i === 0 && "ring-1 ring-saffron-500/40"
                )}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-2xl" aria-hidden>
                    {r.icon}
                  </span>
                  <span className="eyebrow text-ink-300">Step {i + 1}</span>
                </div>
                <h3 className="font-serif text-lg text-ink-900">{r.label}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                  {r.blurb}
                </p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
                  <Award className="h-3.5 w-3.5" strokeWidth={2} /> {r.unlock}
                </p>
              </div>
            ))}
          </div>
        </section>

        <Separator className="bg-ink-200" />

        {/* ── More ways to contribute ────────────────────────────── */}
        <section>
          <SectionLabel>More ways to contribute</SectionLabel>
          <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">
            Stories are just the beginning
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800">
            Heritage lives in places, people, and journeys too. However you know
            a town, there&apos;s a way to add what you carry.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(
              [
                {
                  Icon: Feather,
                  title: "Write a story",
                  desc: "Document a piece of history or a living legend, pinned to its town.",
                  href: "/contribute",
                },
                {
                  Icon: MapPin,
                  title: "Add a town",
                  desc: "Put a new place on the map so others can pin their stories to it.",
                  href: "/contribute/town",
                },
                {
                  Icon: Users,
                  title: "Document an elder",
                  desc: "Honour someone who carries living memory of a place or craft.",
                  href: "/contribute/elder",
                },
                {
                  Icon: Mic,
                  title: "Record an oral history",
                  desc: "Transcribe a conversation, link audio, and tie it to a story.",
                  href: "/contribute/oral-history",
                },
                {
                  Icon: Route,
                  title: "Create a walking tour",
                  desc: "Map a GPS route of heritage stops for travellers to follow.",
                  href: "/contribute/tour",
                },
              ] as {
                Icon: LucideIcon;
                title: string;
                desc: string;
                href: string;
              }[]
            ).map((c) => (
              <Link
                key={c.title}
                href={c.href}
                className="card-engraved group flex items-start gap-4 rounded-2xl bg-card p-5 transition-colors hover:border-teal-300"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-700/10 text-teal-700">
                  <c.Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-ink-900 group-hover:text-teal-700">
                    {c.title}
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-500">
                    {c.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <Separator className="bg-ink-200" />

        {/* ── Community & trust ──────────────────────────────────── */}
        <section>
          <SectionLabel>Community &amp; trust</SectionLabel>
          <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">
            How the archive keeps itself honest
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800">
            No single editor owns the truth here. The community reads, reacts,
            verifies, and gently corrects — so the Atlas grows more trustworthy
            with every contributor.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {(
              [
                {
                  Icon: Heart,
                  title: "React with meaning",
                  desc: "Mark a story as illuminating 🪔, sacred 🛕, brave ⚔️, well-documented 📜, or respectful 🙏.",
                },
                {
                  Icon: BadgeCheck,
                  title: "Verify & correct",
                  desc: "Confirm or dispute a story, and suggest corrections — curators review what the community surfaces.",
                },
                {
                  Icon: Award,
                  title: "Earn trust over time",
                  desc: "Contributions earn heritage points that open new roles, from Explorer to Guardian (above).",
                },
              ] as { Icon: LucideIcon; title: string; desc: string }[]
            ).map((c) => (
              <div
                key={c.title}
                className="card-engraved rounded-2xl bg-card p-5"
              >
                <c.Icon
                  className="mb-3 h-6 w-6 text-teal-700"
                  strokeWidth={1.5}
                />
                <h3 className="font-serif text-lg text-ink-900">{c.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-500">
                  {c.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <Separator className="bg-ink-200" />

        {/* ── Make it yours (themes) ─────────────────────────────── */}
        <section>
          <SectionLabel>Make it yours</SectionLabel>
          <div className="flex flex-col items-start gap-5 rounded-2xl border border-ink-200 bg-card p-6 sm:flex-row md:p-8">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-700/10 text-teal-700">
              <Palette className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="font-serif text-2xl text-ink-900">
                Themes that follow the seasons
              </h2>
              <p className="mt-2 leading-relaxed text-ink-700">
                The Atlas can shift its colours with the Indian{" "}
                <span className="font-mono text-sm">ऋतु</span> (season) wherever
                you are — spring blossom, monsoon indigo, autumn marigold.
                Prefer a fixed look? Pick a signature theme like{" "}
                <strong className="text-ink-900">Royal</strong>,{" "}
                <strong className="text-ink-900">Sepia</strong>, or the dark{" "}
                <strong className="text-ink-900">Midnight</strong> from the
                theme switcher in the top bar. Your choice is remembered; choose{" "}
                <em>Auto · Seasonal</em> any time to let it drift with the year
                again.
              </p>
            </div>
          </div>
        </section>

        {/* ── CTA ────────────────────────────────────────────────── */}
        <section className="atlas-hero rounded-3xl px-8 py-12 text-center text-white md:px-12 md:py-14">
          <div className="bg-white/12 mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 text-gold-300">
            <Sparkles className="h-7 w-7" strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-3xl text-white md:text-4xl">
            Your town has a story. Tell it.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-white/80">
            Somewhere, someone is searching for exactly the history you carry.
            Put it on the map.
          </p>
          <div className="mt-8">
            <Button asChild size="lg" variant="gold">
              <Link href="/contribute">
                Contribute your first story <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
