// @ts-nocheck
"use client";

import { useState, useEffect, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Mic, ArrowLeft, ArrowRight, X } from "lucide-react";

const STEPS = [
  { label: "Select Elder" },
  { label: "Interview Details" },
  { label: "Transcript" },
  { label: "Audio Upload" },
  { label: "Link Story" },
  { label: "Review" },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="mb-10 flex flex-wrap items-center justify-center gap-1">
      {STEPS.map((step, i) => {
        const isDone = current > i;
        const isCurrent = current === i;
        return (
          <div key={i} className="flex items-center gap-1">
            <div
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition",
                isDone && "bg-saffron-500 text-white",
                isCurrent &&
                  "border-2 border-saffron-500 bg-white text-saffron-500",
                !isDone &&
                  !isCurrent &&
                  "border-2 border-stone-200 bg-white text-stone-400"
              )}
            >
              {isDone ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : (
                i + 1
              )}
            </div>
            <span
              className={cn(
                "hidden text-xs font-medium sm:block",
                isCurrent
                  ? "text-saffron-500"
                  : isDone
                    ? "text-stone-600"
                    : "text-stone-400"
              )}
            >
              {step.label}
            </span>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "mx-0.5 h-0.5 w-4",
                  isDone ? "bg-saffron-500" : "bg-stone-200"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

type OralHistoryForm = {
  elder_id: string;
  elder_name: string;
  title: string;
  date_recorded: string;
  description: string;
  transcript: string;
  audio_url: string;
  story_id: string;
};

function OralHistoryWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillElderId = searchParams.get("elderId") || "";

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<OralHistoryForm>({
    elder_id: prefillElderId,
    elder_name: "",
    title: "",
    date_recorded: "",
    description: "",
    transcript: "",
    audio_url: "",
    story_id: "",
  });

  const [elderSearch, setElderSearch] = useState("");
  const [elderResults, setElderResults] = useState<
    Array<{ id: string; name: string; towns: any }>
  >([]);
  const [storySearch, setStorySearch] = useState("");
  const [storyResults, setStoryResults] = useState<
    Array<{ id: string; title: string; slug: string }>
  >([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Pre-fill elder name if elderId provided
  useEffect(() => {
    if (prefillElderId) {
      const supabase = createClient();
      supabase
        .from("elders")
        .select("id, name")
        .eq("id", prefillElderId)
        .single()
        .then(({ data }) => {
          if (data)
            setForm((f) => ({
              ...f,
              elder_id: data.id,
              elder_name: data.name,
            }));
        });
    }
  }, [prefillElderId]);

  const searchElders = async (q: string) => {
    setElderSearch(q);
    if (!q.trim()) {
      setElderResults([]);
      return;
    }
    const supabase = createClient();
    const { data } = await supabase
      .from("elders")
      .select("id, name, towns(name)")
      .ilike("name", `%${q}%`)
      .limit(10);
    setElderResults(data ?? []);
  };

  const searchStories = async (q: string) => {
    setStorySearch(q);
    if (!q.trim()) {
      setStoryResults([]);
      return;
    }
    const supabase = createClient();
    const { data } = await supabase
      .from("stories")
      .select("id, title, slug")
      .ilike("title", `%${q}%`)
      .limit(10);
    setStoryResults(data ?? []);
  };

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => Math.max(0, s - 1));

  const set = (updates: Partial<OralHistoryForm>) =>
    setForm((f) => ({ ...f, ...updates }));

  const handleSubmit = async () => {
    setSubmitting(true);
    setServerError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const payload = {
        elder_id: form.elder_id,
        title: form.title,
        date_recorded: form.date_recorded || null,
        description: form.description || null,
        transcript: form.transcript || null,
        audio_url: form.audio_url || null,
        story_id: form.story_id || null,
        interviewer_id: user?.id ?? null,
      };
      const { error } = await supabase.from("oral_histories").insert([payload]);
      if (error) throw new Error(error.message);
      setSuccess(true);
      setTimeout(() => router.push("/elders/" + form.elder_id), 2000);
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
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-saffron-100 text-saffron-600">
            <Mic className="h-8 w-8" strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-bold text-ink-900">
            Caught in their own voice. Thank you.
          </h2>
          <p className="mt-2 text-stone-500">Taking you back…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink-900">
            Catch it in their own voice.
          </h1>
          <p className="mt-1 text-stone-500">
            Transcribe a conversation, link the audio, and tie it to the places
            and stories it touches.
          </p>
        </div>

        <StepIndicator current={step} />

        {serverError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          {/* Step 0: Select Elder */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="mb-1 text-xl font-bold text-ink-900">
                  Who did you interview?
                </h2>
                <p className="text-sm text-stone-500">
                  Search for an existing elder, or add a new one.
                </p>
              </div>
              {form.elder_id && form.elder_name && (
                <div className="flex items-center justify-between rounded-lg border border-saffron-500/30 bg-saffron-500/5 px-4 py-3">
                  <div>
                    <p className="font-semibold text-ink-900">
                      {form.elder_name}
                    </p>
                    <p className="text-xs text-stone-500">Selected elder</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => set({ elder_id: "", elder_name: "" })}
                    className="text-stone-400 hover:text-red-500"
                    aria-label="Clear elder"
                  >
                    <X className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              )}
              {!form.elder_id && (
                <div>
                  <label className="mb-1 block text-sm font-semibold text-ink-900">
                    Search Elders
                  </label>
                  <input
                    type="text"
                    value={elderSearch}
                    onChange={(e) => searchElders(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    placeholder="Type elder's name…"
                  />
                  {elderResults.length > 0 && (
                    <div className="mt-1 max-h-48 divide-y divide-stone-100 overflow-y-auto rounded-lg border border-stone-200 bg-white shadow-lg">
                      {elderResults.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => {
                            set({ elder_id: e.id, elder_name: e.name });
                            setElderSearch(e.name);
                            setElderResults([]);
                          }}
                          className="w-full px-4 py-2.5 text-left text-sm transition hover:bg-teal-50"
                        >
                          <span className="font-medium text-ink-900">
                            {e.name}
                          </span>
                          {(e.towns as any)?.name && (
                            <span className="ml-2 text-stone-400">
                              {(e.towns as any).name}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="mt-3 border-t border-stone-100 pt-3">
                    <a
                      href="/contribute/elder"
                      className="text-sm font-medium text-saffron-500 hover:underline"
                    >
                      + Add a new elder first
                    </a>
                  </div>
                </div>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!form.elder_id}
                  onClick={next}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-8 py-2.5 font-semibold transition",
                    form.elder_id
                      ? "bg-saffron-500 text-white hover:bg-saffron-700"
                      : "cursor-not-allowed bg-stone-100 text-stone-400"
                  )}
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Interview Details */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-ink-900">
                Interview Details
              </h2>
              <div>
                <label className="mb-1 block text-sm font-semibold text-ink-900">
                  Interview Title *
                </label>
                <input
                  value={form.title}
                  onChange={(e) => set({ title: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  placeholder="e.g. Memories of Partition — Amritsar 1947"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-ink-900">
                  Date Recorded
                </label>
                <input
                  type="date"
                  value={form.date_recorded}
                  onChange={(e) => set({ date_recorded: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-ink-900">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => set({ description: e.target.value })}
                  rows={3}
                  className="w-full resize-none rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  placeholder="Brief summary of what was discussed…"
                />
              </div>
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={back}
                  className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-6 py-2.5 font-medium text-stone-600 transition hover:bg-stone-50"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="button"
                  disabled={!form.title.trim()}
                  onClick={next}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-8 py-2.5 font-semibold transition",
                    form.title.trim()
                      ? "bg-saffron-500 text-white hover:bg-saffron-700"
                      : "cursor-not-allowed bg-stone-100 text-stone-400"
                  )}
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Transcript */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="mb-1 text-xl font-bold text-ink-900">
                  Transcript
                </h2>
                <p className="text-sm text-stone-500">
                  Type or paste the transcript of the conversation.
                </p>
              </div>
              <textarea
                value={form.transcript}
                onChange={(e) => set({ transcript: e.target.value })}
                rows={14}
                className="w-full resize-y rounded-lg border border-stone-300 px-4 py-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
                placeholder="[Interviewer]: Tell me about…&#10;&#10;[Elder]: I remember when…"
              />
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={back}
                  className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-6 py-2.5 font-medium text-stone-600 transition hover:bg-stone-50"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center gap-2 rounded-lg bg-saffron-500 px-8 py-2.5 font-semibold text-white transition hover:bg-saffron-700"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Audio Upload */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="mb-1 text-xl font-bold text-ink-900">
                  Audio Recording
                </h2>
                <p className="text-sm text-stone-500">
                  Provide a URL to the audio file (.mp3 or .wav).
                </p>
              </div>
              <div className="rounded-xl border-2 border-dashed border-stone-200 p-8 text-center">
                <Mic
                  className="mx-auto mb-3 h-9 w-9 text-saffron-500"
                  strokeWidth={1.5}
                />
                <p className="mb-1 text-sm font-medium text-ink-900">
                  Audio File URL
                </p>
                <p className="mb-4 text-xs text-stone-400">
                  Paste the public URL of your .mp3 or .wav file
                </p>
                <input
                  type="url"
                  value={form.audio_url}
                  onChange={(e) => set({ audio_url: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  placeholder="https://storage.example.com/interview.mp3"
                />
              </div>
              {form.audio_url && (
                <div>
                  <p className="mb-2 text-xs font-medium text-stone-500">
                    Preview:
                  </p>
                  <audio controls className="w-full accent-saffron-600">
                    <source src={form.audio_url} />
                  </audio>
                </div>
              )}
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={back}
                  className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-6 py-2.5 font-medium text-stone-600 transition hover:bg-stone-50"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center gap-2 rounded-lg bg-saffron-500 px-8 py-2.5 font-semibold text-white transition hover:bg-saffron-700"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Link Story */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="mb-1 text-xl font-bold text-ink-900">
                  Link to a Story (optional)
                </h2>
                <p className="text-sm text-stone-500">
                  Is this oral history related to an existing story in the
                  Atlas?
                </p>
              </div>
              {form.story_id && storySearch && (
                <div className="flex items-center justify-between rounded-lg border border-saffron-500/30 bg-saffron-500/5 px-4 py-3">
                  <p className="font-semibold text-ink-900">{storySearch}</p>
                  <button
                    type="button"
                    onClick={() => {
                      set({ story_id: "" });
                      setStorySearch("");
                    }}
                    className="text-stone-400 hover:text-red-500"
                    aria-label="Clear story"
                  >
                    <X className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              )}
              {!form.story_id && (
                <div>
                  <input
                    type="text"
                    value={storySearch}
                    onChange={(e) => searchStories(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    placeholder="Search stories by title…"
                  />
                  {storyResults.length > 0 && (
                    <div className="mt-1 max-h-48 divide-y divide-stone-100 overflow-y-auto rounded-lg border border-stone-200 bg-white shadow-lg">
                      {storyResults.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            set({ story_id: s.id });
                            setStorySearch(s.title);
                            setStoryResults([]);
                          }}
                          className="w-full px-4 py-2.5 text-left text-sm font-medium text-ink-900 transition hover:bg-teal-50"
                        >
                          {s.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={back}
                  className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-6 py-2.5 font-medium text-stone-600 transition hover:bg-stone-50"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center gap-2 rounded-lg bg-saffron-500 px-8 py-2.5 font-semibold text-white transition hover:bg-saffron-700"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Review */}
          {step === 5 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-ink-900">
                Review &amp; Submit
              </h2>
              <div className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white">
                <div className="p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                    Elder
                  </p>
                  <p className="font-medium text-ink-900">{form.elder_name}</p>
                </div>
                <div className="p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                    Title
                  </p>
                  <p className="font-medium text-ink-900">{form.title}</p>
                </div>
                {form.date_recorded && (
                  <div className="p-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Date
                    </p>
                    <p className="text-stone-700">{form.date_recorded}</p>
                  </div>
                )}
                {form.description && (
                  <div className="p-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Description
                    </p>
                    <p className="text-sm text-stone-700">{form.description}</p>
                  </div>
                )}
                {form.transcript && (
                  <div className="p-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Transcript
                    </p>
                    <p className="line-clamp-3 text-sm text-stone-700">
                      {form.transcript}
                    </p>
                  </div>
                )}
                {form.audio_url && (
                  <div className="p-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Audio
                    </p>
                    <p className="truncate text-sm text-saffron-500">
                      {form.audio_url}
                    </p>
                  </div>
                )}
                {form.story_id && (
                  <div className="p-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Linked Story
                    </p>
                    <p className="text-sm text-stone-700">{storySearch}</p>
                  </div>
                )}
              </div>
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={back}
                  className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-6 py-2.5 font-medium text-stone-600 transition hover:bg-stone-50"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="rounded-lg bg-saffron-500 px-10 py-2.5 font-bold text-white transition hover:bg-saffron-700 disabled:opacity-60"
                >
                  {submitting ? "Saving…" : "Add to the map"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// useSearchParams() must be wrapped in a Suspense boundary in the App Router.
export default function RecordOralHistoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink-100" />}>
      <OralHistoryWizard />
    </Suspense>
  );
}
