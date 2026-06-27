// @ts-nocheck
"use client";

import { useState, useReducer, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { categoryMeta, eraMeta, type Category, type Era } from "@/lib/theme";
import { categoryIcon } from "@/lib/icons";
import { createStory } from "@/server/actions/stories";
import { createClient } from "@/lib/supabase/client";
import StoryPreview from "@/components/stories/StoryPreview";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Check,
  ScrollText,
  Feather,
  ArrowLeft,
  ArrowRight,
  Plus,
  X,
} from "lucide-react";

// ---- Schemas ----

const step2Schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  summary: z.string().min(10, "Summary must be at least 10 characters"),
  category: z.string().min(1, "Select a category"),
  era: z.string().min(1, "Select an era"),
  town_id: z.string().optional(),
  lat: z.string().optional(),
  lng: z.string().optional(),
});

const step3Schema = z.object({
  content: z.string().min(50, "Story must be at least 50 characters"),
});

const sourceSchema = z.object({
  url: z.string().url("Enter a valid URL"),
  title: z.string().min(1, "Title required"),
  year: z.string().optional(),
  type: z.string().optional(),
});

type Town = { id: string; name: string };

type FormState = {
  story_type: "documented" | "legend" | "";
  title: string;
  summary: string;
  category: string;
  era: string;
  town_id: string;
  lat: string;
  lng: string;
  content: string;
  sources: Array<{ url: string; title: string; year: string; type: string }>;
};

const initialState: FormState = {
  story_type: "",
  title: "",
  summary: "",
  category: "",
  era: "",
  town_id: "",
  lat: "",
  lng: "",
  content: "",
  sources: [],
};

type Action =
  | { type: "SET"; payload: Partial<FormState> }
  | {
      type: "ADD_SOURCE";
      payload: { url: string; title: string; year: string; type: string };
    }
  | { type: "REMOVE_SOURCE"; index: number };

function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case "SET":
      return { ...state, ...action.payload };
    case "ADD_SOURCE":
      return { ...state, sources: [...state.sources, action.payload] };
    case "REMOVE_SOURCE":
      return {
        ...state,
        sources: state.sources.filter((_, i) => i !== action.index),
      };
    default:
      return state;
  }
}

// Shared input styling (themes correctly in light + dark)
const inputCls =
  "w-full border border-ink-300 rounded-lg px-4 py-2.5 bg-card text-ink-900 focus:outline-none focus:ring-2 focus:ring-saffron-500";

const STEPS = [
  { label: "Story Type" },
  { label: "Basic Info" },
  { label: "Write Story" },
  { label: "Sources" },
  { label: "Review" },
];

