"use client"

import { useState, useCallback, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useForm, useFieldArray, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import dynamic from "next/dynamic"
import {
  MapPin, Plus, Trash2, GripVertical, ChevronRight, ChevronLeft,
  CheckCircle, Loader2, Navigation
} from "lucide-react"
import { createTour, createTourStop } from "@/server/actions/tours"
import { searchTowns } from "@/server/actions/towns"
import { useAuth } from "@/hooks/useAuth"

// Dynamically import Leaflet map (no SSR)
const TourRouteMap = dynamic(() => import("@/components/maps/TourRouteMap"), {
  ssr: false,
  loading: () => (
    <div className="h-64 rounded-xl bg-teal-50 flex items-center justify-center">
      <Loader2 className="w-6 h-6 animate-spin text-saffron-600" />
    </div>
  ),
})

// ---- Zod schemas ----
const stopSchema = z.object({
  title: z.string().min(1, "Stop title required"),
  description: z.string().optional(),
  latitude: z.coerce.number().min(-90).max(90, "Invalid latitude"),
  longitude: z.coerce.number().min(-180).max(180, "Invalid longitude"),
  linked_story_id: z.string().optional(),
})

const tourSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(20, "Please write a longer description"),
  town_id: z.string().min(1, "Please select a town"),
  difficulty: z.enum(["Easy", "Moderate", "Challenging"]),
  distance_km: z.coerce.number().positive("Must be positive").optional(),
  duration_minutes: z.coerce.number().positive("Must be positive").optional(),
  cover_image_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  stops: z.array(stopSchema).min(2, "Add at least 2 stops"),
})

type TourFormData = z.infer<typeof tourSchema>

const DIFFICULTIES = [
  { value: "Easy", label: "Easy", description: "Flat terrain, short distance", color: "green" },
  { value: "Moderate", label: "Moderate", description: "Some hills, medium distance", color: "yellow" },
  { value: "Challenging", label: "Challenging", description: "Steep terrain, long distance", color: "red" },
] as const

const STEPS = ["Tour Details", "Add Stops", "Route Preview", "Publish"]

