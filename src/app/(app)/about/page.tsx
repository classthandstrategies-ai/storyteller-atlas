import Link from "next/link";
import {
  Feather, Search, PenLine, Check, Landmark, Moon, Code, ArrowRight, User,
  type LucideIcon,
} from "lucide-react";

export const metadata = { title: "About – Storyteller Atlas" };

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-ink-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-maroon-500 via-saffron-500 to-gold-500 py-20 px-6 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white">
          <Feather className="h-8 w-8" strokeWidth={1.5} />
        </div>
        <h1
          className="text-5xl font-bold text-white mb-4"
          style={{ fontFamily: "Georgia, serif" }}
        >
          About Storyteller Atlas
        </h1>
        <p className="text-saffron-100 text-xl max-w-2xl mx-auto leading-relaxed">
          A living archive of India&apos;s towns, their histories, legends, and the people who remember them.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-16">
        {/* Mission */}
        <section>
          <h2
            className="text-3xl font-bold text-maroon-500 mb-5"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Our Mission
          </h2>
          <div className="prose prose-stone max-w-none">
            <p className="text-ink-900 text-lg leading-relaxed">
              We believe every town in India has stories worth preserving — stories of kings and commoners, of temples
              and festivals, of rivers and forests, of ancestors whose wisdom shaped communities still living today.
            </p>
            <p className="text-ink-900 text-lg leading-relaxed mt-4">
              Storyteller Atlas is a community-driven platform where travelers, scholars, historians, and locals
              collaborate to document these stories before they are forgotten. From ancient inscriptions to a
              grandmother&apos;s recipe, every piece of knowledge has a home here.
            </p>
            <p className="text-ink-900 text-lg leading-relaxed mt-4">
              Our goal is to make India&apos;s layered, diverse, and extraordinary local history accessible to every
              curious mind — in India and across the world.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section>
          <h2
            className="text-3xl font-bold text-maroon-500 mb-8"
            style={{ fontFamily: "Georgia, serif" }}
          >
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {([
              {
                step: "1",
                Icon: Search,
                title: "Discover",
                desc: "Browse towns, dynasties, and stories across India. Use the map to explore by geography, or filter by era and category.",
                color: "#EA580C",
              },
              {
                step: "2",
                Icon: PenLine,
                title: "Contribute",
                desc: "Write stories, document elders, add photographs, create walking tours. Every contribution enriches the collective memory.",
                color: "#880E4F",
              },
              {
                step: "3",
                Icon: Check,
                title: "Verify",
                desc: "Community members and expert historians review contributions. Verified stories are marked and given a heritage score.",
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
            Two Types of Heritage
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
                Stories backed by inscriptions, records, archaeological evidence, or scholarly sources.
                These are verified by historians and marked with a heritage seal.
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
                Oral traditions, folk tales, local myths, and stories passed down through generations.
                Valuable cultural knowledge that may not appear in formal records.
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
            Open Source & Community Built
          </h2>
          <p className="text-teal-200 mb-6 max-w-xl mx-auto">
            Storyteller Atlas is open source. Every line of code, every story, every correction is a
            community contribution. Built with care for India.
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
            The Team
          </h2>
          <p className="text-teal-700 text-base leading-relaxed mb-6">
            Storyteller Atlas is built and maintained by a passionate group of developers, historians,
            travel writers, and heritage enthusiasts from across India. We are always looking for
            collaborators — historians, translators, photographers, and storytellers.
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
            Want to join?{" "}
            <Link href="/contribute" className="text-saffron-500 underline">
              Start contributing
            </Link>{" "}
            and become part of the team.
          </p>
        </section>
      </div>
    </div>
  );
}
