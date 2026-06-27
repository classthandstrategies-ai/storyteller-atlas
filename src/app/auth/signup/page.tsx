"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Feather, ArrowRight } from "lucide-react";

const signupSchema = z
  .object({
    display_name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(60, "Name must be 60 characters or fewer"),
    email: z.string().email("Please enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormData) => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: { data: { display_name: data.display_name } },
      });
      if (authError) {
        setError(authError.message);
        return;
      }
      if (authData.user) {
        await (supabase as any).from("profiles").insert({
          id: authData.user.id,
          display_name: data.display_name,
          email: data.email,
          notification_prefs: { onboarded: false },
        });
      }
      router.push("/guide?welcome=1");
      router.refresh();
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (err?: boolean) =>
    `w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all bg-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
      err ? "border-red-300" : "border-ink-200"
    }`;

  return (
    <div className="atlas-hero flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl border border-white/10 bg-card p-8 shadow-2xl">
          {/* Logo */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-saffron-500/10 text-saffron-600">
              <Feather className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-2xl text-ink-900">Join the Atlas</h1>
            <p className="mt-1.5 text-sm text-ink-500">
              Free, always. Start reading, reacting, and adding the heritage you
              know.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label
                htmlFor="display_name"
                className="mb-1.5 block text-sm font-medium text-ink-800"
              >
                Your name
              </label>
              <input
                id="display_name"
                type="text"
                autoComplete="name"
                {...register("display_name")}
                className={inputCls(!!errors.display_name)}
                placeholder="Priya Sharma"
              />
              {errors.display_name && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.display_name.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-ink-800"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                className={inputCls(!!errors.email)}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-ink-800"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register("password")}
                className={inputCls(!!errors.password)}
                placeholder="Min 8 chars, 1 uppercase, 1 number"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="confirm_password"
                className="mb-1.5 block text-sm font-medium text-ink-800"
              >
                Confirm password
              </label>
              <input
                id="confirm_password"
                type="password"
                autoComplete="new-password"
                {...register("confirm_password")}
                className={inputCls(!!errors.confirm_password)}
                placeholder="••••••••"
              />
              {errors.confirm_password && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.confirm_password.message}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-teal-700 py-3 text-sm font-bold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Creating your account…"
              ) : (
                <>
                  Create my account <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-xs leading-relaxed text-ink-400">
            By joining you agree to keep the Atlas honest — see our{" "}
            <Link href="/guidelines" className="text-teal-700 hover:underline">
              Community Guidelines
            </Link>
            .
          </p>

          <p className="mt-6 text-center text-sm text-ink-500">
            Already a member?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-teal-700 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
