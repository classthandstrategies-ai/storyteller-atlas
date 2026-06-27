// @ts-nocheck
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import {
  Bell,
  ScrollText,
  PartyPopper,
  Trophy,
  PenLine,
  MessageCircle,
  Flame,
  type LucideIcon,
} from "lucide-react";

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

const typeIcons: Record<string, LucideIcon> = {
  story_approved: ScrollText,
  role_upgrade: PartyPopper,
  badge_earned: Trophy,
  correction_accepted: PenLine,
  mention: MessageCircle,
};

function timeAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function dayGroup(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return "Older";
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const supabase = createClient();

  async function fetchNotifications() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setNotifications((data as Notification[]) ?? []);
    setLoading(false);
  }

  async function markAllRead() {
    setMarkingAll(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setMarkingAll(false);
      return;
    }

    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);

    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setMarkingAll(false);
  }

  async function markOneRead(id: string) {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
  }

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Group notifications
  const groups: Record<string, Notification[]> = {};
  for (const n of notifications) {
    const g = dayGroup(n.created_at);
    if (!groups[g]) groups[g] = [];
    groups[g].push(n);
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-50">
        <div className="animate-pulse text-lg text-teal-600">
          Loading notifications…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-ink-900 to-maroon-500 px-6 py-10">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div>
            <h1
              className="text-3xl font-bold text-white"
              style={{ fontFamily: "Georgia, serif" }}
            >
              <span className="flex items-center gap-2.5">
                <Bell
                  className="h-7 w-7 shrink-0 text-gold-300"
                  strokeWidth={1.5}
                />{" "}
                Notifications
              </span>
            </h1>
            {unreadCount > 0 && (
              <p className="mt-1 text-sm text-saffron-200">
                {unreadCount} unread
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              disabled={markingAll}
              className="rounded-lg bg-saffron-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-saffron-600 disabled:opacity-50"
            >
              {markingAll ? "Marking…" : "Mark all read"}
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4 py-8">
        {notifications.length === 0 ? (
          <div className="py-24 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-teal-600">
              <Flame className="h-8 w-8" strokeWidth={1.5} />
            </div>
            <h2
              className="text-2xl font-semibold text-ink-900"
              style={{ fontFamily: "Georgia, serif" }}
            >
              All caught up!
            </h2>
            <p className="mt-2 text-teal-600">
              No notifications yet. Start contributing to receive updates.
            </p>
            <Link
              href="/explore"
              className="mt-6 inline-block rounded-lg bg-saffron-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-saffron-600"
            >
              Explore Stories
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {(["Today", "Yesterday", "Older"] as const).map((group) => {
              const items = groups[group];
              if (!items?.length) return null;
              return (
                <div key={group}>
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal-500">
                    {group}
                  </h2>
                  <div className="space-y-2">
                    {items.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => !notif.is_read && markOneRead(notif.id)}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                          notif.is_read
                            ? "border-teal-100 bg-white"
                            : "border-saffron-200 bg-saffron-50"
                        }`}
                      >
                        {/* Icon */}
                        {(() => {
                          const NotifIcon = typeIcons[notif.type] ?? Bell;
                          return (
                            <span
                              className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${
                                notif.is_read
                                  ? "bg-teal-50 text-teal-600"
                                  : "bg-saffron-100 text-saffron-600"
                              }`}
                            >
                              <NotifIcon
                                className="h-4 w-4"
                                strokeWidth={1.75}
                              />
                            </span>
                          );
                        })()}

                        {/* Content */}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink-900">
                            {notif.title}
                          </p>
                          {notif.body && (
                            <p className="mt-0.5 line-clamp-2 text-sm text-teal-700">
                              {notif.body}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-gray-400">
                            {timeAgo(notif.created_at)}
                          </p>
                        </div>

                        {/* Unread dot */}
                        {!notif.is_read && (
                          <div className="mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-saffron-500" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
