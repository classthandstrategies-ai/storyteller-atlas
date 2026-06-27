"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dynamic from "next/dynamic";
import {
  MapPin,
  Plus,
  Trash2,
  GripVertical,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  Loader2,
  Navigation,
} from "lucide-react";
import { createTour, createTourStop } from "@/server/actions/tours";
import { searchTowns } from "@/server/actions/towns";
import { useAuth } from "@/hooks/useAuth";

// Dynamically import Leaflet map (no SSR)
const TourRouteMap = dynamic(() => import("@/components/maps/TourRouteMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-xl bg-teal-50">
      <Loader2 className="h-6 w-6 animate-spin text-saffron-600" />
    </div>
  ),
});

// ---- Zod schemas ----
const stopSchema = z.object({
  title: z.string().min(1, "Stop title required"),
  description: z.string().optional(),
  latitude: z.coerce.number().min(-90).max(90, "Invalid latitude"),
  longitude: z.coerce.number().min(-180).max(180, "Invalid longitude"),
  linked_story_id: z.string().optional(),
});

const tourSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(20, "Please write a longer description"),
  town_id: z.string().min(1, "Please select a town"),
  difficulty: z.enum(["Easy", "Moderate", "Challenging"]),
  distance_km: z.coerce.number().positive("Must be positive").optional(),
  duration_minutes: z.coerce.number().positive("Must be positive").optional(),
  cover_image_url: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  stops: z.array(stopSchema).min(2, "Add at least 2 stops"),
});

type TourFormData = z.infer<typeof tourSchema>;

const DIFFICULTIES = [
  {
    value: "Easy",
    label: "Easy",
    description: "Flat terrain, short distance",
    color: "green",
  },
  {
    value: "Moderate",
    label: "Moderate",
    description: "Some hills, medium distance",
    color: "yellow",
  },
  {
    value: "Challenging",
    label: "Challenging",
    description: "Steep terrain, long distance",
    color: "red",
  },
] as const;

const STEPS = ["Tour Details", "Add Stops", "Route Preview", "Publish"];

