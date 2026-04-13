"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  RefreshCw,
  Paperclip,
  Star,
  Search,
  ChevronLeft,
  ChevronRight,
  Inbox,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GmailMessage {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  fromEmail: string;
  date: string;
  snippet: string;
  isRead: boolean;
  hasAttachment: boolean;
  labelIds: string[];
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (isToday) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    const isThisYear = date.getFullYear() === now.getFullYear();
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      ...(isThisYear ? {} : { year: "numeric" }),
    });
  } catch {
    return dateStr;
  }
}

function AvatarInitial({ name }: { name: string }) {
  const colors = [
    "bg-blue-500", "bg-purple-500", "bg-green-500", "bg-rose-500",
    "bg-amber-500", "bg-teal-500", "bg-indigo-500", "bg-pink-500",
  ];
  const index = (name.charCodeAt(0) || 0) % colors.length;
  const initial = name.charAt(0).toUpperCase() || "?";
  return (
    <div
      className={cn(
        "w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0",
        colors[index]
      )}
    >
      {initial}
    </div>
  );
}

export function InboxView() {
  const [messages, setMessages] = useState<GmailMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [pageStack, setPageStack] = useState<string[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [starredIds, setStarredIds] = useState<Set<string>>(new Set());

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery), 500);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const fetchInbox = useCallback(
    async (pageToken?: string, isRefresh = false) => {
      if (isRefresh) setIsRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const q = debouncedQuery ? debouncedQuery : "in:inbox";
        const url = new URL("/api/inbox", window.location.origin);
        url.searchParams.set("q", q);
        url.searchParams.set("maxResults", "20");
        if (pageToken) url.searchParams.set("pageToken", pageToken);

        const res = await fetch(url.toString());
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error ?? "Failed to fetch inbox");
        }
        const data = await res.json();
        setMessages(data.messages ?? []);
        setNextPageToken(data.nextPageToken ?? null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [debouncedQuery]
  );

  useEffect(() => {
    setPageStack([]);
    fetchInbox();
  }, [debouncedQuery, fetchInbox]);

  const handleNextPage = () => {
    if (!nextPageToken) return;
    setPageStack((prev) => [...prev, nextPageToken]);
    fetchInbox(nextPageToken);
  };

  const handlePrevPage = () => {
    if (pageStack.length === 0) return;
    const prev = [...pageStack];
    prev.pop();
    const token = prev[prev.length - 1];
    setPageStack(prev);
    fetchInbox(token);
  };

  const toggleStar = (id: string) => {
    setStarredIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-zinc-800 gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in inbox…"
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-lg outline-none focus:border-blue-500 transition-colors"
          />
        </div>
        <button
          onClick={() => fetchInbox(undefined, true)}
          className={cn(
            "p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-all",
            isRefreshing && "animate-spin text-blue-500"
          )}
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevPage}
            disabled={pageStack.length === 0}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={18} className="text-gray-500" />
          </button>
          <button
            onClick={handleNextPage}
            disabled={!nextPageToken}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={18} className="text-gray-500" />
          </button>
        </div>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="divide-y divide-gray-50 dark:divide-zinc-800/50">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-zinc-800 animate-pulse flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between">
                    <div className="h-3 w-24 bg-gray-100 dark:bg-zinc-800 rounded animate-pulse" />
                    <div className="h-3 w-10 bg-gray-100 dark:bg-zinc-800 rounded animate-pulse" />
                  </div>
                  <div className="h-3 w-48 bg-gray-100 dark:bg-zinc-800 rounded animate-pulse" />
                  <div className="h-2.5 w-full bg-gray-50 dark:bg-zinc-800/50 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 gap-3">
            <AlertCircle size={40} className="text-red-400" />
            <p className="text-sm text-gray-500 dark:text-zinc-400">{error}</p>
            <button
              onClick={() => fetchInbox()}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-full hover:bg-blue-700 transition-colors"
            >
              Try again
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 gap-3">
            <Inbox size={48} className="text-gray-300 dark:text-zinc-600" />
            <p className="text-gray-400 dark:text-zinc-500 text-sm">No messages found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-zinc-800/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex items-start gap-3 px-4 py-3 hover:bg-blue-50/50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors group",
                  !msg.isRead && "bg-blue-50/30 dark:bg-blue-900/5"
                )}
              >
                <AvatarInitial name={msg.from || msg.fromEmail} />

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={cn(
                        "text-sm truncate",
                        !msg.isRead
                          ? "font-semibold text-gray-900 dark:text-white"
                          : "font-normal text-gray-700 dark:text-zinc-300"
                      )}
                    >
                      {msg.from || msg.fromEmail}
                    </span>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {msg.hasAttachment && (
                        <Paperclip size={13} className="text-gray-400" />
                      )}
                      <span className="text-[11px] text-gray-400 dark:text-zinc-500">
                        {formatDate(msg.date)}
                      </span>
                    </div>
                  </div>

                  <p
                    className={cn(
                      "text-sm truncate",
                      !msg.isRead
                        ? "text-gray-800 dark:text-zinc-200"
                        : "text-gray-600 dark:text-zinc-400"
                    )}
                  >
                    {msg.subject}
                  </p>

                  <p className="text-xs text-gray-400 dark:text-zinc-500 truncate mt-0.5">
                    {msg.snippet}
                  </p>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); toggleStar(msg.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded transition-all flex-shrink-0"
                >
                  <Star
                    size={16}
                    className={cn(
                      "transition-colors",
                      starredIds.has(msg.id)
                        ? "fill-amber-400 text-amber-400"
                        : "text-gray-300 dark:text-zinc-600 hover:text-amber-400"
                    )}
                  />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
