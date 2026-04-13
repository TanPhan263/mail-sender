"use client";

import React from "react";
import { Plus, Send, File, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: any) => void;
  onCompose: () => void;
}

export function Sidebar({
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  onCompose,
}: SidebarProps) {
  const { data: session } = useSession();

  return (
    <>
      {/* ── Sidebar Overlay (Mobile) ── */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden animate-in fade-in duration-200"
          onClick={onClose}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={cn(
          "absolute md:relative inset-y-0 left-0 w-64 bg-white dark:bg-[#0f0f0f] flex flex-col p-2 gap-1 border-r border-gray-100 dark:border-zinc-800 z-50 transition-transform duration-300 md:translate-x-0 shadow-xl md:shadow-none",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between mb-2 md:hidden">
          <span className="text-sm font-semibold text-gray-500 ml-4 italic">
            Menu
          </span>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full"
          >
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <button
          onClick={onCompose}
          className="flex items-center gap-4 px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition-all mb-4 group shadow-md"
        >
          <Plus
            size={24}
            className="group-hover:rotate-90 transition-transform duration-300"
          />
          <span className="font-medium text-sm">Compose</span>
        </button>

        <SidebarItem
          icon={<Send size={18} />}
          label="Sent"
          active={activeTab === "sent"}
          onClick={() => {
            onTabChange("sent");
            onClose();
          }}
        />
        <SidebarItem
          icon={<File size={18} />}
          label="Drafts"
          active={activeTab === "drafts"}
          onClick={() => {
            onTabChange("drafts");
            onClose();
          }}
        />

        <div className="mt-auto p-4 md:hidden">
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-zinc-800/50 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs">
              {session?.user?.name?.[0]}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold truncate">
                {session?.user?.name}
              </span>
              <span className="text-[10px] text-gray-500 truncate">
                {session?.user?.email}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function SidebarItem({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-full text-sm transition-all text-left mx-2 md:mx-0",
        active
          ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-semibold shadow-sm"
          : "text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 font-medium"
      )}
    >
      {icon}
      <span>{label}</span>
      {active && (
        <div className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full" />
      )}
    </button>
  );
}
