"use client";

import React, { useState } from "react";
import { EmailComposer } from "@/components/EmailComposer";
import { SentView } from "@/components/SentView";
import { DraftsView } from "@/components/DraftsView";
import { SearchView } from "@/components/SearchView";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Mail, Plus } from "lucide-react";

type Tab = "inbox" | "starred" | "snoozed" | "sent" | "drafts";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("sent");
  const [sentRefreshKey, setSentRefreshKey] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingDraft, setEditingDraft] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleEmailSent = () => {
    setActiveTab("sent");
    setSentRefreshKey((k) => k + 1);
  };

  const openComposer = (draft: any = null) => {
    setEditingDraft(draft);
    setIsComposerOpen(true);
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-[#0f0f0f] overflow-hidden">
      {/* ── Navbar ── */}
      <Header 
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
        onSearch={setSearchQuery}
      />

      <div className="flex flex-1 overflow-hidden relative">
        {/* ── Sidebar ── */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          activeTab={searchQuery ? "" : activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setSearchQuery(""); // Clear search when switching tabs
          }}
          onCompose={() => openComposer()}
        />

        {/* ── Content Area ── */}
        <main className="flex-1 overflow-hidden p-2 sm:p-4 bg-gray-50 dark:bg-[#0a0a0a]">
          <div className="bg-white dark:bg-zinc-900 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 h-full flex flex-col overflow-hidden">
            
            {/* Tab Content Area */}
            <div className="flex-1 overflow-hidden">
              {searchQuery ? (
                <SearchView 
                  query={searchQuery} 
                  onEditDraft={openComposer}
                  onResend={openComposer}
                />
              ) : (
                <div className="h-full flex flex-col">
                  <div className="p-3 sm:p-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between flex-shrink-0">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-zinc-200 capitalize">
                      {activeTab}
                    </h2>
                    <div className="px-2 sm:px-3 py-0.5 sm:py-1 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-[10px] sm:text-xs font-medium">
                      Real-time DB
                    </div>
                  </div>

                  <div className="flex-1 overflow-hidden">
                    {activeTab === "sent" ? (
                      <SentView key={sentRefreshKey} onResend={openComposer} />
                    ) : activeTab === "drafts" ? (
                      <DraftsView onEditDraft={openComposer} />
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center h-full text-center p-6 sm:p-8">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4 text-gray-300 dark:text-zinc-600">
                          <Mail size={28} />
                        </div>
                        <h3 className="text-sm sm:text-base font-medium text-gray-500 dark:text-zinc-400">
                          {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} is empty
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-400 dark:text-zinc-600 mt-1">
                          Nothing to show here yet.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* ── Composer Overlay ── */}
      <EmailComposer
        isOpen={isComposerOpen}
        onClose={() => {
          setIsComposerOpen(false);
          setEditingDraft(null);
        }}
        onSent={handleEmailSent}
        initialDraft={editingDraft}
      />

      {/* Mobile Floating Action Button (Compose) */}
      <button
        onClick={() => openComposer()}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-blue-700 active:scale-90 transition-all md:hidden z-20"
      >
        <Plus size={28} />
      </button>
    </div>
  );
}
