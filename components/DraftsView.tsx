"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  RefreshCw,
  FileText,
  AlertCircle,
  Clock,
  Trash2,
  Edit3,
  Users,
  CheckSquare,
  Square
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DraftItem {
  _id: string;
  subject: string;
  text: string;
  recipients: string[];
  updatedAt: string;
}

interface DraftsViewProps {
  onEditDraft: (draft: any) => void;
}

export function DraftsView({ onEditDraft }: DraftsViewProps) {
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDrafts = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/drafts");
      if (!res.ok) throw new Error("Failed to load drafts");
      const data = await res.json();
      setDrafts(data.drafts ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDrafts();
  }, [fetchDrafts]);

  const toggleSelectAll = () => {
    if (selectedIds.size === drafts.length && drafts.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(drafts.map((d) => d._id)));
    }
  };

  const toggleSelect = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0 || !confirm(`Delete ${selectedIds.size} draft(s) permanently?`)) return;

    setIsDeleting(true);
    try {
      const res = await fetch("/api/drafts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });

      if (!res.ok) throw new Error("Failed to delete drafts");

      setSelectedIds(new Set());
      fetchDrafts();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setIsDeleting(false);
    }
  };

  function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-zinc-800">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSelectAll}
            className="text-gray-400 hover:text-blue-500 transition-colors"
            title="Select all"
          >
            {selectedIds.size > 0 && selectedIds.size === drafts.length ? (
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
              onClick={handleBulkDelete}
              disabled={isDeleting}
              className="flex items-center gap-2 px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-full text-xs font-bold transition-all animate-in fade-in slide-in-from-left-2"
            >
              <Trash2 size={14} />
              <span>Delete ({selectedIds.size})</span>
            </button>
          ) : (
            <span className="text-xs text-gray-400 dark:text-zinc-500 font-medium uppercase tracking-wider">
              {drafts.length} drafts
            </span>
          )}
        </div>

        <button
          onClick={() => fetchDrafts(true)}
          className={cn(
            "p-2 text-gray-400 hover:text-blue-500 rounded-full transition-all",
            isRefreshing && "animate-spin text-blue-500"
          )}
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="p-4 space-y-4">
             {[1, 2, 3].map(i => (
               <div key={i} className="h-12 bg-gray-50 dark:bg-zinc-800 animate-pulse rounded-xl" />
             ))}
          </div>
        ) : error ? (
           <div className="p-8 text-center text-red-500 text-sm">{error}</div>
        ) : drafts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 p-8">
            <FileText size={48} className="text-gray-200 dark:text-zinc-800" />
            <p className="text-gray-400 text-sm italic">Your drafts folder is empty</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-zinc-800/40">
            {drafts.map((draft) => (
              <div
                key={draft._id}
                className="group flex items-center hover:bg-gray-50 dark:hover:bg-zinc-800/40 transition-colors"
              >
                {/* Checkbox */}
                <div 
                  className="pl-4 pr-1 py-3 cursor-pointer"
                  onClick={(e) => toggleSelect(draft._id, e)}
                >
                  <button className="text-gray-300 dark:text-zinc-600 hover:text-blue-500 transition-colors">
                    {selectedIds.has(draft._id) ? (
                      <CheckSquare size={18} className="text-blue-500" />
                    ) : (
                      <Square size={18} />
                    )}
                  </button>
                </div>

                {/* Content */}
                <div 
                  onClick={() => onEditDraft(draft)}
                  className="flex-1 min-w-0 pr-4 py-3 cursor-pointer flex items-center gap-4"
                >
                  <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center flex-shrink-0">
                    <FileText size={14} className="text-amber-500" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-800 dark:text-zinc-200 truncate">
                        {draft.subject || "(No subject)"}
                      </span>
                      <span className="text-[10px] text-gray-400 flex-shrink-0">
                        {formatDate(draft.updatedAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-red-500 font-bold uppercase tracking-tight">Draft</span>
                      <span className="text-xs text-gray-400 truncate tracking-tight">
                        {draft.text ? `— ${draft.text.substring(0, 100)}` : "— Empty draft"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pr-4 py-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg">
                    <Edit3 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
