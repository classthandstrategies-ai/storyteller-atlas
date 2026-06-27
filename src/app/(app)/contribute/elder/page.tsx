// @ts-nocheck
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.string().optional(),
  town_id: z.string().min(1, "Please select a town"),
  bio: z.string().min(20, "Bio must be at least 20 characters"),
  is_last_witness: z.boolean(),
  specialization_tags: z.string().optional(),
  photo_url: z.string().url("Enter a valid URL").or(z.literal("")).optional(),
});

type FormData = z.infer<typeof schema>;

export default function ContributeElderPage() {
  const router = useRouter();
  const [towns, setTowns] = useState<Array<{ id: string; name: string }>>([]);
  const [townSearch, setTownSearch] = useState("");
  const [, setLoadingTowns] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_last_witness: false },
  });

  const isLastWitness = watch("is_last_witness");

  const searchTowns = async (q: string) => {
    setTownSearch(q);
    if (!q.trim()) {
      setTowns([]);
      return;
    }
    setLoadingTowns(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("towns")
      .select("id, name")
      .ilike("name", `%${q}%`)
      .limit(10);
    setTowns(data ?? []);
    setLoadingTowns(false);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      const next = [...tags, t];
      setTags(next);
      setValue("specialization_tags", next.join(","));
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    const next = tags.filter((t) => t !== tag);
    setTags(next);
    setValue("specialization_tags", next.join(","));
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const supabase = createClient();
      const payload = {
        name: data.name,
        age: data.age ? parseInt(data.age) : null,
        town_id: data.town_id,
        bio: data.bio,
        is_last_witness: data.is_last_witness,
        specialization_tags: tags,
        photo_url: data.photo_url || null,
      };
      const { error } = await supabase.from("elders").insert([payload]);
      if (error) throw new Error(error.message);
      setSuccess(true);
      setTimeout(() => router.push("/elders"), 2000);
    } catch (e: any) {
      setServerError(e.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="text-center">
          <div className="mb-4 text-5xl">&#10003;</div>
          <h2 className="text-2xl font-bold text-ink-900">
            Their memory is kept. Thank you.
          </h2>
          <p className="mt-2 text-stone-500">Taking you to the elders…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink-900">
            Honour a keeper of memory.
          </h1>
          <p className="mt-1 text-stone-500">
            Record someone who carries the living history of a place or craft —
            with their consent.
          </p>
        </div>

        {serverError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {/* Name */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Full Name *
            </label>
            <input
              {...register("name")}
              className="w-full rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Elder's full name"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Age */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Age (optional)
            </label>
            <input
              {...register("age")}
              type="number"
              min={1}
              max={130}
              className="w-full rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Approximate age"
            />
          </div>

          {/* Town */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Town *
            </label>
            <input
              type="text"
              value={townSearch}
              onChange={(e) => searchTowns(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Search for a town…"
            />
            {towns.length > 0 && (
              <div className="mt-1 max-h-48 divide-y divide-stone-100 overflow-y-auto rounded-lg border border-stone-200 bg-white shadow-lg">
                {towns.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setValue("town_id", t.id, { shouldValidate: true });
                      setTownSearch(t.name);
                      setTowns([]);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-ink-900 transition hover:bg-teal-50"
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}
            <input type="hidden" {...register("town_id")} />
            {errors.town_id && (
              <p className="mt-1 text-xs text-red-500">
                {errors.town_id.message}
              </p>
            )}
          </div>

          {/* Bio */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Biography *
            </label>
            <textarea
              {...register("bio")}
              rows={5}
              className="w-full resize-none rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Who is this elder? What knowledge do they hold? What is their story?"
            />
            {errors.bio && (
              <p className="mt-1 text-xs text-red-500">{errors.bio.message}</p>
            )}
          </div>

          {/* Last Witness Toggle */}
          <div
            className={cn(
              "flex items-start gap-4 rounded-xl border p-4 transition",
              isLastWitness
                ? "border-red-300 bg-red-50"
                : "border-stone-200 bg-stone-50"
            )}
          >
            <div className="flex-1">
              <p className="font-semibold text-ink-900">Last Witness</p>
              <p className="mt-0.5 text-sm text-stone-500">
                Is this elder one of the last people alive who witnessed or
                experienced certain historical events?
              </p>
            </div>
            <button
              type="button"
              onClick={() => setValue("is_last_witness", !isLastWitness)}
              className={cn(
                "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out",
                isLastWitness ? "bg-red-600" : "bg-stone-300"
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                  isLastWitness ? "translate-x-5" : "translate-x-0"
                )}
              />
            </button>
          </div>

          {/* Specialization Tags */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Specialization Tags
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                className="flex-1 rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                placeholder="e.g. Folklore, Partition History…"
              />
              <button
                type="button"
                onClick={addTag}
                className="rounded-lg bg-saffron-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-saffron-700"
              >
                Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm text-teal-800"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-0.5 text-teal-600 hover:text-red-500"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Photo URL */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Photo URL (optional)
            </label>
            <input
              {...register("photo_url")}
              className="w-full rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="https://example.com/photo.jpg"
            />
            {errors.photo_url && (
              <p className="mt-1 text-xs text-red-500">
                {errors.photo_url.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-saffron-500 py-3 text-lg font-bold text-white transition hover:bg-saffron-700 disabled:opacity-60"
          >
            {submitting ? "Saving…" : "Document this elder"}
          </button>
        </form>
      </div>
    </div>
  );
}
