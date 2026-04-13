'use client';

import { EmailComposer } from '@/components/EmailComposer';
import { SentView } from '@/components/SentView';
import { cn } from '@/lib/utils';
import {
  File,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  Plus,
  Search,
  Send,
  Settings,
  X
} from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import Image from 'next/image';
import React, { useState } from 'react';

type Tab = 'inbox' | 'starred' | 'snoozed' | 'sent' | 'drafts';

export default function Home() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<Tab>('sent');
  const [sentRefreshKey, setSentRefreshKey] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const handleEmailSent = () => {
    setActiveTab('sent');
    setSentRefreshKey((k) => k + 1);
  };

  const closeSidebar = () => setIsSidebarOpen(false);
  const openComposer = () => {
    setIsComposerOpen(true);
    closeSidebar();
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-[#0f0f0f] overflow-hidden">
      {/* ── Top Navbar ── */}
      <header className="flex items-center justify-between px-2 sm:px-4 py-2 border-b border-gray-100 dark:border-zinc-800 bg-white dark:bg-[#0f0f0f] z-30">
        <div className="flex items-center gap-1 sm:gap-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors md:hidden"
          >
            <Menu size={20} className="text-gray-600 dark:text-zinc-400" />
          </button>

          <button className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors hidden md:block">
            <LayoutGrid
              size={20}
              className="text-gray-600 dark:text-zinc-400"
            />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xs sm:text-sm">
              M
            </div>
            <span className="text-base sm:text-xl font-medium text-gray-700 dark:text-zinc-200 hidden xs:inline">
              MailSender
            </span>
          </div>
        </div>

        <div className="flex-1 max-w-2xl px-2 sm:px-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search
                size={16}
                className="text-gray-400 group-focus-within:text-blue-500 transition-colors"
              />
            </div>
            <input
              type="text"
              placeholder="Search mail"
              className="w-full pl-9 pr-3 py-1.5 sm:py-2.5 bg-gray-100 dark:bg-zinc-800/50 border-transparent focus:bg-white dark:focus:bg-zinc-900 border focus:border-blue-500 rounded-lg sm:rounded-xl outline-none text-xs sm:text-sm transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors hidden lg:block">
            <Settings size={20} className="text-gray-600 dark:text-zinc-400" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-3 border-l border-gray-100 dark:border-zinc-800 pl-1.5 sm:pl-3">
            <div className="flex flex-col items-end hidden lg:flex">
              <span className="text-xs font-semibold text-gray-700 dark:text-zinc-200">
                {session?.user?.name}
              </span>
              <span className="text-[10px] text-gray-400">
                {session?.user?.email}
              </span>
            </div>

            {session?.user?.image ? (
              <Image
                src={session.user.image}
                alt="Profile"
                width={28}
                height={28}
                className="rounded-full ring-1 sm:ring-2 ring-gray-100 dark:ring-zinc-800 sm:w-8 sm:h-8"
              />
            ) : (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-orange-400 to-rose-400" />
            )}

            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              title="Sign out"
              className="p-1.5 sm:p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-full transition-all"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* ── Sidebar Overlay (Mobile) ── */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden animate-in fade-in duration-200"
            onClick={closeSidebar}
          />
        )}

        {/* ── Sidebar ── */}
        <aside
          className={cn(
            'absolute md:relative inset-y-0 left-0 w-64 bg-white dark:bg-[#0f0f0f] flex flex-col p-2 gap-1 border-r border-gray-100 dark:border-zinc-800 z-50 transition-transform duration-300 md:translate-x-0 shadow-xl md:shadow-none',
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="flex items-center justify-between mb-2 md:hidden">
            <span className="text-sm font-semibold text-gray-500 ml-4 italic">
              Menu
            </span>
            <button
              onClick={closeSidebar}
              className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full"
            >
              <X size={20} className="text-gray-400" />
            </button>
          </div>

          <button
            onClick={openComposer}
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
            active={activeTab === 'sent'}
            onClick={() => {
              setActiveTab('sent');
              closeSidebar();
            }}
          />
          <SidebarItem
            icon={<File size={18} />}
            label="Drafts"
            active={activeTab === 'drafts'}
            onClick={() => {
              setActiveTab('drafts');
              closeSidebar();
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

        {/* ── Content Area ── */}
        <main className="flex-1 overflow-hidden p-2 sm:p-4 bg-gray-50 dark:bg-[#0a0a0a]">
          <div className="bg-white dark:bg-zinc-900 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 h-full flex flex-col overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between flex-shrink-0">
              <h2 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-zinc-200 capitalize">
                {activeTab}
              </h2>
              {activeTab === 'sent' && (
                <div className="px-2 sm:px-3 py-0.5 sm:py-1 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-[10px] sm:text-xs font-medium">
                  Database History
                </div>
              )}
            </div>

            {/* Tab Content */}
            {activeTab === 'sent' ? (
              <SentView key={sentRefreshKey} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 sm:p-8">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                  <Mail
                    size={28}
                    className="text-gray-300 dark:text-zinc-600"
                  />
                </div>
                <h3 className="text-sm sm:text-base font-medium text-gray-500 dark:text-zinc-400">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} is
                  empty
                </h3>
                <p className="text-xs sm:text-sm text-gray-400 dark:text-zinc-600 mt-1">
                  Nothing to show here yet.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>

      <EmailComposer
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        onSent={handleEmailSent}
      />

      {/* Mobile Floating Action Button (Compose) */}
      <button
        onClick={openComposer}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-blue-700 active:scale-90 transition-all md:hidden z-20"
      >
        <Plus size={28} />
      </button>
    </div>
  );
}

function SidebarItem({
  icon,
  label,
  active = false,
  onClick
}: {
  icon: React.ReactNode;
  label: string;
  count?: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-full text-sm transition-all text-left mx-2 md:mx-0',
        active
          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-semibold shadow-sm'
          : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800'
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
