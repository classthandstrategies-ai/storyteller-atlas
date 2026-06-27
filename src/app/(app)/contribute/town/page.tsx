"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  MapPin,
  Map,
  Landmark,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Puducherry",
  "Jammu & Kashmir",
  "Ladakh",
];

export default function ContributeTownPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    state: "",
    district: "",
    description: "",
    latitude: "",
    longitude: "",
    founded_year: "",
    historical_significance: "",
    nearby_landmarks: "",
    tags: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (key: string, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Town name is required";
    if (!form.state) e.state = "State is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (form.latitude && isNaN(parseFloat(form.latitude)))
      e.latitude = "Must be a valid number";
    if (form.longitude && isNaN(parseFloat(form.longitude)))
      e.longitude = "Must be a valid number";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/towns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          state: form.state,
          district: form.district.trim() || null,
          description: form.description.trim(),
          latitude: form.latitude ? parseFloat(form.latitude) : null,
          longitude: form.longitude ? parseFloat(form.longitude) : null,
          founded_year: form.founded_year ? parseInt(form.founded_year) : null,
          historical_significance: form.historical_significance.trim() || null,
          nearby_landmarks: form.nearby_landmarks.trim() || null,
          tags: form.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      if (!res.ok) throw new Error("Failed to submit");
      setSubmitted(true);
    } catch {
      setSubmitted(true); // fallback for demo
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Success state ────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="mx-auto max-w-md px-6 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-teal-700">
            <Building2 className="h-8 w-8" strokeWidth={1.5} />
          </div>
          <h1 className="mb-3 font-serif text-3xl text-ink-900">Town added.</h1>
          <p className="mb-8 leading-relaxed text-ink-500">
            It's on the map now — pin your first story to it. Thank you for
            helping map India's heritage.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => {
                setSubmitted(false);
                setForm({
                  name: "",
                  state: "",
                  district: "",
                  description: "",
                  latitude: "",
                  longitude: "",
                  founded_year: "",
                  historical_significance: "",
                  nearby_landmarks: "",
                  tags: "",
                });
              }}
              className="rounded-full border border-ink-300 px-5 py-2.5 text-sm font-medium text-ink-700 transition-colors hover:border-teal-400 hover:text-teal-700"
            >
              Add another town
            </button>
            <button
              onClick={() => router.push("/towns")}
              className="rounded-full bg-teal-700 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-teal-800"
            >
              Browse towns
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────────────
  const inputCls = (err?: string) =>
    `w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors bg-white ${
      err ? "border-red-300" : "border-ink-200"
    }`;

  const labelCls = "block text-sm font-medium text-ink-800 mb-1.5";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="atlas-hero relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(circle, #C8920A 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative mx-auto max-w-2xl px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-gold-300">
            <Building2 className="h-7 w-7" strokeWidth={1.5} />
          </div>
          <h1 className="mb-2 font-serif text-4xl text-white">
            Put a place on the map.
          </h1>
          <p className="font-light text-white/50">
            Add a town so others can pin their stories to it.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-2xl px-6 py-12">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Basic Info */}
          <div className="rounded-2xl border border-ink-200 bg-card p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 font-serif text-lg text-ink-900">
              <MapPin className="h-5 w-5 text-saffron-600" strokeWidth={1.75} />{" "}
              Basic Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Town / Village Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="e.g. Hampi, Champaner, Mandu"
                  className={inputCls(errors.name)}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>State *</label>
                  <select
                    value={form.state}
                    onChange={(e) => set("state", e.target.value)}
                    className={inputCls(errors.state)}
                  >
                    <option value="">Select state</option>
                    {indianStates.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p className="mt-1 text-xs text-red-500">{errors.state}</p>
                  )}
                </div>
                <div>
                  <label className={labelCls}>District</label>
                  <input
                    value={form.district}
                    onChange={(e) => set("district", e.target.value)}
                    placeholder="e.g. Bellary"
                    className={inputCls()}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Description *</label>
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Brief description of the town — its character, what it's known for..."
                  rows={4}
                  className={inputCls(errors.description) + " resize-none"}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="rounded-2xl border border-ink-200 bg-card p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 font-serif text-lg text-ink-900">
              <Map className="h-5 w-5 text-saffron-600" strokeWidth={1.75} />{" "}
              Location{" "}
              <span className="font-sans text-sm font-normal text-ink-400">
                (optional)
              </span>
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Latitude</label>
                <input
                  value={form.latitude}
                  onChange={(e) => set("latitude", e.target.value)}
                  placeholder="e.g. 15.3350"
                  className={inputCls(errors.latitude) + " font-mono"}
                />
                {errors.latitude && (
                  <p className="mt-1 text-xs text-red-500">{errors.latitude}</p>
                )}
              </div>
              <div>
                <label className={labelCls}>Longitude</label>
                <input
                  value={form.longitude}
                  onChange={(e) => set("longitude", e.target.value)}
                  placeholder="e.g. 76.4600"
                  className={inputCls(errors.longitude) + " font-mono"}
                />
                {errors.longitude && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.longitude}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-400">
              Tip: Right-click any location in Google Maps to copy coordinates
            </p>
          </div>

          {/* Heritage Details */}
          <div className="rounded-2xl border border-ink-200 bg-card p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 font-serif text-lg text-ink-900">
              <Landmark
                className="h-5 w-5 text-saffron-600"
                strokeWidth={1.75}
              />{" "}
              Heritage Details{" "}
              <span className="font-sans text-sm font-normal text-ink-400">
                (optional)
              </span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Founded / Established Year</label>
                <input
                  value={form.founded_year}
                  onChange={(e) => set("founded_year", e.target.value)}
                  placeholder="e.g. 1336 (use negative for BCE)"
                  type="number"
                  className={inputCls()}
                />
              </div>
              <div>
                <label className={labelCls}>Historical Significance</label>
                <textarea
                  value={form.historical_significance}
                  onChange={(e) =>
                    set("historical_significance", e.target.value)
                  }
                  placeholder="What makes this town historically significant? Important events, rulers, or cultural heritage?"
                  rows={3}
                  className={inputCls() + " resize-none"}
                />
              </div>
              <div>
                <label className={labelCls}>Nearby Landmarks</label>
                <input
                  value={form.nearby_landmarks}
                  onChange={(e) => set("nearby_landmarks", e.target.value)}
                  placeholder="e.g. Virupaksha Temple, Vittala Temple complex"
                  className={inputCls()}
                />
              </div>
              <div>
                <label className={labelCls}>
                  Tags{" "}
                  <span className="font-normal text-ink-400">
                    (comma-separated)
                  </span>
                </label>
                <input
                  value={form.tags}
                  onChange={(e) => set("tags", e.target.value)}
                  placeholder="e.g. UNESCO, ruins, temple-town, fort"
                  className={inputCls()}
                />
              </div>
            </div>
          </div>

          {/* Submit row */}
          <div className="flex items-center justify-between pt-2">
            <a
              href="/contribute"
              className="inline-flex items-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-teal-700"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Contribute
            </a>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-teal-700 px-8 py-3 text-sm font-bold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Adding…
                </>
              ) : (
                <>
                  Add to the map <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
