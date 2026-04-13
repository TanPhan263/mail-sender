"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  RefreshCw,
  Paperclip,
  ExternalLink,
  Send,
  AlertCircle,
  Users,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SentEmailItem {
  _id: string;
  subject: string;
  recipients: string[];
  sentAt: string;
  previewUrl: string;
  messageId: string;
  attachments: { filename: string; size: number }[];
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
    return date.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function SentView() {
  const [emails, setEmails] = useState<SentEmailItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchSent = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/sent");
      if (!res.ok) throw new Error("Failed to load sent emails");
      const data = await res.json();
      setEmails(data.emails ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSent();
  }, [fetchSent]);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-zinc-800">
        <span className="text-xs text-gray-400 dark:text-zinc-500 font-medium uppercase tracking-wider">
          {emails.length} sent
        </span>
        <button
          onClick={() => fetchSent(true)}
          title="Refresh"
          className={cn(
            "p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-all",
            isRefreshing && "animate-spin text-blue-500"
          )}
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="divide-y divide-gray-50 dark:divide-zinc-800/50">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="px-4 py-4 space-y-2">
                <div className="flex justify-between">
                  <div className="h-3 w-48 bg-gray-100 dark:bg-zinc-800 rounded animate-pulse" />
                  <div className="h-3 w-16 bg-gray-100 dark:bg-zinc-800 rounded animate-pulse" />
                </div>
                <div className="h-2.5 w-32 bg-gray-50 dark:bg-zinc-800/50 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center p-8">
            <AlertCircle size={40} className="text-red-400" />
            <p className="text-sm text-gray-500 dark:text-zinc-400">{error}</p>
            <button
              onClick={() => fetchSent()}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-full hover:bg-blue-700 transition-colors"
            >
              Try again
            </button>
          </div>
        ) : emails.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 p-8">
            <Send size={48} className="text-gray-300 dark:text-zinc-600" />
            <p className="text-gray-400 dark:text-zinc-500 text-sm">No sent emails yet</p>
            <p className="text-xs text-gray-400 dark:text-zinc-600">
              Compose an email and hit Send to see it here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-zinc-800/40">
            {emails.map((email) => {
              const isExpanded = expandedId === email._id;
              return (
                <div
                  key={email._id}
                  className="transition-colors hover:bg-gray-50/70 dark:hover:bg-zinc-800/40"
                >
                  {/* Row — click to expand */}
                  <button
                    className="w-full flex items-center gap-3 px-4 py-3 text-left"
                    onClick={() => setExpandedId(isExpanded ? null : email._id)}
                  >
                    {/* Icon */}
                    <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                      <Send size={16} className="text-blue-500" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-gray-800 dark:text-zinc-200 truncate">
                          {email.subject}
                        </span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {email.attachments?.length > 0 && (
                            <Paperclip size={13} className="text-gray-400" />
                          )}
                          <span className="text-[11px] text-gray-400 dark:text-zinc-500">
                            {formatDate(email.sentAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Users size={12} className="text-gray-400 flex-shrink-0" />
                        <span className="text-xs text-gray-500 dark:text-zinc-400 truncate">
                          {email.recipients.join(", ")}
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Expanded detail panel */}
                  {isExpanded && (
                    <div className="px-3 sm:px-4 pb-4 ml-4 sm:ml-12 animate-in slide-in-from-top-1 duration-150">
                      <div className="rounded-xl border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/30 divide-y divide-gray-100 dark:divide-zinc-800 text-[11px] sm:text-xs overflow-hidden">
                        {/* Meta */}
                        <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 p-3">
                          <span className="text-gray-400 font-medium pt-px">To</span>
                          <span className="text-gray-700 dark:text-zinc-200 break-all">
                            {email.recipients.join(", ")}
                          </span>

                          <span className="text-gray-400 font-medium pt-px">
                            <Clock size={11} className="inline mr-0.5 -mt-0.5" />
                            Sent
                          </span>
                          <span className="text-gray-700 dark:text-zinc-200">
                            {new Date(email.sentAt).toLocaleString()}
                          </span>

                          {email.attachments?.length > 0 && (
                            <>
                              <span className="text-gray-400 font-medium pt-px">Files</span>
                              <div className="flex flex-wrap gap-1">
                                {email.attachments.map((a, i) => (
                                  <span
                                    key={i}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-white dark:bg-zinc-700 border border-gray-200 dark:border-zinc-600 rounded-md"
                                  >
                                    <Paperclip size={10} className="text-gray-400" />
                                    {a.filename}
                                    <span className="text-gray-400">({formatSize(a.size)})</span>
                                  </span>
                                ))}
                              </div>
                            </>
                          )}
                        </div>

                        {/* Preview link */}
                        {email.previewUrl ? (
                          <div className="p-3 flex items-center justify-between">
                            <span className="text-gray-500 dark:text-zinc-400">
                              View email in Ethereal test inbox
                            </span>
                            <a
                              href={email.previewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                            >
                              <ExternalLink size={13} />
                              Open Preview
                            </a>
                          </div>
                        ) : (
                          <div className="p-3 text-gray-400 italic">
                            No preview URL available
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
