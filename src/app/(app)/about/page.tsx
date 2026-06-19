import Link from "next/link";
import {
  Feather, Search, PenLine, Check, Landmark, Moon, Code, ArrowRight, User,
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
      <div className="bg-gradient-to-br from-maroon-500 via-saffron-500 to-gold-500 py-20 px-6 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white">
          <Feather className="h-8 w-8" strokeWidth={1.5} />
        </div>
        <p className="text-saffron-100 text-sm uppercase tracking-[0.2em] font-medium mb-4">
          Our mission
        </p>
        <h1
          className="text-5xl font-bold text-white mb-4"
          style={{ fontFamily: "Georgia, serif" }}
        >
          We&apos;re racing forgetting.
        </h1>
        <p className="text-saffron-100 text-xl max-w-2xl mx-auto leading-relaxed">
          Across India, the people who remember are growing older, and the stories that never made it into a book are slipping away with each generation.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-16">
        {/* Mission */}
        <section>
          <h2
            className="text-3xl font-bold text-maroon-500 mb-5"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Why we built this
          </h2>
          <div className="prose prose-stone max-w-none">
            <p className="text-ink-900 text-lg leading-relaxed">
              Across India, the people who remember are growing older, the structures are weathering, and the stories that
              never made it into a book are slipping away with each generation. Most of this heritage is hyperlocal — too
              small for the textbooks, too precious to lose.
            </p>
            <p className="text-ink-900 text-lg leading-relaxed mt-4">
              Storyteller Atlas is a place to keep it. Every story is pinned to the map of India, so the knowledge stays
              where it belongs — with the communities it came from, and free for anyone to find. We hold documented history
              to the standard of evidence, and we honour living legend as exactly what it is: the way a place remembers itself.
            </p>
            <p className="text-ink-900 text-lg leading-relaxed mt-4">
              It is open-source and not-for-profit by design. No ads. No paywalls. No owner. What we build here belongs to
              everyone, forever.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section>
          <h2
            className="text-3xl font-bold text-maroon-500 mb-8"
            style={{ fontFamily: "Georgia, serif" }}
          >
            What we hold to
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {([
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
            ] as { step: string; Icon: LucideIcon; title: string; desc: string; color: string }[]).map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-6 border border-teal-100 shadow-sm text-center"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-4"
                  style={{ backgroundColor: item.color }}
                >
                  {item.step}
                </div>
                <div className="mb-3 flex justify-center">
                  <item.Icon className="h-8 w-8" style={{ color: item.color }} strokeWidth={1.5} />
                </div>
                <h3
                  className="text-xl font-semibold text-ink-900 mb-2"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  {item.title}
                </h3>
                <p className="text-teal-700 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          {/* Arrow connectors (desktop) */}
          <div className="hidden md:flex items-center justify-center mt-4 gap-2 text-teal-400">
            <span className="flex-1 flex justify-end"><ArrowRight className="h-6 w-6" strokeWidth={1.5} /></span>
            <span className="flex-1 flex justify-center"><ArrowRight className="h-6 w-6" strokeWidth={1.5} /></span>
          </div>
        </section>

        {/* Two types of content */}
        <section>
          <h2
            className="text-3xl font-bold text-maroon-500 mb-6"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Two kinds of truth
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-teal-50 to-saffron-50 rounded-2xl p-6 border border-teal-200">
              <Landmark className="h-9 w-9 text-teal-700 mb-3" strokeWidth={1.5} />
              <h3
                className="text-xl font-semibold text-ink-900 mb-2"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Documented History
              </h3>
              <p className="text-teal-800 text-sm leading-relaxed">
                Verifiable, sourced history — backed by inscriptions, gazetteers, ASI records, or reputable
                published accounts. If a reader could check it, it belongs here.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-200 text-teal-800 rounded-full text-xs font-medium">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> Expert Verified
                </span>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200">
              <Moon className="h-9 w-9 text-purple-600 mb-3" strokeWidth={1.5} />
              <h3
                className="text-xl font-semibold text-ink-900 mb-2"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Living Legend
              </h3>
              <p className="text-purple-800 text-sm leading-relaxed">
                Folklore, myth, and oral tradition — the stories passed mouth to mouth that may never reach a
                formal record, yet shape how a place understands itself. Flagged honestly, credited to who told them.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                  <Moon className="h-3.5 w-3.5" strokeWidth={2} /> Living Tradition
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Open Source Callout */}
        <section className="bg-ink-900 rounded-2xl p-8 text-center">
          <Code className="h-9 w-9 text-gold-400 mx-auto mb-3" strokeWidth={1.5} />
          <h2
            className="text-2xl font-bold text-white mb-3"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Open source &amp; community built
          </h2>
          <p className="text-teal-200 mb-6 max-w-xl mx-auto">
            Every line of code, every story, every correction is a community contribution. No ads, no paywalls,
            no owner — only the archive we keep together. Built with care for India.
          </p>
          <a
            href="https://github.com/storyteller-atlas"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-saffron-500 text-white rounded-lg font-medium hover:bg-saffron-600 transition-colors"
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
            className="text-3xl font-bold text-maroon-500 mb-6"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Who builds it
          </h2>
          <p className="text-teal-700 text-base leading-relaxed mb-6">
            The Atlas is built and kept by travellers, scholars, translators, photographers, and locals from
            across India, writing the record together. There is no editorial board above the community — only
            people who care, and the standards we hold to. We are always looking for more hands.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {["Contributor", "Contributor", "Contributor", "Contributor"].map((_, i) => (
              <div
                key={i}
                className="bg-teal-50 rounded-xl p-4 text-center border border-teal-100"
              >
                <div className="w-12 h-12 rounded-full bg-teal-200 mx-auto mb-2 flex items-center justify-center text-teal-700">
                  <User className="h-6 w-6" strokeWidth={1.5} />
                </div>
                <p className="text-xs text-teal-600 font-medium">Community</p>
                <p className="text-xs text-teal-500">Contributor</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-teal-500 mt-4 text-center">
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
