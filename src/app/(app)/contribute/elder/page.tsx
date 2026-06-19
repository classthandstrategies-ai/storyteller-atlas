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
  const [loadingTowns, setLoadingTowns] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_last_witness: false },
  });

  const isLastWitness = watch("is_last_witness");

  const searchTowns = async (q: string) => {
    setTownSearch(q);
    if (!q.trim()) { setTowns([]); return; }
    setLoadingTowns(true);
    const supabase = createClient();
    const { data } = await supabase.from("towns").select("id, name").ilike("name", `%${q}%`).limit(10);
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
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">&#10003;</div>
          <h2 className="text-2xl font-bold text-ink-900">Their memory is kept. Thank you.</h2>
          <p className="text-stone-500 mt-2">Taking you to the elders…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink-900">Honour a keeper of memory.</h1>
          <p className="text-stone-500 mt-1">Record someone who carries the living history of a place or craft — with their consent.</p>
        </div>

        {serverError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl border border-stone-200 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-ink-900 mb-1">Full Name *</label>
            <input
              {...register("name")}
              className="w-full border border-stone-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Elder's full name"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          {/* Age */}
          <div>
            <label className="block text-sm font-semibold text-ink-900 mb-1">Age (optional)</label>
            <input
              {...register("age")}
              type="number"
              min={1}
              max={130}
              className="w-full border border-stone-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Approximate age"
            />
          </div>

          {/* Town */}
          <div>
            <label className="block text-sm font-semibold text-ink-900 mb-1">Town *</label>
            <input
              type="text"
              value={townSearch}
              onChange={(e) => searchTowns(e.target.value)}
              className="w-full border border-stone-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Search for a town…"
            />
            {towns.length > 0 && (
              <div className="border border-stone-200 rounded-lg mt-1 bg-white shadow-lg divide-y divide-stone-100 max-h-48 overflow-y-auto">
                {towns.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setValue("town_id", t.id, { shouldValidate: true });
                      setTownSearch(t.name);
                      setTowns([]);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-ink-900 hover:bg-teal-50 transition"
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}
            <input type="hidden" {...register("town_id")} />
            {errors.town_id && <p className="text-red-500 text-xs mt-1">{errors.town_id.message}</p>}
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-semibold text-ink-900 mb-1">Biography *</label>
            <textarea
              {...register("bio")}
              rows={5}
              className="w-full border border-stone-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500 resize-none"
              placeholder="Who is this elder? What knowledge do they hold? What is their story?"
            />
            {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio.message}</p>}
          </div>

          {/* Last Witness Toggle */}
          <div className={cn(
            "flex items-start gap-4 p-4 rounded-xl border transition",
            isLastWitness ? "border-red-300 bg-red-50" : "border-stone-200 bg-stone-50"
          )}>
            <div className="flex-1">
              <p className="font-semibold text-ink-900">Last Witness</p>
              <p className="text-sm text-stone-500 mt-0.5">
                Is this elder one of the last people alive who witnessed or experienced certain historical events?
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
              <span className={cn(
                "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                isLastWitness ? "translate-x-5" : "translate-x-0"
              )} />
            </button>
          </div>

          {/* Specialization Tags */}
          <div>
            <label className="block text-sm font-semibold text-ink-900 mb-1">Specialization Tags</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); }}}
                className="flex-1 border border-stone-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                placeholder="e.g. Folklore, Partition History…"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2.5 bg-saffron-500 text-white rounded-lg font-medium hover:bg-saffron-700 transition text-sm"
              >
                Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1 bg-teal-50 text-teal-800 border border-teal-200 text-sm px-3 py-1 rounded-full">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="text-teal-600 hover:text-red-500 ml-0.5">&times;</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Photo URL */}
          <div>
            <label className="block text-sm font-semibold text-ink-900 mb-1">Photo URL (optional)</label>
            <input
              {...register("photo_url")}
              className="w-full border border-stone-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="https://example.com/photo.jpg"
            />
            {errors.photo_url && <p className="text-red-500 text-xs mt-1">{errors.photo_url.message}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-saffron-500 text-white font-bold py-3 rounded-lg hover:bg-saffron-700 transition disabled:opacity-60 text-lg"
          >
            {submitting ? "Saving…" : "Document this elder"}
          </button>
        </form>
      </div>
    </div>
  );
}
