// @ts-nocheck
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { cn } from "@/lib/utils";

interface NotificationPrefs {
  email_story_approved: boolean;
  email_role_upgrade: boolean;
  email_challenges: boolean;
}

export default function ProfileSettingsPage() {
  const { user, profile, isLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [notifs, setNotifs] = useState<NotificationPrefs>({
    email_story_approved: true,
    email_role_upgrade: true,
    email_challenges: false,
  });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name ?? "");
      setUsername(profile.username ?? "");
      setBio((profile as any).bio ?? "");
      setAvatarUrl(profile.avatar_url ?? "");
      const prefs = (profile as any).notification_prefs;
      if (prefs) setNotifs((prev) => ({ ...prev, ...prefs }));
    }
  }, [profile]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaveMessage(null);

    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: displayName.trim() || null,
        username: username.trim() || null,
        bio: bio.trim() || null,
        avatar_url: avatarUrl.trim() || null,
        notification_prefs: notifs,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    setSaving(false);
    setSaveMessage(error ? `Error: ${error.message}` : "Profile saved!");
  }

  function toggleNotif(key: keyof NotificationPrefs) {
    setNotifs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  if (isLoading) return null;

  return (
    <main className="mx-auto min-h-screen max-w-2xl bg-ink-50 px-4 py-10">
      <h1 className="mb-8 text-2xl font-bold text-ink-900">Profile Settings</h1>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-base font-semibold text-ink-900">
            Personal Info
          </h2>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Your public name"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) =>
                setUsername(
                  e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                )
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="lowercase_only"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="Tell the community about yourself..."
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Avatar URL
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
              placeholder="https://..."
            />
            <p className="mt-1 text-xs text-gray-400">
              Paste a public image URL. For best results use a square image (at
              least 200x200px).
            </p>
            {avatarUrl && (
              <img
                src={avatarUrl}
                alt="Avatar preview"
                className="mt-2 h-16 w-16 rounded-full border-2 border-saffron-500 object-cover"
                onError={(e) =>
                  ((e.currentTarget as HTMLImageElement).style.display = "none")
                }
              />
            )}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-base font-semibold text-ink-900">
            Notification Preferences
          </h2>
          {[
            {
              key: "email_story_approved" as const,
              label: "Story approved",
              desc: "When a moderator approves one of your stories",
            },
            {
              key: "email_role_upgrade" as const,
              label: "Role upgrade",
              desc: "When you advance to a new heritage role",
            },
            {
              key: "email_challenges" as const,
              label: "Challenges",
              desc: "New challenges and reminders before they end",
            },
          ].map(({ key, label, desc }) => (
            <label key={key} className="flex cursor-pointer items-start gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={notifs[key]}
                onClick={() => toggleNotif(key)}
                className={cn(
                  "relative mt-0.5 inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-saffron-500",
                  notifs[key] ? "bg-saffron-500" : "bg-gray-200"
                )}
              >
                <span
                  className={cn(
                    "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform",
                    notifs[key] ? "translate-x-4" : "translate-x-0"
                  )}
                />
              </button>
              <div>
                <p className="text-sm font-medium text-ink-900">{label}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            </label>
          ))}
        </section>

        {saveMessage && (
          <p
            className={cn(
              "rounded-lg px-4 py-2 text-sm",
              saveMessage.startsWith("Error")
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            )}
          >
            {saveMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-saffron-500 py-3 font-semibold text-white transition-colors hover:bg-saffron-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </main>
  );
}
