// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { Route, MapPin, Footprints, Clock, Star } from "lucide-react";

export const metadata = {
  title: "Walking Tours | Storyteller Atlas",
};

const difficultyConfig = {
  easy: { label: "Easy", color: "bg-teal-100 text-teal-700 border-teal-200" },
  moderate: { label: "Moderate", color: "bg-saffron-100 text-saffron-700 border-saffron-200" },
  challenging: { label: "Challenging", color: "bg-maroon-100 text-maroon-700 border-maroon-200" },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i <= Math.round(rating) ? "text-gold-500 fill-gold-500" : "text-ink-200"}`}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

function TourCard({ tour }: { tour: any }) {
  const diff =
    difficultyConfig[tour.difficulty as keyof typeof difficultyConfig] ??
    difficultyConfig.moderate;
  return (
    <Link
      href={`/tours/${tour.id}`}
      className="rounded-xl overflow-hidden bg-card card-engraved transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg group flex flex-col"
    >
      <div className="h-44 bg-teal-50 overflow-hidden relative">
        {tour.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tour.cover_image_url}
            alt={tour.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Route className="h-12 w-12 text-teal-600/40" strokeWidth={1.25} />
          </div>
        )}
        <span
          className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-full border font-medium ${diff.color}`}
        >
          {diff.label}
        </span>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-saffron-600 font-medium mb-1">{tour.towns?.name}</p>
        <h3 className="font-serif font-semibold text-ink-900 group-hover:text-teal-700 transition-colors line-clamp-2 flex-1">
          {tour.title}
        </h3>
        <div className="flex items-center gap-3 mt-3 text-xs text-ink-500">
          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {tour.stop_count ?? 0} stops</span>
          {tour.distance_km && <span className="flex items-center gap-1"><Footprints className="h-3 w-3" /> {tour.distance_km} km</span>}
          {tour.duration_minutes && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {tour.duration_minutes} min</span>}
        </div>
        {tour.avg_rating && (
          <div className="flex items-center gap-1.5 mt-2">
            <StarRating rating={tour.avg_rating} />
            <span className="text-xs text-ink-500">{tour.avg_rating.toFixed(1)}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export default async function ToursPage({
  searchParams,
}: {
  searchParams: { difficulty?: string; town?: string };
}) {
  const supabase = await createServerSupabase();

  const { data: tours } = await supabase
    .from("tours")
    .select(
      "id, title, cover_image_url, difficulty, distance_km, duration_minutes, is_featured, town_id, towns(name)"
    )
    .eq("published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  const tourIds = (tours ?? []).map((t: any) => t.id);

  const [stopCountRes, ratingRes] = await Promise.all([
    supabase.from("tour_stops").select("tour_id").in("tour_id", tourIds),
    supabase.from("tour_reviews").select("tour_id, rating").in("tour_id", tourIds),
  ]);

  const stopCounts: Record<string, number> = {};
  for (const s of stopCountRes.data ?? []) {
    stopCounts[s.tour_id] = (stopCounts[s.tour_id] ?? 0) + 1;
  }
  const ratingGroups: Record<string, number[]> = {};
  for (const r of ratingRes.data ?? []) {
    if (!ratingGroups[r.tour_id]) ratingGroups[r.tour_id] = [];
    ratingGroups[r.tour_id].push(r.rating);
  }
  const avgRatings: Record<string, number> = {};
  for (const [id, vals] of Object.entries(ratingGroups)) {
    avgRatings[id] = vals.reduce((a, b) => a + b, 0) / vals.length;
  }

  let allTours = (tours ?? []).map((t: any) => ({
    ...t,
    stop_count: stopCounts[t.id] ?? 0,
    avg_rating: avgRatings[t.id] ?? null,
  }));

  if (searchParams.difficulty)
    allTours = allTours.filter((t: any) => t.difficulty === searchParams.difficulty);
  if (searchParams.town)
    allTours = allTours.filter((t: any) => t.town_id === searchParams.town);

  const featured = allTours.filter((t: any) => t.is_featured);
  const regular = allTours.filter((t: any) => !t.is_featured);

  const { data: townList } = await supabase
    .from("towns")
    .select("id, name")
    .order("name");

  return (
    <div className="min-h-screen bg-ink-100">
      <div className="atlas-hero relative overflow-hidden py-16 px-4">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="eyebrow rule-gold text-gold-300">Walk the past</div>
          <h1 className="mt-3 font-serif text-4xl lg:text-5xl text-white">Heritage on foot.</h1>
          <p className="mt-3 text-white/65">GPS-guided walks that connect the stories of a place into a journey.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <span className="text-sm font-medium text-ink-900/60 self-center">Filter:</span>
          {["easy", "moderate", "challenging"].map((d) => (
            <Link
              key={d}
              href={searchParams.difficulty === d ? "/tours" : `/tours?difficulty=${d}`}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors capitalize ${
                searchParams.difficulty === d
                  ? "bg-saffron-500 text-white border-saffron-500"
                  : "border-teal-200 text-ink-900/70 hover:border-saffron-500 bg-white"
              }`}
            >
              {d}
            </Link>
          ))}
          {(townList ?? []).slice(0, 8).map((t: any) => (
            <Link
              key={t.id}
              href={searchParams.town === t.id ? "/tours" : `/tours?town=${t.id}`}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                searchParams.town === t.id
                  ? "bg-maroon-600 text-white border-maroon-600"
                  : "border-teal-200 text-ink-900/70 hover:border-maroon-600 bg-white"
              }`}
            >
              {t.name}
            </Link>
          ))}
        </div>

        {/* Featured */}
        {featured.length > 0 && !searchParams.difficulty && !searchParams.town && (
          <section className="mb-10">
            <h2 className="flex items-center gap-2 text-xl font-serif font-semibold text-ink-900 mb-4">
              <Star className="h-5 w-5 text-gold-500 fill-gold-500" strokeWidth={1.5} /> Featured Tours
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {featured.map((t: any) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          </section>
        )}

        {/* All / filtered */}
        <section>
          <h2 className="text-xl font-serif font-semibold text-ink-900 mb-4">
            {searchParams.difficulty || searchParams.town
              ? `${allTours.length} tour${allTours.length !== 1 ? "s" : ""} found`
              : "All Tours"}
          </h2>
          {allTours.length === 0 ? (
            <div className="text-center py-16 text-ink-900/50">
              <p>No tours match the current filters.</p>
              <Link href="/tours" className="text-saffron-500 underline mt-2 inline-block">
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {(searchParams.difficulty || searchParams.town ? allTours : regular).map((t: any) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