export default function ContributeTourPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [currentStep, setCurrentStep] = useState(0)
  const [isPending, startTransition] = useTransition()
  const [townSearch, setTownSearch] = useState("")
  const [townResults, setTownResults] = useState<any[]>([])
  const [selectedTownName, setSelectedTownName] = useState("")
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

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
  })

  const { fields, append, remove, move } = useFieldArray({ control, name: "stops" })
  const watchedStops = watch("stops")
  const watchedValues = watch()

  // Town search
  const handleTownSearch = async (query: string) => {
    setTownSearch(query)
    if (query.length < 2) { setTownResults([]); return }
    const { towns } = await searchTowns(query)
    setTownResults(towns || [])
  }

  const selectTown = (town: any) => {
    setValue("town_id", town.id)
    setSelectedTownName(`${town.name}, ${town.states?.name ?? ""}`)
    setTownResults([])
    setTownSearch("")
  }

  // Step navigation
  const goNext = async () => {
    const fieldsToValidate: (keyof TourFormData)[][] = [
      ["title", "description", "town_id", "difficulty"],
      ["stops"],
      [],
      [],
    ]
    const valid = await trigger(fieldsToValidate[currentStep] as any)
    if (valid) setCurrentStep((s) => Math.min(s + 1, 3))
  }

  const goBack = () => setCurrentStep((s) => Math.max(s - 1, 0))

  // Drag reorder
  const handleDragStart = (index: number) => setDragIndex(index)
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (dragIndex !== null && dragIndex !== index) {
      move(dragIndex, index)
      setDragIndex(index)
    }
  }
  const handleDragEnd = () => setDragIndex(null)

  // Final submit
  const onSubmit = (data: TourFormData) => {
    if (!user) { setSubmitError("You must be signed in"); return }
    startTransition(async () => {
      setSubmitError(null)
      const { tour, error } = await createTour({
        title: data.title,
        description: data.description,
        town_id: data.town_id,
        difficulty: data.difficulty,
        distance_km: data.distance_km,
        duration_minutes: data.duration_minutes,
        cover_image_url: data.cover_image_url || undefined,
        author_id: user.id,
      })

      if (error || !tour) {
        setSubmitError("Failed to create tour. Please try again.")
        return
      }

      // Create stops in order
      for (let i = 0; i < data.stops.length; i++) {
        const stop = data.stops[i]
        await createTourStop({
          tour_id: tour.id,
          title: stop.title,
          description: stop.description,
          latitude: stop.latitude,
          longitude: stop.longitude,
          sequence: i + 1,
          linked_story_id: stop.linked_story_id || undefined,
        })
      }

      router.push(`/tours/${tour.id}`)
    })
  }

  const stopMarkers = watchedStops
    .filter((s) => s.latitude && s.longitude)
    .map((s) => ({ lat: s.latitude, lng: s.longitude, title: s.title }))

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-ink-900">Turn the map into a journey.</h1>
          <p className="text-teal-700 mt-1">String heritage stops into a route others can follow on foot, GPS in hand.</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center mb-8">
          {STEPS.map((step, i) => (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              <button
                type="button"
                onClick={() => i < currentStep && setCurrentStep(i)}
                className="flex items-center gap-2 text-sm"
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-xs transition-all ${
                    i < currentStep
                      ? "bg-green-500 text-white"
                      : i === currentStep
                      ? "bg-saffron-600 text-white"
                      : "bg-teal-100 text-teal-500"
                  }`}
                >
                  {i < currentStep ? <CheckCircle className="w-4 h-4" /> : i + 1}
                </span>
                <span
                  className={`hidden sm:block font-medium ${
                    i === currentStep ? "text-saffron-600" : i < currentStep ? "text-green-600" : "text-teal-400"
                  }`}
                >
                  {step}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={`h-px flex-1 mx-2 ${i < currentStep ? "bg-green-300" : "bg-teal-200"}`} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* STEP 1: Tour Details */}
          {currentStep === 0 && (
            <div className="space-y-5 bg-white rounded-2xl border border-teal-100 shadow-sm p-6">
              <h2 className="font-semibold text-ink-900 text-lg">Tour Details</h2>

              <div>
                <label className="block text-sm font-medium text-ink-900 mb-1.5">Tour Title *</label>
                <input
                  {...register("title")}
                  placeholder="e.g. Heritage Walk through Old Mysore"
                  className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm focus:ring-2 focus:ring-saffron-600 focus:border-saffron-600 outline-none"
                />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-900 mb-1.5">Description *</label>
                <textarea
                  {...register("description")}
                  rows={4}
                  placeholder="Describe the tour, its historical significance, what visitors will experience..."
                  className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm focus:ring-2 focus:ring-saffron-600 focus:border-saffron-600 outline-none resize-none"
                />
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-900 mb-1.5">Town *</label>
                <div className="relative">
                  <input
                    type="text"
                    value={selectedTownName || townSearch}
                    onChange={(e) => { setSelectedTownName(""); handleTownSearch(e.target.value) }}
                    placeholder="Search for a town..."
                    className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm focus:ring-2 focus:ring-saffron-600 focus:border-saffron-600 outline-none"
                  />
                  {townResults.length > 0 && (
                    <div className="absolute z-10 top-full mt-1 w-full bg-white border border-teal-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {townResults.map((town) => (
                        <button
                          key={town.id}
                          type="button"
                          onClick={() => selectTown(town)}
                          className="w-full text-left px-3 py-2 text-sm hover:bg-teal-50 text-ink-900"
                        >
                          {town.name}
                          {town.states?.name && <span className="text-teal-500 ml-1">, {town.states.name}</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {errors.town_id && <p className="text-red-500 text-xs mt-1">{errors.town_id.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-900 mb-2">Difficulty *</label>
                <div className="grid grid-cols-3 gap-3">
                  <Controller
                    control={control}
                    name="difficulty"
                    render={({ field }) =>
                      DIFFICULTIES.map(({ value, label, description, color }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => field.onChange(value)}
                          className={`p-3 rounded-xl border-2 text-left transition-all ${
                            field.value === value
                              ? color === "green"
                                ? "border-green-500 bg-green-50"
                                : color === "yellow"
                                ? "border-yellow-500 bg-yellow-50"
                                : "border-red-500 bg-red-50"
                              : "border-teal-200 hover:border-teal-300"
                          }`}
                        >
                          <div className="font-semibold text-sm text-ink-900">{label}</div>
                          <div className="text-xs text-teal-600 mt-0.5">{description}</div>
                        </button>
                      )) as any
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-900 mb-1.5">Distance (km)</label>
                  <input
                    {...register("distance_km")}
                    type="number"
                    step="0.1"
                    placeholder="e.g. 2.5"
                    className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm focus:ring-2 focus:ring-saffron-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-900 mb-1.5">Duration (minutes)</label>
                  <input
                    {...register("duration_minutes")}
                    type="number"
                    placeholder="e.g. 90"
                    className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm focus:ring-2 focus:ring-saffron-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-900 mb-1.5">Cover Image URL</label>
                <input
                  {...register("cover_image_url")}
                  type="url"
                  placeholder="https://..."
                  className="w-full rounded-lg border border-teal-200 px-3 py-2.5 text-sm focus:ring-2 focus:ring-saffron-600 outline-none"
                />
                {errors.cover_image_url && <p className="text-red-500 text-xs mt-1">{errors.cover_image_url.message}</p>}
              </div>
            </div>
          )}

          {/* STEP 2: Add Stops */}
          {currentStep === 1 && (
            <div className="space-y-4 bg-white rounded-2xl border border-teal-100 shadow-sm p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-ink-900 text-lg">Tour Stops</h2>
                <span className="text-xs text-teal-600">{fields.length} stop{fields.length !== 1 ? "s" : ""}</span>
              </div>

              {fields.length === 0 && (
                <div className="rounded-xl border-2 border-dashed border-teal-200 p-8 text-center">
                  <MapPin className="w-8 h-8 text-teal-300 mx-auto mb-2" />
                  <p className="text-teal-600 text-sm">No stops yet. Add at least 2 stops to your tour.</p>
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
                      <div className="flex flex-col items-center gap-1 pt-1 cursor-grab active:cursor-grabbing">
                        <GripVertical className="w-4 h-4 text-teal-400" />
                        <span className="w-5 h-5 rounded-full bg-saffron-600 text-white text-xs font-bold flex items-center justify-center">
                          {index + 1}
                        </span>
                      </div>
                      <div className="flex-1 space-y-3">
                        <div>
                          <input
                            {...register(`stops.${index}.title`)}
                            placeholder="Stop title"
                            className="w-full rounded-lg border border-teal-200 px-3 py-2 text-sm focus:ring-2 focus:ring-saffron-600 outline-none bg-white"
                          />
                          {errors.stops?.[index]?.title && (
                            <p className="text-red-500 text-xs mt-1">{errors.stops[index].title?.message}</p>
                          )}
                        </div>
                        <textarea
                          {...register(`stops.${index}.description`)}
                          rows={2}
                          placeholder="Describe this location and its significance..."
                          className="w-full rounded-lg border border-teal-200 px-3 py-2 text-sm focus:ring-2 focus:ring-saffron-600 outline-none resize-none bg-white"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs text-teal-600 mb-1 block">Latitude *</label>
                            <input
                              {...register(`stops.${index}.latitude`)}
                              type="number"
                              step="0.000001"
                              placeholder="e.g. 12.295810"
                              className="w-full rounded-lg border border-teal-200 px-3 py-2 text-sm focus:ring-2 focus:ring-saffron-600 outline-none bg-white"
                            />
                            {errors.stops?.[index]?.latitude && (
                              <p className="text-red-500 text-xs mt-1">{errors.stops[index].latitude?.message}</p>
                            )}
                          </div>
                          <div>
                            <label className="text-xs text-teal-600 mb-1 block">Longitude *</label>
                            <input
                              {...register(`stops.${index}.longitude`)}
                              type="number"
                              step="0.000001"
                              placeholder="e.g. 76.639103"
                              className="w-full rounded-lg border border-teal-200 px-3 py-2 text-sm focus:ring-2 focus:ring-saffron-600 outline-none bg-white"
                            />
                            {errors.stops?.[index]?.longitude && (
                              <p className="text-red-500 text-xs mt-1">{errors.stops[index].longitude?.message}</p>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-teal-500 flex items-center gap-1">
                          <Navigation className="w-3 h-3" />
                          Tip: Right-click on Google Maps to copy coordinates
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="text-red-400 hover:text-red-600 p-1 transition-colors"
                        aria-label="Remove stop"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {errors.stops?.root && (
                <p className="text-red-500 text-xs">{errors.stops.root.message}</p>
              )}
              {errors.stops?.message && (
                <p className="text-red-500 text-xs">{errors.stops.message}</p>
              )}

              <button
                type="button"
                onClick={() =>
                  append({ title: "", description: "", latitude: 0, longitude: 0, linked_story_id: "" })
                }
                className="w-full py-3 rounded-xl border-2 border-dashed border-saffron-300 text-saffron-600 hover:bg-saffron-50 transition-colors flex items-center justify-center gap-2 font-medium text-sm"
              >
                <Plus className="w-4 h-4" />
                Add Stop
              </button>
            </div>
          )}

          {/* STEP 3: Route Preview */}
          {currentStep === 2 && (
            <div className="space-y-4 bg-white rounded-2xl border border-teal-100 shadow-sm p-6">
              <h2 className="font-semibold text-ink-900 text-lg">Route Preview</h2>
              <p className="text-sm text-teal-600">
                {stopMarkers.length} stop{stopMarkers.length !== 1 ? "s" : ""} on your route
              </p>

              {stopMarkers.length >= 2 ? (
                <TourRouteMap markers={stopMarkers} />
              ) : (
                <div className="h-64 rounded-xl bg-teal-50 flex items-center justify-center border border-teal-200">
                  <div className="text-center">
                    <MapPin className="w-8 h-8 text-teal-300 mx-auto mb-2" />
                    <p className="text-sm text-teal-600">Add at least 2 stops with coordinates to see the route</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {watchedStops.map((stop, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-teal-50 text-sm">
                    <span className="w-5 h-5 rounded-full bg-saffron-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="font-medium text-ink-900 flex-1">{stop.title || `Stop ${i + 1}`}</span>
                    {stop.latitude && stop.longitude ? (
                      <span className="text-xs text-teal-500">
                        {Number(stop.latitude).toFixed(4)}, {Number(stop.longitude).toFixed(4)}
                      </span>
                    ) : (
                      <span className="text-xs text-red-400">No coordinates</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Publish */}
          {currentStep === 3 && (
            <div className="space-y-5 bg-white rounded-2xl border border-teal-100 shadow-sm p-6">
              <h2 className="font-semibold text-ink-900 text-lg">Review & Publish</h2>

              <div className="rounded-xl bg-teal-50 p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-ink-900">{watchedValues.title}</h3>
                    {selectedTownName && <p className="text-sm text-teal-600 mt-0.5">{selectedTownName}</p>}
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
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
                <p className="text-sm text-teal-700 line-clamp-3">{watchedValues.description}</p>
                <div className="flex gap-4 text-xs text-teal-600">
                  {watchedValues.distance_km && <span>{watchedValues.distance_km} km</span>}
                  {watchedValues.duration_minutes && <span>{watchedValues.duration_minutes} min</span>}
                  <span>{fields.length} stops</span>
                </div>
              </div>

              {submitError && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Publish Tour
                  </>
                )}
              </button>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={goBack}
              disabled={currentStep === 0}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-teal-200 text-ink-900 font-medium text-sm hover:bg-teal-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {currentStep < 3 && (
              <button
                type="button"
                onClick={goNext}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-semibold text-sm transition-colors"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