export default function ContributeTourPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [townSearch, setTownSearch] = useState("");
  const [townResults, setTownResults] = useState<any[]>([]);
  const [selectedTownName, setSelectedTownName] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<TourFormData>({
    resolver: zodResolver(tourSchema),
    defaultValues: {
      difficulty: "Easy",
      stops: [],
    },
  });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "stops",
  });
  const watchedStops = watch("stops");
  const watchedValues = watch();

  // Town search
  const handleTownSearch = async (query: string) => {
    setTownSearch(query);
    if (query.length < 2) {
      setTownResults([]);
      return;
    }
    const { towns } = await searchTowns(query);
    setTownResults(towns || []);
  };

  const selectTown = (town: any) => {
    setValue("town_id", town.id);
    setSelectedTownName(`${town.name}, ${town.states?.name ?? ""}`);
    setTownResults([]);
    setTownSearch("");
  };

  // Step navigation
  const goNext = async () => {
    const fieldsToValidate: (keyof TourFormData)[][] = [
      ["title", "description", "town_id", "difficulty"],
      ["stops"],
      [],
      [],
    ];
    const valid = await trigger(fieldsToValidate[currentStep] as any);
    if (valid) setCurrentStep((s) => Math.min(s + 1, 3));
  };

  const goBack = () => setCurrentStep((s) => Math.max(s - 1, 0));

  // Drag reorder
  const handleDragStart = (index: number) => setDragIndex(index);
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== index) {
      move(dragIndex, index);
      setDragIndex(index);
    }
  };
  const handleDragEnd = () => setDragIndex(null);

  // Final submit
  const onSubmit = (data: TourFormData) => {
    if (!user) {
      setSubmitError("You must be signed in");
      return;
    }
    startTransition(async () => {
      setSubmitError(null);
      const { tour, error } = await createTour({
        title: data.title,
        description: data.description,
        town_id: data.town_id,
        difficulty: data.difficulty,
        distance_km: data.distance_km,
        duration_minutes: data.duration_minutes,
        cover_image_url: data.cover_image_url || undefined,
        author_id: user.id,
      });

      if (error || !tour) {
        setSubmitError("Failed to create tour. Please try again.");
        return;
      }

      // Create stops in order
      for (let i = 0; i < data.stops.length; i++) {
        const stop = data.stops[i];
        await createTourStop({
          tour_id: tour.id,
          title: stop.title,
          description: stop.description,
          latitude: stop.latitude,
          longitude: stop.longitude,
          sequence: i + 1,
          linked_story_id: stop.linked_story_id || undefined,
        });
      }

      router.push(`/tours/${tour.id}`);
    });
  };

  const stopMarkers = watchedStops
    .filter((s) => s.latitude && s.longitude)
    .map((s) => ({ lat: s.latitude, lng: s.longitude, title: s.title }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-ink-900">
            Turn the map into a journey.
          </h1>
          <p className="mt-1 text-teal-700">
            String heritage stops into a route others can follow on foot, GPS in
            hand.
          </p>
        </div>

        {/* Step indicator */}
        <div className="mb-8 flex items-center">
          {STEPS.map((step, i) => (
            <div key={i} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                onClick={() => i < currentStep && setCurrentStep(i)}
                className="flex items-center gap-2 text-sm"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-all ${
                    i < currentStep
                      ? "bg-green-500 text-white"
                      : i === currentStep
                        ? "bg-saffron-600 text-white"
                        : "bg-teal-100 text-teal-500"
                  }`}
                >
                  {i < currentStep ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    i + 1
                  )}
                </span>
                <span
                  className={`hidden font-medium sm:block ${
                    i === currentStep
                      ? "text-saffron-600"
                      : i < currentStep
                        ? "text-green-600"
                        : "text-teal-400"
                  }`}
                >
                  {step}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <div
                  className={`mx-2 h-px flex-1 ${i < currentStep ? "bg-green-300" : "bg-teal-200"}`}
                />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* STEP 1: Tour Details */}
          {currentStep === 0 && (
            <div className="space-y-5 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-ink-900">
                Tour Details
              </h2>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-900">
                  Tour Title *
                </label>
                <input
                  {...register("title")}
                  placeholder="e.g. Heritage Walk through Old Mysore"
                  className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm outline-none focus:border-saffron-600 focus:ring-2 focus:ring-saffron-600"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-900">
                  Description *
                </label>
                <textarea
                  {...register("description")}
                  rows={4}
                  placeholder="Describe the tour, its historical significance, what visitors will experience..."
                  className="w-full resize-none rounded-lg border border-teal-200 px-3 py-2.5 text-sm outline-none focus:border-saffron-600 focus:ring-2 focus:ring-saffron-600"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-900">
                  Town *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={selectedTownName || townSearch}
                    onChange={(e) => {
                      setSelectedTownName("");
                      handleTownSearch(e.target.value);
                    }}
                    placeholder="Search for a town..."
                    className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm outline-none focus:border-saffron-600 focus:ring-2 focus:ring-saffron-600"
                  />
                  {townResults.length > 0 && (
                    <div className="absolute top-full z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-teal-200 bg-white shadow-lg">
                      {townResults.map((town) => (
                        <button
                          key={town.id}
                          type="button"
                          onClick={() => selectTown(town)}
                          className="w-full px-3 py-2 text-left text-sm text-ink-900 hover:bg-teal-50"
                        >
                          {town.name}
                          {town.states?.name && (
                            <span className="ml-1 text-teal-500">
                              , {town.states.name}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {errors.town_id && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.town_id.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-ink-900">
                  Difficulty *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <Controller
                    control={control}
                    name="difficulty"
                    render={({ field }) =>
                      DIFFICULTIES.map(
                        ({ value, label, description, color }) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => field.onChange(value)}
                            className={`rounded-xl border-2 p-3 text-left transition-all ${
                              field.value === value
                                ? color === "green"
                                  ? "border-green-500 bg-green-50"
                                  : color === "yellow"
                                    ? "border-yellow-500 bg-yellow-50"
                                    : "border-red-500 bg-red-50"
                                : "border-teal-200 hover:border-teal-300"
                            }`}
                          >
                            <div className="text-sm font-semibold text-ink-900">
                              {label}
                            </div>
                            <div className="mt-0.5 text-xs text-teal-600">
                              {description}
                            </div>
                          </button>
                        )
                      ) as any
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink-900">
                    Distance (km)
                  </label>
                  <input
                    {...register("distance_km")}
                    type="number"
                    step="0.1"
                    placeholder="e.g. 2.5"
                    className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-saffron-600"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink-900">
                    Duration (minutes)
                  </label>
                  <input
                    {...register("duration_minutes")}
                    type="number"
                    placeholder="e.g. 90"
                    className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-saffron-600"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-900">
                  Cover Image URL
                </label>
                <input
                  {...register("cover_image_url")}
                  type="url"
                  placeholder="https://..."
                  className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-saffron-600"
                />
                {errors.cover_image_url && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.cover_image_url.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: Add Stops */}
          {currentStep === 1 && (
            <div className="space-y-4 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink-900">
                  Tour Stops
                </h2>
                <span className="text-xs text-teal-600">
                  {fields.length} stop{fields.length !== 1 ? "s" : ""}
                </span>
              </div>

              {fields.length === 0 && (
                <div className="rounded-xl border-2 border-dashed border-teal-200 p-8 text-center">
                  <MapPin className="mx-auto mb-2 h-8 w-8 text-teal-300" />
                  <p className="text-sm text-teal-600">
                    No stops yet. Add at least 2 stops to your tour.
                  </p>
                </div>
              )}

              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`rounded-xl border border-teal-200 bg-teal-50/30 p-4 transition-opacity ${
                      dragIndex === index ? "opacity-50" : "opacity-100"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex cursor-grab flex-col items-center gap-1 pt-1 active:cursor-grabbing">
                        <GripVertical className="h-4 w-4 text-teal-400" />
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-saffron-600 text-xs font-bold text-white">
                          {index + 1}
                        </span>
                      </div>
                      <div className="flex-1 space-y-3">
                        <div>
                          <input
                            {...register(`stops.${index}.title`)}
                            placeholder="Stop title"
                            className="w-full rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-saffron-600"
                          />
                          {errors.stops?.[index]?.title && (
                            <p className="mt-1 text-xs text-red-500">
                              {errors.stops[index].title?.message}
                            </p>
                          )}
                        </div>
                        <textarea
                          {...register(`stops.${index}.description`)}
                          rows={2}
                          placeholder="Describe this location and its significance..."
                          className="w-full resize-none rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-saffron-600"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="mb-1 block text-xs text-teal-600">
                              Latitude *
                            </label>
                            <input
                              {...register(`stops.${index}.latitude`)}
                              type="number"
                              step="0.000001"
                              placeholder="e.g. 12.295810"
                              className="w-full rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-saffron-600"
                            />
                            {errors.stops?.[index]?.latitude && (
                              <p className="mt-1 text-xs text-red-500">
                                {errors.stops[index].latitude?.message}
                              </p>
                            )}
                          </div>
                          <div>
                            <label className="mb-1 block text-xs text-teal-600">
                              Longitude *
                            </label>
                            <input
                              {...register(`stops.${index}.longitude`)}
                              type="number"
                              step="0.000001"
                              placeholder="e.g. 76.639103"
                              className="w-full rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-saffron-600"
                            />
                            {errors.stops?.[index]?.longitude && (
                              <p className="mt-1 text-xs text-red-500">
                                {errors.stops[index].longitude?.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <p className="flex items-center gap-1 text-xs text-teal-500">
                          <Navigation className="h-3 w-3" />
                          Tip: Right-click on Google Maps to copy coordinates
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="p-1 text-red-400 transition-colors hover:text-red-600"
                        aria-label="Remove stop"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {errors.stops?.root && (
                <p className="text-xs text-red-500">
                  {errors.stops.root.message}
                </p>
              )}
              {errors.stops?.message && (
                <p className="text-xs text-red-500">{errors.stops.message}</p>
              )}

              <button
                type="button"
                onClick={() =>
                  append({
                    title: "",
                    description: "",
                    latitude: 0,
                    longitude: 0,
                    linked_story_id: "",
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-saffron-300 py-3 text-sm font-medium text-saffron-600 transition-colors hover:bg-saffron-50"
              >
                <Plus className="h-4 w-4" />
                Add Stop
              </button>
            </div>
          )}

          {/* STEP 3: Route Preview */}
          {currentStep === 2 && (
            <div className="space-y-4 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-ink-900">
                Route Preview
              </h2>
              <p className="text-sm text-teal-600">
                {stopMarkers.length} stop{stopMarkers.length !== 1 ? "s" : ""}{" "}
                on your route
              </p>

              {stopMarkers.length >= 2 ? (
                <TourRouteMap markers={stopMarkers} />
              ) : (
                <div className="flex h-64 items-center justify-center rounded-xl border border-teal-200 bg-teal-50">
                  <div className="text-center">
                    <MapPin className="mx-auto mb-2 h-8 w-8 text-teal-300" />
                    <p className="text-sm text-teal-600">
                      Add at least 2 stops with coordinates to see the route
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {watchedStops.map((stop, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg bg-teal-50 p-3 text-sm"
                  >
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-saffron-600 text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="flex-1 font-medium text-ink-900">
                      {stop.title || `Stop ${i + 1}`}
                    </span>
                    {stop.latitude && stop.longitude ? (
                      <span className="text-xs text-teal-500">
                        {Number(stop.latitude).toFixed(4)},{" "}
                        {Number(stop.longitude).toFixed(4)}
                      </span>
                    ) : (
                      <span className="text-xs text-red-400">
                        No coordinates
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Publish */}
          {currentStep === 3 && (
            <div className="space-y-5 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-ink-900">
                Review & Publish
              </h2>

              <div className="space-y-3 rounded-xl bg-teal-50 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-ink-900">
                      {watchedValues.title}
                    </h3>
                    {selectedTownName && (
                      <p className="mt-0.5 text-sm text-teal-600">
                        {selectedTownName}
                      </p>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      watchedValues.difficulty === "Easy"
                        ? "bg-green-100 text-green-700"
                        : watchedValues.difficulty === "Moderate"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {watchedValues.difficulty}
                  </span>
                </div>
                <p className="line-clamp-3 text-sm text-teal-700">
                  {watchedValues.description}
                </p>
                <div className="flex gap-4 text-xs text-teal-600">
                  {watchedValues.distance_km && (
                    <span>{watchedValues.distance_km} km</span>
                  )}
                  {watchedValues.duration_minutes && (
                    <span>{watchedValues.duration_minutes} min</span>
                  )}
                  <span>{fields.length} stops</span>
                </div>
              </div>

              {submitError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-saffron-600 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-saffron-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Publish Tour
                  </>
                )}
              </button>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="mt-6 flex justify-between">
            <button
              type="button"
              onClick={goBack}
              disabled={currentStep === 0}
              className="flex items-center gap-1.5 rounded-xl border border-teal-200 px-5 py-2.5 text-sm font-medium text-ink-900 transition-colors hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>

            {currentStep < 3 && (
              <button
                type="button"
                onClick={goNext}
                className="flex items-center gap-1.5 rounded-xl bg-saffron-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-saffron-700"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
