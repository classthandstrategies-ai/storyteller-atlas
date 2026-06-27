import Link from "next/link";
import {
  Feather,
  Search,
  PenLine,
  Check,
  Landmark,
  Moon,
  Code,
  ArrowRight,
  User,
  type LucideIcon,
} from "lucide-react";

export const metadata = {
  title: "About | Storyteller Atlas",
  description:
    "We're racing forgetting. An open, not-for-profit atlas of India's hyperlocal heritage — documented history and living legend, pinned to the places they belong.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-ink-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-maroon-500 via-saffron-500 to-gold-500 px-6 py-20 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white">
          <Feather className="h-8 w-8" strokeWidth={1.5} />
        </div>
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-saffron-100">
          Our mission
        </p>
        <h1
          className="mb-4 text-5xl font-bold text-white"
          style={{ fontFamily: "Georgia, serif" }}
        >
          We&apos;re racing forgetting.
        </h1>
        <p className="mx-auto max-w-2xl text-xl leading-relaxed text-saffron-100">
          Across India, the people who remember are growing older, and the
          stories that never made it into a book are slipping away with each
          generation.
        </p>
      </div>

      <div className="mx-auto max-w-4xl space-y-16 px-6 py-16">
        {/* Mission */}
        <section>
          <h2
            className="mb-5 text-3xl font-bold text-maroon-500"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Why we built this
          </h2>
          <div className="prose prose-stone max-w-none">
            <p className="text-lg leading-relaxed text-ink-900">
              Across India, the people who remember are growing older, the
              structures are weathering, and the stories that never made it into
              a book are slipping away with each generation. Most of this
              heritage is hyperlocal — too small for the textbooks, too precious
              to lose.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-ink-900">
              Storyteller Atlas is a place to keep it. Every story is pinned to
              the map of India, so the knowledge stays where it belongs — with
              the communities it came from, and free for anyone to find. We hold
              documented history to the standard of evidence, and we honour
              living legend as exactly what it is: the way a place remembers
              itself.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-ink-900">
              It is open-source and not-for-profit by design. No ads. No
              paywalls. No owner. What we build here belongs to everyone,
              forever.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section>
          <h2
            className="mb-8 text-3xl font-bold text-maroon-500"
            style={{ fontFamily: "Georgia, serif" }}
          >
            What we hold to
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {(
              [
                {
                  step: "1",
                  Icon: Search,
                  title: "Evidence where it's claimed",
                  desc: "Documented stories carry sources a reader can follow — inscriptions, gazetteers, ASI records, or reputable published accounts.",
                  color: "#EA580C",
                },
                {
                  step: "2",
                  Icon: PenLine,
                  title: "Respect where it's owed",
                  desc: "Elders, communities, and oral traditions are credited, never extracted. The stories belong to the places they come from.",
                  color: "#880E4F",
                },
                {
                  step: "3",
                  Icon: Check,
                  title: "Open by default",
                  desc: "The code is open-source; the knowledge is openly licensed. Free for all to read, and free for all to build.",
                  color: "#DAA520",
                },
              ] as {
                step: string;
                Icon: LucideIcon;
                title: string;
                desc: string;
                color: string;
              }[]
            ).map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-teal-100 bg-white p-6 text-center shadow-sm"
              >
                <div
                  className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white"
                  style={{ backgroundColor: item.color }}
                >
                  {item.step}
                </div>
                <div className="mb-3 flex justify-center">
                  <item.Icon
                    className="h-8 w-8"
                    style={{ color: item.color }}
                    strokeWidth={1.5}
                  />
                </div>
                <h3
                  className="mb-2 text-xl font-semibold text-ink-900"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-teal-700">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
          {/* Arrow connectors (desktop) */}
          <div className="mt-4 hidden items-center justify-center gap-2 text-teal-400 md:flex">
            <span className="flex flex-1 justify-end">
              <ArrowRight className="h-6 w-6" strokeWidth={1.5} />
            </span>
            <span className="flex flex-1 justify-center">
              <ArrowRight className="h-6 w-6" strokeWidth={1.5} />
            </span>
          </div>
        </section>

        {/* Two types of content */}
        <section>
          <h2
            className="mb-6 text-3xl font-bold text-maroon-500"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Two kinds of truth
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-saffron-50 p-6">
              <Landmark
                className="mb-3 h-9 w-9 text-teal-700"
                strokeWidth={1.5}
              />
              <h3
                className="mb-2 text-xl font-semibold text-ink-900"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Documented History
              </h3>
              <p className="text-sm leading-relaxed text-teal-800">
                Verifiable, sourced history — backed by inscriptions,
                gazetteers, ASI records, or reputable published accounts. If a
                reader could check it, it belongs here.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-200 px-3 py-1 text-xs font-medium text-teal-800">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> Expert
                  Verified
                </span>
              </div>
            </div>
            <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-6">
              <Moon
                className="mb-3 h-9 w-9 text-purple-600"
                strokeWidth={1.5}
              />
              <h3
                className="mb-2 text-xl font-semibold text-ink-900"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Living Legend
              </h3>
              <p className="text-sm leading-relaxed text-purple-800">
                Folklore, myth, and oral tradition — the stories passed mouth to
                mouth that may never reach a formal record, yet shape how a
                place understands itself. Flagged honestly, credited to who told
                them.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700">
                  <Moon className="h-3.5 w-3.5" strokeWidth={2} /> Living
                  Tradition
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Open Source Callout */}
        <section className="rounded-2xl bg-ink-900 p-8 text-center">
          <Code
            className="mx-auto mb-3 h-9 w-9 text-gold-400"
            strokeWidth={1.5}
          />
          <h2
            className="mb-3 text-2xl font-bold text-white"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Open source &amp; community built
          </h2>
          <p className="mx-auto mb-6 max-w-xl text-teal-200">
            Every line of code, every story, every correction is a community
            contribution. No ads, no paywalls, no owner — only the archive we
            keep together. Built with care for India.
          </p>
          <a
            href="https://github.com/storyteller-atlas"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-saffron-500 px-6 py-3 font-medium text-white transition-colors hover:bg-saffron-600"
          >
            <svg height="20" width="20" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            View on GitHub
          </a>
        </section>

        {/* Team Placeholder */}
        <section>
          <h2
            className="mb-6 text-3xl font-bold text-maroon-500"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Who builds it
          </h2>
          <p className="mb-6 text-base leading-relaxed text-teal-700">
            The Atlas is built and kept by travellers, scholars, translators,
            photographers, and locals from across India, writing the record
            together. There is no editorial board above the community — only
            people who care, and the standards we hold to. We are always looking
            for more hands.
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {["Contributor", "Contributor", "Contributor", "Contributor"].map(
              (_, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-teal-100 bg-teal-50 p-4 text-center"
                >
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-teal-200 text-teal-700">
                    <User className="h-6 w-6" strokeWidth={1.5} />
                  </div>
                  <p className="text-xs font-medium text-teal-600">Community</p>
                  <p className="text-xs text-teal-500">Contributor</p>
                </div>
              )
            )}
          </div>
          <p className="mt-4 text-center text-sm text-teal-500">
            This only works if we build it together.{" "}
            <Link href="/contribute" className="text-saffron-500 underline">
              Add your first story
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