function StepIndicator({
  current,
  storyType,
}: {
  current: number;
  storyType: string;
}) {
  const visibleSteps =
    storyType === "legend" ? STEPS.filter((_, i) => i !== 3) : STEPS;

  return (
    <div className="mb-10 flex items-center justify-center gap-1 sm:gap-2">
      {visibleSteps.map((step, i) => {
        const actualIdx = storyType === "legend" && i >= 3 ? i + 1 : i;
        const isDone = current > actualIdx;
        const isCurrent = current === actualIdx;
        return (
          <div key={i} className="flex items-center gap-1 sm:gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition",
                isDone && "bg-saffron-500 text-white",
                isCurrent &&
                  "border-2 border-saffron-500 bg-card text-saffron-500",
                !isDone &&
                  !isCurrent &&
                  "border-2 border-ink-200 bg-card text-ink-400"
              )}
            >
              {isDone ? <Check className="h-4 w-4" strokeWidth={2.5} /> : i + 1}
            </div>
            <span
              className={cn(
                "hidden text-xs font-medium sm:block",
                isCurrent
                  ? "text-saffron-500"
                  : isDone
                    ? "text-ink-600"
                    : "text-ink-400"
              )}
            >
              {step.label}
            </span>
            {i < visibleSteps.length - 1 && (
              <div
                className={cn(
                  "mx-1 h-0.5 w-6",
                  isDone ? "bg-saffron-500" : "bg-ink-200"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---- Step 1 ----
function Step1({
  state,
  dispatch,
  onNext,
}: {
  state: FormState;
  dispatch: React.Dispatch<Action>;
  onNext: () => void;
}) {
  const [selected, setSelected] = useState<"documented" | "legend" | "">(
    state.story_type
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-1 text-2xl font-bold text-ink-900">
          What kind of story is this?
        </h2>
        <p className="text-ink-500">
          Choose the standard your story will be held to.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          {
            value: "documented" as const,
            Icon: ScrollText,
            label: "Documented History",
            desc: "Verifiable, sourced history — backed by inscriptions, gazetteers, ASI records, or reputable published accounts. Requires at least one source.",
          },
          {
            value: "legend" as const,
            Icon: Feather,
            label: "Living Legend",
            desc: "Folklore, myth, and oral tradition — the stories passed mouth to mouth that shape how a place understands itself. Flag it honestly, and credit who you heard it from.",
          },
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setSelected(opt.value)}
            className={cn(
              "rounded-xl border-2 p-6 text-left transition",
              selected === opt.value
                ? "border-saffron-500 bg-saffron-500/5"
                : "border-ink-200 bg-card hover:border-ink-300"
            )}
          >
            <opt.Icon
              className="mb-3 h-8 w-8 text-saffron-600"
              strokeWidth={1.5}
            />
            <p className="text-lg font-bold text-ink-900">{opt.label}</p>
            <p className="mt-1 text-sm text-ink-500">{opt.desc}</p>
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          disabled={!selected}
          onClick={() => {
            dispatch({ type: "SET", payload: { story_type: selected } });
            onNext();
          }}
          className={cn(
            "rounded-lg px-8 py-2.5 font-semibold transition",
            selected
              ? "bg-saffron-500 text-white hover:bg-saffron-700"
              : "cursor-not-allowed bg-ink-100 text-ink-400"
          )}
        >
          <span className="inline-flex items-center gap-2">
            Continue <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </div>
  );
}

// ---- Step 2 ----
function Step2({
  state,
  dispatch,
  onNext,
  onBack,
  towns,
}: {
  state: FormState;
  dispatch: React.Dispatch<Action>;
  onNext: () => void;
  onBack: () => void;
  towns: Town[];
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      title: state.title,
      summary: state.summary,
      category: state.category,
      era: state.era,
      town_id: state.town_id,
      lat: state.lat,
      lng: state.lng,
    },
  });
  const selectedCat = watch("category");

  const onSubmit = (data: any) => {
    dispatch({ type: "SET", payload: data });
    onNext();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="mb-1 text-2xl font-bold text-ink-900">Set the scene.</h2>
        <p className="text-ink-500">
          A title, a one-line summary, and where on the map it belongs.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-ink-900">
            Title *
          </label>
          <input
            {...register("title")}
            className={inputCls}
            placeholder="The name of your story"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-500">
              {errors.title.message as string}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-ink-900">
            Summary *
          </label>
          <textarea
            {...register("summary")}
            rows={3}
            className={cn(inputCls, "resize-none")}
            placeholder="One or two sentences a reader sees before opening the story…"
          />
          {errors.summary && (
            <p className="mt-1 text-xs text-red-500">
              {errors.summary.message as string}
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-ink-900">
            Category *
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Object.entries(categoryMeta).map(([key, meta]) => {
              const CatIcon = categoryIcon[key as Category] ?? ScrollText;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    setValue("category", key, { shouldValidate: true })
                  }
                  className={cn(
                    "flex items-center gap-2 rounded-lg border p-3 text-sm font-medium transition",
                    selectedCat === key
                      ? "border-saffron-500 bg-saffron-500/5 text-saffron-500"
                      : "border-ink-200 bg-card text-ink-600 hover:border-ink-300"
                  )}
                >
                  <CatIcon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{(meta as any).label}</span>
                </button>
              );
            })}
          </div>
          {errors.category && (
            <p className="mt-1 text-xs text-red-500">
              {errors.category.message as string}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Era *
            </label>
            <select {...register("era")} className={inputCls}>
              <option value="">Select era…</option>
              {Object.entries(eraMeta).map(([key, meta]) => (
                <option key={key} value={key}>
                  {(meta as any).label}
                </option>
              ))}
            </select>
            {errors.era && (
              <p className="mt-1 text-xs text-red-500">
                {errors.era.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Town
            </label>
            <select {...register("town_id")} className={inputCls}>
              <option value="">
                {towns.length ? "Select town…" : "Loading towns…"}
              </option>
              {towns.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-ink-400">
              Can&apos;t find it?{" "}
              <a
                href="/contribute/town"
                className="text-teal-700 hover:underline"
              >
                Add the town first.
              </a>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Latitude (optional)
            </label>
            <input
              {...register("lat")}
              type="number"
              step="any"
              className={inputCls}
              placeholder="e.g. 20.5937"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-900">
              Longitude (optional)
            </label>
            <input
              {...register("lng")}
              type="number"
              step="any"
              className={inputCls}
              placeholder="e.g. 78.9629"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-ink-300 px-6 py-2.5 font-medium text-ink-600 transition hover:bg-ink-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-saffron-500 px-8 py-2.5 font-semibold text-white transition hover:bg-saffron-700"
        >
          Continue <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}

// ---- Step 3 (Write + live preview) ----
function Step3({
  state,
  dispatch,
  onNext,
  onBack,
  towns,
}: {
  state: FormState;
  dispatch: React.Dispatch<Action>;
  onNext: () => void;
  onBack: () => void;
  towns: Town[];
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(step3Schema),
    defaultValues: { content: state.content },
  });
  // 'split' shows editor + preview side by side on large screens; the toggle
  // chooses which single pane is visible on small screens.
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const content = watch("content", state.content);
  const wordCount = content
    ? content.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const townName = towns.find((t) => t.id === state.town_id)?.name;

  const onSubmit = (data: any) => {
    dispatch({ type: "SET", payload: data });
    onNext();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="mb-1 text-2xl font-bold text-ink-900">
            Tell it in your own words.
          </h2>
          <p className="text-ink-500">
            Markdown is supported — the live preview shows exactly how readers
            will see it.
          </p>
        </div>
        {/* Mobile pane toggle */}
        <div className="inline-flex overflow-hidden rounded-lg border border-ink-300 text-sm font-medium lg:hidden">
          <button
            type="button"
            onClick={() => setMobileView("edit")}
            className={cn(
              "px-3 py-1.5",
              mobileView === "edit"
                ? "bg-saffron-500 text-white"
                : "bg-card text-ink-600"
            )}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setMobileView("preview")}
            className={cn(
              "px-3 py-1.5",
              mobileView === "preview"
                ? "bg-saffron-500 text-white"
                : "bg-card text-ink-600"
            )}
          >
            Preview
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Editor */}
        <div
          className={cn(
            "space-y-3",
            mobileView === "preview" && "hidden lg:block"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-500">{wordCount} words</span>
          </div>
          <textarea
            {...register("content")}
            rows={18}
            className="w-full resize-y rounded-lg border border-ink-300 bg-card px-4 py-3 font-mono text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
            placeholder="Begin your story here…&#10;&#10;You can use **bold**, *italic*, ## headings, and paragraph breaks."
          />
          {errors.content && (
            <p className="text-xs text-red-500">
              {errors.content.message as string}
            </p>
          )}

          <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
            <p className="mb-2 text-sm font-semibold text-teal-800">
              Make it breathe
            </p>
            <ul className="space-y-1.5 text-xs text-teal-700">
              <li>• Start with when and where</li>
              <li>• Name real people and places</li>
              <li>• Bring in what the place looks, sounds, and smells like</li>
              <li>• Mark what is known vs. believed</li>
            </ul>
          </div>
        </div>

        {/* Live preview */}
        <div className={cn(mobileView === "edit" && "hidden lg:block")}>
          <div className="mb-3 flex items-center gap-2">
            <span className="eyebrow text-saffron-600">Live preview</span>
            <span className="h-px flex-1 bg-ink-200" />
          </div>
          <StoryPreview
            title={state.title}
            summary={state.summary}
            content={content}
            storyType={state.story_type}
            category={state.category as Category}
            era={state.era as Era}
            townName={townName}
          />
        </div>
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-ink-300 px-6 py-2.5 font-medium text-ink-600 transition hover:bg-ink-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-saffron-500 px-8 py-2.5 font-semibold text-white transition hover:bg-saffron-700"
        >
          Continue <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}

// ---- Step 4 (Sources — documented only) ----
function Step4({
  state,
  dispatch,
  onNext,
  onBack,
}: {
  state: FormState;
  dispatch: React.Dispatch<Action>;
  onNext: () => void;
  onBack: () => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(sourceSchema),
  });

  const addSource = (data: any) => {
    dispatch({
      type: "ADD_SOURCE",
      payload: {
        url: data.url,
        title: data.title,
        year: data.year || "",
        type: data.type || "",
      },
    });
    reset();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-1 text-2xl font-bold text-ink-900">
          Show your receipts.
        </h2>
        <p className="text-ink-500">
          A documented story needs at least one source a reader could check.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(addSource)}
        className="space-y-4 rounded-xl border border-ink-200 bg-ink-100 p-5"
      >
        <p className="text-sm font-semibold text-ink-900">Add a Source</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600">
              Title *
            </label>
            <input
              {...register("title")}
              className={cn(inputCls, "px-3 py-2 text-sm")}
              placeholder="Source title"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">
                {errors.title.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600">
              URL *
            </label>
            <input
              {...register("url")}
              className={cn(inputCls, "px-3 py-2 text-sm")}
              placeholder="https://…"
            />
            {errors.url && (
              <p className="mt-1 text-xs text-red-500">
                {errors.url.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600">
              Year
            </label>
            <input
              {...register("year")}
              className={cn(inputCls, "px-3 py-2 text-sm")}
              placeholder="e.g. 1947"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600">
              Type
            </label>
            <select
              {...register("type")}
              className={cn(inputCls, "px-3 py-2 text-sm")}
            >
              <option value="">Select…</option>
              <option value="book">Book</option>
              <option value="article">Article</option>
              <option value="archive">Archive</option>
              <option value="oral">Oral Testimony</option>
              <option value="website">Website</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-saffron-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-saffron-700"
        >
          <Plus className="h-4 w-4" /> Add Source
        </button>
      </form>

      {state.sources.length > 0 && (
        <div className="space-y-2">
          {state.sources.map((src, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-lg border border-ink-200 bg-card px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-ink-900">{src.title}</p>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-saffron-500 hover:underline"
                >
                  {src.url}
                </a>
                {(src.year || src.type) && (
                  <p className="mt-0.5 text-xs text-ink-400">
                    {[src.year, src.type].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dispatch({ type: "REMOVE_SOURCE", index: i })}
                className="ml-4 text-ink-400 transition hover:text-red-500"
                aria-label="Remove source"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-ink-300 px-6 py-2.5 font-medium text-ink-600 transition hover:bg-ink-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-lg bg-saffron-500 px-8 py-2.5 font-semibold text-white transition hover:bg-saffron-700"
        >
          Continue <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ---- Step 5 (Review) ----
function Step5({
  state,
  towns,
  onBack,
  onSubmit,
  submitting,
}: {
  state: FormState;
  towns: Town[];
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
}) {
  const townName = towns.find((t) => t.id === state.town_id)?.name;
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-1 text-2xl font-bold text-ink-900">
          This is exactly how your story will appear.
        </h2>
        <p className="text-ink-500">Looks right? Add it to the map.</p>
      </div>

      <StoryPreview
        title={state.title}
        summary={state.summary}
        content={state.content}
        storyType={state.story_type}
        category={state.category as Category}
        era={state.era as Era}
        townName={townName}
      />

      {state.sources.length > 0 && (
        <div className="rounded-xl border border-ink-200 bg-card p-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-400">
            Sources ({state.sources.length})
          </p>
          <ul className="space-y-1">
            {state.sources.map((s, i) => (
              <li key={i} className="text-sm text-ink-600">
                {s.title} {s.year && `(${s.year})`}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-ink-300 px-6 py-2.5 font-medium text-ink-600 transition hover:bg-ink-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="rounded-lg bg-saffron-500 px-10 py-2.5 font-semibold text-white transition hover:bg-saffron-700 disabled:opacity-60"
        >
          {submitting ? "Publishing…" : "Publish story →"}
        </button>
      </div>
    </div>
  );
}

// ---- Main Component ----
export default function ContributePage() {
  const router = useRouter();
  const [state, dispatch] = useReducer(reducer, initialState);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [towns, setTowns] = useState<Town[]>([]);

  // Load towns so contributors can pin a story to a real place.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await (supabase as any)
          .from("towns")
          .select("id, name")
          .order("name", { ascending: true })
          .limit(1000);
        if (active && data) setTowns(data as Town[]);
      } catch {
        /* leave dropdown empty on failure */
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => Math.max(0, s - 1));

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await createStory({
        title: state.title,
        summary: state.summary,
        content: state.content,
        category: state.category as Category,
        era: state.era as Era,
        town_id: state.town_id || undefined,
        story_type: state.story_type as "documented" | "legend",
        sources: state.sources,
        lat: state.lat ? parseFloat(state.lat) : undefined,
        lng: state.lng ? parseFloat(state.lng) : undefined,
      });
      if (result?.slug) {
        toast.success(
          "Your story is on the map. Thank you for keeping it alive. 🪔"
        );
        router.push(`/stories/${result.slug}`);
      }
    } catch (e: any) {
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const nextStepForStory = () => {
    if (state.story_type === "legend" && step === 2) {
      setStep(4); // skip sources
    } else {
      next();
    }
  };

  const backStepForStory = () => {
    if (state.story_type === "legend" && step === 4) {
      setStep(2); // skip sources backwards
    } else {
      back();
    }
  };

  return (
    <div className="min-h-screen bg-ink-100">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink-900">
            Contribute a story
          </h1>
          <p className="mt-1 text-ink-500">
            Help preserve history by sharing what you know.
          </p>
        </div>

        <StepIndicator current={step} storyType={state.story_type} />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="card-engraved rounded-xl border border-ink-200 bg-card p-6 shadow-sm sm:p-8">
          {step === 0 && (
            <Step1 state={state} dispatch={dispatch} onNext={next} />
          )}
          {step === 1 && (
            <Step2
              state={state}
              dispatch={dispatch}
              onNext={next}
              onBack={back}
              towns={towns}
            />
          )}
          {step === 2 && (
            <Step3
              state={state}
              dispatch={dispatch}
              onNext={nextStepForStory}
              onBack={back}
              towns={towns}
            />
          )}
          {step === 3 && state.story_type === "documented" && (
            <Step4
              state={state}
              dispatch={dispatch}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 4 && (
            <Step5
              state={state}
              towns={towns}
              onBack={backStepForStory}
              onSubmit={handleSubmit}
              submitting={submitting}
            />
          )}
        </div>
      </div>
    </div>
  );
}
