"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Feather, ArrowRight } from "lucide-react";

const loginSchema = z.object({
  email:    z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error,   setError]   = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: data.email, password: data.password,
      });
      if (authError) { setError(authError.message); return; }
      router.push("/");
      router.refresh();
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (err?: boolean) =>
    `w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all bg-white focus:ring-2 focus:ring-teal-500 ${
      err ? "border-red-300" : "border-ink-200"
    }`;

  return (
    <div className="min-h-screen atlas-hero flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="bg-card rounded-3xl shadow-2xl p-8 border border-white/10">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-saffron-500/10 text-saffron-600">
              <Feather className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-2xl text-ink-900">Welcome back</h1>
            <p className="text-sm text-ink-500 mt-1.5">Continue your heritage journey</p>
          </div>

          {error && (
            <div className="rounded-xl px-4 py-3 mb-5 text-sm bg-red-50 border border-red-200 text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-ink-800 mb-1.5">
                Email address
              </label>
              <input
                id="email" type="email" autoComplete="email"
                {...register("email")}
                className={inputCls(!!errors.email)}
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-ink-800">
                  Password
                </label>
                <Link href="/auth/forgot-password" className="text-xs text-teal-700 hover:text-teal-800 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password" type="password" autoComplete="current-password"
                {...register("password")}
                className={inputCls(!!errors.password)}
                placeholder="••••••••"
              />
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-bold bg-teal-700 text-white hover:bg-teal-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? "Signing in…" : <>Sign In <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>

          <p className="text-center text-sm mt-6 text-ink-500">
            New here?{" "}
            <Link href="/auth/signup" className="font-semibold text-teal-700 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
