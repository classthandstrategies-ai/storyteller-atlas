// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { Route, MapPin, Footprints, Clock, Star } from "lucide-react";

export const metadata = {
  title: "Walking Tours | Storyteller Atlas",
};

const difficultyConfig = {
  easy: { label: "Easy", color: "bg-teal-100 text-teal-700 border-teal-200" },
  moderate: {
    label: "Moderate",
    color: "bg-saffron-100 text-saffron-700 border-saffron-200",
  },
  challenging: {
    label: "Challenging",
    color: "bg-maroon-100 text-maroon-700 border-maroon-200",
  },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i <= Math.round(rating) ? "fill-gold-500 text-gold-500" : "text-ink-200"}`}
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
      className="card-engraved group flex flex-col overflow-hidden rounded-xl bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative h-44 overflow-hidden bg-teal-50">
        {tour.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tour.cover_image_url}
            alt={tour.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Route className="h-12 w-12 text-teal-600/40" strokeWidth={1.25} />
          </div>
        )}
        <span
          className={`absolute right-2 top-2 rounded-full border px-2 py-1 text-xs font-medium ${diff.color}`}
        >
          {diff.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="mb-1 text-xs font-medium text-saffron-600">
          {tour.towns?.name}
        </p>
        <h3 className="line-clamp-2 flex-1 font-serif font-semibold text-ink-900 transition-colors group-hover:text-teal-700">
          {tour.title}
        </h3>
        <div className="mt-3 flex items-center gap-3 text-xs text-ink-500">
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {tour.stop_count ?? 0} stops
          </span>
          {tour.distance_km && (
            <span className="flex items-center gap-1">
              <Footprints className="h-3 w-3" /> {tour.distance_km} km
            </span>
          )}
          {tour.duration_minutes && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {tour.duration_minutes} min
            </span>
          )}
        </div>
        {tour.avg_rating && (
          <div className="mt-2 flex items-center gap-1.5">
            <StarRating rating={tour.avg_rating} />
            <span className="text-xs text-ink-500">
              {tour.avg_rating.toFixed(1)}
            </span>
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
    supabase
      .from("tour_reviews")
      .select("tour_id, rating")
      .in("tour_id", tourIds),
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
    allTours = allTours.filter(
      (t: any) => t.difficulty === searchParams.difficulty
    );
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
      <div className="atlas-hero relative overflow-hidden px-4 py-16">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="eyebrow rule-gold text-gold-300">Walk the past</div>
          <h1 className="mt-3 font-serif text-4xl text-white lg:text-5xl">
            Heritage on foot.
          </h1>
          <p className="mt-3 text-white/65">
            GPS-guided walks that connect the stories of a place into a journey.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-3">
          <span className="self-center text-sm font-medium text-ink-900/60">
            Filter:
          </span>
          {["easy", "moderate", "challenging"].map((d) => (
            <Link
              key={d}
              href={
                searchParams.difficulty === d
                  ? "/tours"
                  : `/tours?difficulty=${d}`
              }
              className={`rounded-full border px-3 py-1.5 text-sm capitalize transition-colors ${
                searchParams.difficulty === d
                  ? "border-saffron-500 bg-saffron-500 text-white"
                  : "border-teal-200 bg-white text-ink-900/70 hover:border-saffron-500"
              }`}
            >
              {d}
            </Link>
          ))}
          {(townList ?? []).slice(0, 8).map((t: any) => (
            <Link
              key={t.id}
              href={
                searchParams.town === t.id ? "/tours" : `/tours?town=${t.id}`
              }
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                searchParams.town === t.id
                  ? "border-maroon-600 bg-maroon-600 text-white"
                  : "border-teal-200 bg-white text-ink-900/70 hover:border-maroon-600"
              }`}
            >
              {t.name}
            </Link>
          ))}
        </div>

        {/* Featured */}
        {featured.length > 0 &&
          !searchParams.difficulty &&
          !searchParams.town && (
            <section className="mb-10">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-semibold text-ink-900">
                <Star
                  className="h-5 w-5 fill-gold-500 text-gold-500"
                  strokeWidth={1.5}
                />{" "}
                Featured Tours
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                {featured.map((t: any) => (
                  <TourCard key={t.id} tour={t} />
                ))}
              </div>
            </section>
          )}

        {/* All / filtered */}
        <section>
          <h2 className="mb-4 font-serif text-xl font-semibold text-ink-900">
            {searchParams.difficulty || searchParams.town
              ? `${allTours.length} tour${allTours.length !== 1 ? "s" : ""} found`
              : "All Tours"}
          </h2>
          {allTours.length === 0 ? (
            <div className="py-16 text-center text-ink-900/50">
              <p>No tours match the current filters.</p>
              <Link
                href="/tours"
                className="mt-2 inline-block text-saffron-500 underline"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
              {(searchParams.difficulty || searchParams.town
                ? allTours
                : regular
              ).map((t: any) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
