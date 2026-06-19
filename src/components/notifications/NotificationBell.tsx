// @ts-nocheck
"use client";

import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import {
  Bell, ScrollText, PartyPopper, Trophy, Pencil, MessageCircle,
  ArrowRight, type LucideIcon,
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
  correction_accepted: Pencil,
  mention: MessageCircle,
};

function timeAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [recent, setRecent] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  async function loadNotifications(uid: string) {
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(5);

    const notifs = (data as Notification[]) ?? [];
    setRecent(notifs);
    setUnreadCount(notifs.filter((n) => !n.is_read).length);
  }

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);
      await loadNotifications(user.id);

      // Subscribe to realtime inserts
      channel = supabase
        .channel(`notifications:${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          async () => {
            await loadNotifications(user.id);
          }
        )
        .subscribe();
    })();

    return () => {
      channel?.unsubscribe();
    };
  }, []);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function handleOpen() {
    setOpen((v) => !v);
    // Mark visible ones as read when opening
    if (!open && userId && unreadCount > 0) {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false)
        .in("id", recent.map((n) => n.id));
      setRecent((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell button */}
      <button
        onClick={handleOpen}
        aria-label="Notifications"
        className="relative p-2 rounded-full hover:bg-teal-100 transition-colors text-ink-900"
      >
        {/* Bell icon */}
        <Bell className="h-5 w-5" strokeWidth={1.75} />

        {/* Unread badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-saffron-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-teal-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-teal-100 flex items-center justify-between">
            <span
              className="font-semibold text-ink-900 text-sm"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Notifications
            </span>
            {recent.length > 0 && (
              <span className="text-xs text-teal-500">{recent.length} recent</span>
            )}
          </div>

          {/* Notification list */}
          {recent.length === 0 ? (
            <div className="px-4 py-8 text-center text-teal-600">
              <Bell className="mx-auto h-7 w-7 mb-2 text-teal-400" strokeWidth={1.5} />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-teal-50">
              {recent.map((notif) => (
                <div
                  key={notif.id}
                  className={`flex items-start gap-2.5 px-4 py-3 ${
                    !notif.is_read ? "bg-saffron-50" : ""
                  }`}
                >
                  {(() => {
                    const Icon = typeIcons[notif.type] ?? Bell;
                    return (
                      <Icon
                        className="h-4 w-4 flex-shrink-0 mt-0.5 text-teal-600"
                        strokeWidth={1.75}
                      />
                    );
                  })()}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink-900 line-clamp-1">
                      {notif.title}
                    </p>
                    {notif.body && (
                      <p className="text-xs text-teal-700 mt-0.5 line-clamp-1">{notif.body}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">{timeAgo(notif.created_at)}</p>
                  </div>
                  {!notif.is_read && (
                    <div className="w-2 h-2 rounded-full bg-saffron-500 flex-shrink-0 mt-1.5" />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="px-4 py-3 border-t border-teal-100 bg-teal-50">
            <Link
              href="/profile/notifications"
              onClick={() => setOpen(false)}
              className="text-sm text-saffron-500 font-medium hover:underline flex items-center justify-center gap-1"
            >
              View all notifications
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
