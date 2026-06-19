"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { eraMeta, categoryMeta } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { User } from "lucide-react";

const TABS = ["Stories", "Timeline", "Discussions", "Tours", "Elders"] as const;
type Tab = (typeof TABS)[number];

export default function TownTabs({ townId }: { townId: string }) {
  const [active, setActive] = useState<Tab>("Stories");

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-teal-200 mb-6 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActive(tab)}
            className={cn(
              "px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors",
              active === tab
                ? "border-saffron-500 text-saffron-500"
                : "border-transparent text-ink-900/60 hover:text-ink-900"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {active === "Stories" && <StoriesTab townId={townId} />}
      {active === "Timeline" && <TimelineTab townId={townId} />}
      {active === "Discussions" && <DiscussionsTab townId={townId} />}
      {active === "Tours" && <ToursTab townId={townId} />}
      {active === "Elders" && <EldersTab townId={townId} />}
    </div>
  );
}

// ------ Stories ------
function StoriesTab({ townId }: { townId: string }) {
  const supabase = createClient();
  const [stories, setStories] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("stories")
      .select("id, title, excerpt, cover_image_url, category, era, created_at, profiles(display_name)")
      .eq("town_id", townId)
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setStories(data ?? []));
  }, [townId]);

  if (stories.length === 0)
    return <EmptyState message="No stories for this town yet." />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {stories.map((s) => (
        <Link
          key={s.id}
          href={`/stories/${s.id}`}
          className="border border-teal-100 rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow group"
        >
          <div className="h-36 bg-teal-50 overflow-hidden">
            {s.cover_image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.cover_image_url} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
            )}
          </div>
          <div className="p-3">
            <p className="text-xs text-saffron-500 mb-1">{s.category}</p>
            <h3 className="font-serif font-semibold text-ink-900 text-sm line-clamp-2 group-hover:text-saffron-500 transition-colors">
              {s.title}
            </h3>
            {s.excerpt && (
              <p className="text-xs text-ink-900/60 mt-1 line-clamp-2">{s.excerpt}</p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}

// ------ Timeline ------
function TimelineTab({ townId }: { townId: string }) {
  const supabase = createClient();
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("town_timeline_events")
      .select("*")
      .eq("town_id", townId)
      .order("event_date", { ascending: true })
      .then(({ data }) => setEvents(data ?? []));
  }, [townId]);

  const byEra: Record<string, any[]> = {};
  for (const ev of events) {
    const era = ev.era ?? "Unknown";
    if (!byEra[era]) byEra[era] = [];
    byEra[era].push(ev);
  }

  if (events.length === 0)
    return <EmptyState message="No timeline events yet." />;

  return (
    <div className="space-y-8">
      {Object.entries(byEra).map(([era, evs]) => {
        const meta = (eraMeta as any)[era];
        return (
          <div key={era}>
            <div
              className="px-4 py-2 rounded-lg font-serif font-semibold text-white mb-4"
              style={{ background: meta?.color ?? "#1A0F00" }}
            >
              {era}
            </div>
            <div className="space-y-3 pl-4 border-l-2 border-teal-200">
              {evs.map((ev) => (
                <div key={ev.id} className="relative pl-4">
                  <div className="absolute -left-[9px] top-2 w-3 h-3 rounded-full bg-saffron-500 border-2 border-white" />
                  <p className="text-xs text-ink-900/50 mb-0.5">
                    {ev.event_date
                      ? new Date(ev.event_date).getFullYear()
                      : ev.year}
                  </p>
                  <h4 className="font-semibold text-ink-900 text-sm">{ev.title}</h4>
                  {ev.description && (
                    <p className="text-xs text-ink-900/70 mt-0.5 line-clamp-3">{ev.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ------ Discussions ------
function DiscussionsTab({ townId }: { townId: string }) {
  const supabase = createClient();
  const [discussions, setDiscussions] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("town_discussions")
      .select("id, title, body, created_at, reply_count, profiles(display_name, avatar_url)")
      .eq("town_id", townId)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setDiscussions(data ?? []));
  }, [townId]);

  if (discussions.length === 0)
    return <EmptyState message="No discussions yet. Start one!" />;

  return (
    <div className="space-y-3">
      {discussions.map((d) => (
        <div key={d.id} className="border border-teal-100 rounded-lg p-4 bg-white">
          <h3 className="font-semibold text-ink-900 hover:text-saffron-500 cursor-pointer">
            {d.title}
          </h3>
          {d.body && (
            <p className="text-sm text-ink-900/60 mt-1 line-clamp-2">{d.body}</p>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-ink-900/50">
            <span>{d.profiles?.display_name ?? "Anonymous"}</span>
            <span>·</span>
            <span>{new Date(d.created_at).toLocaleDateString()}</span>
            <span>·</span>
            <span>{d.reply_count ?? 0} replies</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ------ Tours ------
function ToursTab({ townId }: { townId: string }) {
  const supabase = createClient();
  const [tours, setTours] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("tours")
      .select("id, title, cover_image_url, difficulty, distance_km, duration_minutes")
      .eq("town_id", townId)
      .eq("published", true)
      .then(({ data }) => setTours(data ?? []));
  }, [townId]);

  if (tours.length === 0)
    return <EmptyState message="No tours for this town yet." />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {tours.map((t) => (
        <Link
          key={t.id}
          href={`/tours/${t.id}`}
          className="border border-teal-100 rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow group flex gap-3 p-3"
        >
          <div className="w-20 h-20 rounded-lg bg-teal-50 overflow-hidden flex-shrink-0">
            {t.cover_image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={t.cover_image_url} alt={t.title} className="w-full h-full object-cover" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-ink-900 text-sm group-hover:text-saffron-500 transition-colors">
              {t.title}
            </h3>
            <p className="text-xs text-ink-900/50 mt-1">
              {t.difficulty} · {t.distance_km} km · {t.duration_minutes} min
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

// ------ Elders ------
function EldersTab({ townId }: { townId: string }) {
  const supabase = createClient();
  const [elders, setElders] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("elders")
      .select("id, name, photo_url, expertise, bio")
      .eq("town_id", townId)
      .then(({ data }) => setElders(data ?? []));
  }, [townId]);

  if (elders.length === 0)
    return <EmptyState message="No elders registered for this town yet." />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {elders.map((e) => (
        <div key={e.id} className="flex gap-3 p-4 border border-teal-100 rounded-lg bg-white">
          <div className="w-14 h-14 rounded-full bg-teal-100 overflow-hidden flex-shrink-0">
            {e.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={e.photo_url} alt={e.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-teal-600">
                <User className="h-6 w-6" strokeWidth={1.5} />
              </div>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-ink-900">{e.name}</h3>
            {e.expertise && (
              <p className="text-xs text-saffron-500 mt-0.5">{e.expertise}</p>
            )}
            {e.bio && (
              <p className="text-xs text-ink-900/60 mt-1 line-clamp-2">{e.bio}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-12 text-ink-900/40">
      <p>{message}</p>
    </div>
  );
}
