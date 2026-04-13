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
  Trash2,
  CheckSquare,
  Square,
  RotateCcw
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
  text?: string;
}

interface SentViewProps {
  onResend: (email: any) => void;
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

export function SentView({ onResend }: SentViewProps) {
  const [emails, setEmails] = useState<SentEmailItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);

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

  const toggleSelectAll = () => {
    if (selectedIds.size === emails.length && emails.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(emails.map((e) => e._id)));
    }
  };

  const toggleSelect = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleDelete = async () => {
    if (selectedIds.size === 0 || !confirm(`Delete ${selectedIds.size} email(s) permanently?`)) return;

    setIsDeleting(true);
    try {
      const res = await fetch("/api/sent", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });

      if (!res.ok) throw new Error("Failed to delete emails");

      setSelectedIds(new Set());
      fetchSent();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-zinc-800">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSelectAll}
            className="text-gray-400 hover:text-blue-500 transition-colors"
            title="Select all"
          >
            {selectedIds.size > 0 && selectedIds.size === emails.length ? (
              <CheckSquare size={18} className="text-blue-500" />
            ) : selectedIds.size > 0 ? (
              <div className="w-[18px] h-[18px] border-2 border-blue-500 rounded bg-blue-500 flex items-center justify-center">
                <div className="w-2 h-0.5 bg-white" />
              </div>
            ) : (
              <Square size={18} />
            )}
          </button>
          
          {selectedIds.size > 0 ? (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex items-center gap-2 px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-full text-xs font-bold transition-all animate-in fade-in slide-in-from-left-2"
            >
              <Trash2 size={14} />
              <span>Delete ({selectedIds.size})</span>
            </button>
          ) : (
            <span className="text-xs text-gray-400 dark:text-zinc-500 font-medium uppercase tracking-wider">
              {emails.length} sent
            </span>
          )}
        </div>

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
                  <div className="flex items-center group/row">
                    {/* Checkbox */}
                    <div 
                      className="pl-4 pr-1 py-3 cursor-pointer"
                      onClick={(e) => toggleSelect(email._id, e)}
                    >
                      <button className="text-gray-300 dark:text-zinc-600 hover:text-blue-500 transition-colors">
                        {selectedIds.has(email._id) ? (
                          <CheckSquare size={18} className="text-blue-500" />
                        ) : (
                          <Square size={18} />
                        )}
                      </button>
                    </div>

                    {/* Row — click to expand */}
                    <button
                      className="flex-1 flex items-center gap-3 pr-4 py-3 text-left min-w-0"
                      onClick={() => setExpandedId(isExpanded ? null : email._id)}
                    >
                      {/* Icon */}
                      <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                        <Send size={14} className="text-blue-500" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-medium text-gray-800 dark:text-zinc-200 truncate">
                            {email.subject || "(No Subject)"}
                          </span>
                          <span className="text-[11px] text-gray-400 whitespace-nowrap">
                            {formatDate(email.sentAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Users size={12} className="text-gray-400 flex-shrink-0" />
                          <span className="text-xs text-gray-400 dark:text-zinc-500 truncate">
                            To: {email.recipients.join(", ")}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Resend Action in Row (visible on hover) */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); onResend(email); }}
                        className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                        title="Resend this email"
                      >
                        <RotateCcw size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Expanded detail panel */}
                  {isExpanded && (
                    <div className="px-3 sm:px-4 pb-4 ml-4 sm:ml-12 animate-in slide-in-from-top-1 duration-150">
                      <div className="rounded-xl border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/30 text-[11px] sm:text-xs overflow-hidden flex flex-col">
                        <div className="p-3 flex items-start justify-between gap-4">
                          {/* Info Grid */}
                          <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 flex-1 min-w-0">
                            <span className="text-gray-400 font-medium">To</span>
                            <span className="text-gray-700 dark:text-zinc-200 break-all">{email.recipients.join(", ")}</span>
                            <span className="text-gray-400 font-medium">Sent</span>
                            <span className="text-gray-700 dark:text-zinc-200">{new Date(email.sentAt).toLocaleString()}</span>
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

                          {/* Quick Actions (Top Right) */}
                          <div className="flex items-center gap-2 flex-shrink-0">
                             {email.previewUrl && (
                               <a
                                 href={email.previewUrl}
                                 target="_blank"
                                 rel="noopener noreferrer"
                                 className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium shadow-sm"
                               >
                                 <ExternalLink size={13} />
                                 Preview
                               </a>
                             )}
                             <button
                               onClick={() => onResend(email)}
                               className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-200 rounded-lg transition-colors font-medium border border-gray-200 dark:border-zinc-700 shadow-sm"
                             >
                               <RotateCcw size={13} />
                               Resend
                             </button>
                          </div>
                        </div>

                        {/* Subject Snippet (Bottom) */}
                        <div className="p-3 border-t border-gray-100 dark:border-zinc-800 bg-white/30 dark:bg-black/10">
                           <span className="text-gray-400 font-medium mr-2">Subject:</span>
                           <span className="text-gray-700 dark:text-zinc-300 italic">
                             {email.subject || "(No Subject)"}
                           </span>
                        </div>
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
