// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import TownTabs from "./TownTabs";
import FollowButton from "./FollowButton";
import TownMap from "./TownMap";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("towns")
    .select("name, state")
    .eq("id", params.id)
    .single();
  if (!data) return { title: "Town Not Found" };
  return { title: `${data.name}, ${data.state} | Storyteller Atlas` };
}

export default async function TownDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createServerSupabase();

  const { data: town } = await supabase
    .from("towns")
    .select(
      `
      *,
      districts (id, name)
    `
    )
    .eq("id", params.id)
    .single();

  if (!town) notFound();

  // Counts
  const [storiesRes, toursRes, oralsRes, discussionsRes] = await Promise.all([
    supabase
      .from("stories")
      .select("id", { count: "exact", head: true })
      .eq("town_id", params.id),
    supabase
      .from("tours")
      .select("id", { count: "exact", head: true })
      .eq("town_id", params.id),
    supabase
      .from("oral_histories")
      .select("id", { count: "exact", head: true })
      .eq("town_id", params.id),
    supabase
      .from("town_discussions")
      .select("id", { count: "exact", head: true })
      .eq("town_id", params.id),
  ]);

  const stats = {
    stories: storiesRes.count ?? 0,
    tours: toursRes.count ?? 0,
    oralHistories: oralsRes.count ?? 0,
    discussions: discussionsRes.count ?? 0,
  };

  const hasHeroImage = Boolean(town.cover_image_url || town.image_url);

  return (
    <div className="min-h-screen bg-ink-100">
      {/* Hero */}
      <div className="relative h-64 overflow-hidden md:h-80">
        {hasHeroImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={town.cover_image_url ?? town.image_url}
            alt={town.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-ink-900 via-maroon-600 to-saffron-500" />
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-5xl p-6 md:p-10">
          <h1 className="font-serif text-4xl font-bold text-white drop-shadow-lg md:text-5xl">
            {town.name}
          </h1>
          {town.historical_name && (
            <p className="mt-1 text-lg italic text-teal-200">
              {town.historical_name}
            </p>
          )}
          <p className="mt-1 text-white/70">{town.state}</p>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-ink-900 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-6 px-4 py-4">
          <div className="flex flex-wrap gap-6">
            <StatPill label="Stories" value={stats.stories} />
            <StatPill label="Tours" value={stats.tours} />
            <StatPill label="Oral Histories" value={stats.oralHistories} />
            <StatPill label="Discussions" value={stats.discussions} />
          </div>
          <FollowButton townId={params.id} townName={town.name} />
        </div>
      </div>

      {/* Map */}
      {town.latitude && town.longitude && (
        <div className="mx-auto max-w-5xl px-4 pt-6">
          <TownMap lat={town.latitude} lng={town.longitude} name={town.name} />
        </div>
      )}

      {/* Tabs */}
      <div className="mx-auto max-w-5xl px-4 py-6">
        <TownTabs townId={params.id} />
      </div>
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <p className="text-2xl font-bold text-gold-500">{value}</p>
      <p className="text-xs uppercase tracking-wide text-white/60">{label}</p>
    </div>
  );
}
