// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import TourRouteMap from "./TourRouteMap";
import { MapPin, Footprints, Clock, Star, User, ArrowRight } from "lucide-react";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("tours")
    .select("title")
    .eq("id", params.id)
    .single();
  if (!data) return { title: "Tour Not Found" };
  return { title: `${data.title} | Storyteller Atlas` };
}

const difficultyConfig = {
  easy: { label: "Easy", color: "bg-green-100 text-green-700" },
  moderate: { label: "Moderate", color: "bg-saffron-100 text-saffron-700" },
  challenging: { label: "Challenging", color: "bg-red-100 text-red-700" },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i <= Math.round(rating) ? "text-gold-500 fill-gold-500" : "text-ink-200"}`}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

export default async function TourDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createServerSupabase();

  const { data: tour } = await supabase
    .from("tours")
    .select(`
      *,
      towns(name, state),
      profiles(display_name, avatar_url)
    `)
    .eq("id", params.id)
    .single();

  if (!tour) notFound();

  const { data: stops } = await supabase
    .from("tour_stops")
    .select("*, stories(id, title)")
    .eq("tour_id", params.id)
    .order("stop_order", { ascending: true });

  const { data: reviews } = await supabase
    .from("tour_reviews")
    .select("id, rating, review_text, created_at, profiles(display_name, avatar_url)")
    .eq("tour_id", params.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const { data: similarTours } = await supabase
    .from("tours")
    .select("id, title, cover_image_url, difficulty, towns(name)")
    .eq("town_id", tour.town_id)
    .eq("published", true)
    .neq("id", params.id)
    .limit(3);

  const allReviews = reviews ?? [];
  const avgRating = allReviews.length
    ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
    : null;

  const diff =
    difficultyConfig[tour.difficulty as keyof typeof difficultyConfig] ??
    difficultyConfig.moderate;

  const stopsList = stops ?? [];
  const stopCoords = stopsList
    .filter((s) => s.latitude && s.longitude)
    .map((s) => [s.latitude, s.longitude] as [number, number]);

  return (
    <div className="min-h-screen bg-ink-100">
      {/* Hero */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        {tour.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tour.cover_image_url}
            alt={tour.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-ink-900 via-maroon-600 to-saffron-500" />
        )}
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 max-w-5xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${diff.color}`}>
              {diff.label}
            </span>
            <span className="text-white/60 text-sm">{tour.towns?.name}, {tour.towns?.state}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white drop-shadow-lg">
            {tour.title}
          </h1>
          {tour.description && (
            <p className="text-white/80 mt-2 text-sm md:text-base max-w-2xl line-clamp-2">
              {tour.description}
            </p>
          )}
          <div className="flex flex-wrap gap-4 mt-4 text-sm text-white/70">
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {stopsList.length} stops</span>
            {tour.distance_km && <span className="flex items-center gap-1.5"><Footprints className="h-4 w-4" /> {tour.distance_km} km</span>}
            {tour.duration_minutes && <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {tour.duration_minutes} min</span>}
            {avgRating && <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-gold-500 text-gold-500" /> {avgRating.toFixed(1)} ({allReviews.length} reviews)</span>}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Start Tour CTA */}
          <Link
            href={`/tours/${params.id}/active`}
            className="flex w-full items-center justify-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold py-3 rounded-xl transition-colors shadow-md"
          >
            Start Tour <ArrowRight className="h-4 w-4" />
          </Link>

          {/* Route map */}
          {stopCoords.length > 1 && (
            <div>
              <h2 className="text-xl font-serif font-semibold text-ink-900 mb-3">Route Map</h2>
              <TourRouteMap stops={stopCoords} />
            </div>
          )}

          {/* Stops */}
          <div>
            <h2 className="text-xl font-serif font-semibold text-ink-900 mb-4">
              Tour Stops ({stopsList.length})
            </h2>
            <div className="space-y-4">
              {stopsList.map((stop, idx) => (
                <div
                  key={stop.id}
                  className="flex gap-4 p-4 bg-white border border-teal-100 rounded-xl"
                >
                  <div className="w-8 h-8 rounded-full bg-saffron-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-ink-900">{stop.title}</h3>
                      {stop.thumbnail_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={stop.thumbnail_url}
                          alt={stop.title}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                        />
                      )}
                    </div>
                    {stop.description && (
                      <p className="text-sm text-ink-900/60 mt-1 line-clamp-3">
                        {stop.description}
                      </p>
                    )}
                    {stop.stories && (
                      <Link
                        href={`/stories/${stop.stories.id}`}
                        className="inline-flex items-center gap-1 mt-2 text-xs text-saffron-600 hover:underline"
                      >
                        Read: {stop.stories.title} <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          {allReviews.length > 0 && (
            <div>
              <h2 className="text-xl font-serif font-semibold text-ink-900 mb-4">Reviews</h2>

              {/* Rating summary */}
              {avgRating && (
                <div className="flex items-center gap-4 p-4 bg-white border border-teal-100 rounded-xl mb-4">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-ink-900">{avgRating.toFixed(1)}</p>
                    <StarRating rating={avgRating} />
                    <p className="text-xs text-ink-900/50 mt-1">{allReviews.length} reviews</p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {allReviews.map((r) => (
                  <div key={r.id} className="p-4 bg-white border border-teal-100 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <StarRating rating={r.rating} />
                      <span className="text-sm font-medium text-ink-900">
                        {r.profiles?.display_name ?? "Anonymous"}
                      </span>
                      <span className="text-xs text-ink-900/40 ml-auto">
                        {new Date(r.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {r.review_text && (
                      <p className="text-sm text-ink-900/70">{r.review_text}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Author */}
          {tour.profiles && (
            <div className="p-4 bg-white border border-teal-100 rounded-xl">
              <p className="text-xs text-ink-900/50 mb-2 uppercase tracking-wide">Created by</p>
              <div className="flex items-center gap-2">
                {tour.profiles.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={tour.profiles.avatar_url}
                    alt={tour.profiles.display_name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-600">
                    <User className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                )}
                <span className="font-medium text-ink-900 text-sm">
                  {tour.profiles.display_name}
                </span>
              </div>
            </div>
          )}

          {/* Similar tours */}
          {(similarTours ?? []).length > 0 && (
            <div>
              <h3 className="font-serif font-semibold text-ink-900 mb-3">Similar Tours</h3>
              <div className="space-y-3">
                {(similarTours ?? []).map((t: any) => (
                  <Link
                    key={t.id}
                    href={`/tours/${t.id}`}
                    className="flex gap-3 p-3 bg-white border border-teal-100 rounded-lg hover:shadow-sm transition-shadow group"
                  >
                    <div className="w-14 h-14 rounded-lg bg-teal-50 overflow-hidden flex-shrink-0">
                      {t.cover_image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.cover_image_url} alt={t.title} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-ink-900 group-hover:text-saffron-500 transition-colors line-clamp-2">
                        {t.title}
                      </h4>
                      <p className="text-xs text-ink-900/50 mt-0.5 capitalize">{t.difficulty}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
