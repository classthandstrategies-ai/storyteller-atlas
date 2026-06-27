import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { eraMeta } from "@/lib/theme";
import { ArrowLeft, Calendar } from "lucide-react";

export default async function OnThisDayPage() {
  const supabase = await createServerSupabase();
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  const { data: events } = await supabase
    .from("town_timeline_events")
    .select("id, title, description, event_date, era, towns(name, id)")
    .not("event_date", "is", null);

  // Filter to matching month+day in JS (Supabase doesn't support EXTRACT easily over REST)
  const todayEvents = (events ?? []).filter((ev: any) => {
    if (!ev.event_date) return false;
    const d = new Date(ev.event_date);
    return d.getMonth() + 1 === month && d.getDate() === day;
  });

  // Group by era
  const byEra: Record<string, typeof todayEvents> = {};
  todayEvents.forEach((ev: any) => {
    const era = ev.era ?? "Unknown Era";
    if (!byEra[era]) byEra[era] = [];
    byEra[era].push(ev);
  });

  // Nearby dates fallback (±3 days)
  const nearbyEvents = (events ?? [])
    .filter((ev: any) => {
      if (!ev.event_date) return false;
      const d = new Date(ev.event_date);
      const evDay = d.getMonth() * 30 + d.getDate();
      const todayNum = (month - 1) * 30 + day;
      const diff = Math.abs(evDay - todayNum);
      return diff > 0 && diff <= 3;
    })
    .slice(0, 6);

  const todayLabel = now.toLocaleDateString("en-IN", {
    month: "long",
    day: "numeric",
  });

  return (
    <main className="mx-auto min-h-screen max-w-4xl bg-ink-50 px-4 py-10">
      <div className="mb-8">
        <Link
          href="/discover"
          className="mb-2 inline-flex items-center gap-1 text-sm text-saffron-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Discovery Hub
        </Link>
        <h1 className="font-serif text-3xl text-ink-900 lg:text-4xl">
          On This Day
        </h1>
        <p className="mt-1 text-ink-500">{todayLabel} — through the ages</p>
      </div>

      {todayEvents.length > 0 ? (
        <div className="space-y-10">
          {Object.entries(byEra).map(([era, eraEvents]) => {
            const meta = (eraMeta as any)[era];
            return (
              <section key={era}>
                <div className="mb-4 flex items-center gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-sm font-semibold"
                    style={{
                      backgroundColor: meta?.bgColor ?? "#FEF3C7",
                      color: meta?.textColor ?? "#92400E",
                    }}
                  >
                    {era}
                  </span>
                </div>
                <div className="space-y-4">
                  {eraEvents.map((ev: any) => {
                    const evYear = new Date(ev.event_date).getFullYear();
                    return (
                      <div
                        key={ev.id}
                        className="rounded-xl border border-teal-200 bg-white p-5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-xs font-medium text-white">
                                Today in {evYear}
                              </span>
                              {ev.towns?.name && (
                                <span className="text-xs text-saffron-500">
                                  {ev.towns.name}
                                </span>
                              )}
                            </div>
                            <h3 className="font-semibold leading-snug text-ink-900">
                              {ev.title}
                            </h3>
                            {ev.description && (
                              <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
                                {ev.description}
                              </p>
                            )}
                          </div>
                        </div>
                        {ev.towns?.id && (
                          <Link
                            href={"/towns/" + ev.towns.id}
                            className="mt-3 inline-block text-xs text-saffron-500 hover:underline"
                          >
                            Explore {ev.towns.name}
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="py-16 text-center">
          <Calendar
            className="mx-auto mb-4 h-10 w-10 text-ink-300"
            strokeWidth={1.25}
          />
          <h2 className="mb-2 font-serif text-xl font-semibold text-ink-900">
            No recorded events for {todayLabel}
          </h2>
          <p className="mb-6 text-gray-500">
            History is still being written. Check out events from nearby dates.
          </p>

          {nearbyEvents.length > 0 && (
            <div className="mx-auto mt-8 max-w-xl text-left">
              <h3 className="mb-3 text-base font-semibold text-ink-900">
                Nearby Dates
              </h3>
              <ul className="space-y-3">
                {nearbyEvents.map((ev: any) => (
                  <li
                    key={ev.id}
                    className="rounded-xl border border-gray-200 bg-white p-4"
                  >
                    <p className="mb-0.5 text-xs text-gray-400">
                      {new Date(ev.event_date).toLocaleDateString("en-IN", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    <p className="text-sm font-medium text-ink-900">
                      {ev.title}
                    </p>
                    {ev.towns?.name && (
                      <p className="mt-1 text-xs text-saffron-500">
                        {ev.towns.name}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
