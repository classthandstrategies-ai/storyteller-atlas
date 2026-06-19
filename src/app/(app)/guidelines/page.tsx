import { ScrollText, PenLine, Users, Check, Ban, ChevronRight, X } from "lucide-react";

export const metadata = {
  title: "Community Guidelines | Storyteller Atlas",
  description:
    "The pact — a short set of commitments every contributor holds to, on sourcing, respect, consent, and what doesn't belong here.",
};

export default function GuidelinesPage() {
  return (
    <div className="min-h-screen bg-ink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-ink-900 to-maroon-500 py-14 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-gold-300">
            <ScrollText className="h-7 w-7" strokeWidth={1.5} />
          </div>
          <p className="text-saffron-200 text-sm uppercase tracking-[0.2em] font-medium mb-3">
            The pact
          </p>
          <h1
            className="text-4xl font-bold text-white"
            style={{ fontFamily: "Georgia, serif" }}
          >
            How we keep the Atlas honest
          </h1>
          <p className="text-saffron-200 mt-3 text-lg">
            A short set of commitments every contributor holds to — on sourcing, respect, consent, and what doesn&apos;t belong here.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12 space-y-12">
        {/* Section 1 */}
        <section>
          <h2
            className="text-2xl font-bold text-maroon-500 mb-4 pb-2 border-b border-teal-200"
            style={{ fontFamily: "Georgia, serif" }}
          >
            <span className="flex items-center gap-2.5"><PenLine className="h-5 w-5 text-saffron-600 shrink-0" strokeWidth={1.75} /> Writing Good Stories</span>
          </h2>
          <div className="space-y-4 text-ink-900 leading-relaxed">
            <p>
              Great stories on Storyteller Atlas are specific, evocative, and grounded. Whether you are writing
              about a temple built in the 8th century or a festival celebrated every monsoon, the best contributions
              bring the reader into the place and time.
            </p>
            <ul className="list-none space-y-3">
              {[
                "Use specific names, dates, and places when you know them. Vague generalities help no one.",
                "Write in clear, readable prose. You do not need to be a scholar — you need to be honest.",
                "Cite your sources where possible: books, inscriptions, interviews, personal memory.",
                "Distinguish what you know from what you believe or have heard. Use phrases like 'according to local tradition' or 'historians believe'.",
                "Include sensory detail: what does the place look like, sound like, smell like? This brings history alive.",
                "Keep a respectful, curious tone. You are a steward of memory, not a judge.",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <ChevronRight className="h-4 w-4 text-saffron-500 flex-shrink-0 mt-1" strokeWidth={2} />
                  <span className="text-teal-900">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 2 */}
        <section>
          <h2
            className="text-2xl font-bold text-maroon-500 mb-4 pb-2 border-b border-teal-200"
            style={{ fontFamily: "Georgia, serif" }}
          >
            <span className="flex items-center gap-2.5"><Users className="h-5 w-5 text-saffron-600 shrink-0" strokeWidth={1.75} /> Documenting Elders Responsibly</span>
          </h2>
          <div className="space-y-4 text-ink-900 leading-relaxed">
            <p>
              Oral histories from elders are among the most precious and fragile resources we document. With
              this privilege comes real responsibility.
            </p>
            <ul className="list-none space-y-3">
              {[
                "Always obtain informed consent before recording or publishing an elder's words or image.",
                "Explain clearly what Storyteller Atlas is and how their contribution will be used.",
                "Allow the elder to review and withdraw their contribution at any time.",
                "Do not press for details about painful events. Let the elder guide the conversation.",
                "Record accurately — do not paraphrase or edit quotations without noting you have done so.",
                "Protect privacy: do not publish home addresses, family disputes, or any information the elder did not intend for public record.",
                "Credit elders by name if they consent; use first name only or 'anonymous elder' if they prefer.",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <ChevronRight className="h-4 w-4 text-saffron-500 flex-shrink-0 mt-1" strokeWidth={2} />
                  <span className="text-teal-900">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 3 */}
        <section>
          <h2
            className="text-2xl font-bold text-maroon-500 mb-4 pb-2 border-b border-teal-200"
            style={{ fontFamily: "Georgia, serif" }}
          >
            <span className="flex items-center gap-2.5"><Check className="h-5 w-5 text-saffron-600 shrink-0" strokeWidth={2} /> Verification Ethics</span>
          </h2>
          <div className="space-y-4 text-ink-900 leading-relaxed">
            <p>
              Our verification system depends on reviewers acting in good faith. Verification is not
              about proving someone wrong — it is about ensuring accuracy and completeness together.
            </p>
            <ul className="list-none space-y-3">
              {[
                "Only verify stories you have the knowledge or sources to assess. Do not verify what you cannot evaluate.",
                "Suggest corrections constructively. Explain your reasoning and provide a source or evidence.",
                "Accept that oral traditions and documented history may differ — both have value and can coexist.",
                "Do not use corrections as a tool to suppress minority or local perspectives.",
                "Disagreements about interpretations are expected and healthy. Personal attacks are not.",
                "If a story cannot be verified but is plausible oral tradition, mark it as 'Living Legend' rather than rejecting it.",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <ChevronRight className="h-4 w-4 text-saffron-500 flex-shrink-0 mt-1" strokeWidth={2} />
                  <span className="text-teal-900">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 4 */}
        <section>
          <h2
            className="text-2xl font-bold text-maroon-500 mb-4 pb-2 border-b border-teal-200"
            style={{ fontFamily: "Georgia, serif" }}
          >
            <span className="flex items-center gap-2.5"><Ban className="h-5 w-5 text-red-500 shrink-0" strokeWidth={1.75} /> What&apos;s Not Allowed</span>
          </h2>
          <div className="space-y-4 text-ink-900 leading-relaxed">
            <p>
              Storyteller Atlas is a platform for preservation and celebration of heritage. The following
              content will be removed and may result in account suspension:
            </p>
            <div className="bg-red-50 border border-red-200 rounded-xl p-5 space-y-3">
              {[
                "Content that incites hatred against any religious, caste, ethnic, or regional community",
                "Deliberate misinformation or fabrication of historical events presented as fact",
                "Plagiarism — copying content from books, websites, or other contributors without attribution",
                "Personal attacks on contributors, elders, or community members",
                "Spam, promotional content, or unrelated commercial material",
                "Content that violates the privacy of living individuals without their consent",
                "Politically motivated revisionism designed to erase or discredit legitimate community histories",
                "Uploading copyrighted images, recordings, or texts without permission",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <X className="h-4 w-4 text-red-500 flex-shrink-0 mt-1" strokeWidth={2.5} />
                  <span className="text-red-800">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer note */}
        <div className="bg-teal-50 rounded-xl border border-teal-200 p-6 text-center">
          <p className="text-teal-800 text-sm leading-relaxed">
            These guidelines will evolve as our community grows. Significant changes will be announced
            to all contributors. If you have questions or want to discuss these guidelines,{" "}
            <a href="mailto:community@storytelleratlas.in" className="text-saffron-500 underline">
              reach out to us
            </a>
            .
          </p>
          <p className="text-teal-500 text-xs mt-3">Last updated: June 2025</p>
        </div>
      </div>
    </div>
  );
}
