"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Search, Settings, LayoutGrid, LogOut, Menu, X } from "lucide-react";
import { signOut, useSession } from "next-auth/react";

interface HeaderProps {
  onToggleSidebar: () => void;
  onSearch: (query: string) => void;
}

export function Header({ onToggleSidebar, onSearch }: HeaderProps) {
  const { data: session } = useSession();
  const [query, setQuery] = useState("");

  // Debounce search 300ms
  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(query);
    }, 300);

    return () => clearTimeout(handler);
  }, [query, onSearch]);

  const clearSearch = () => {
    setQuery("");
  };

  return (
    <header className="flex items-center justify-between px-2 sm:px-4 py-2 border-b border-gray-100 dark:border-zinc-800 bg-white dark:bg-[#0f0f0f] z-30">
      <div className="flex items-center gap-1 sm:gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors md:hidden"
        >
          <Menu size={20} className="text-gray-600 dark:text-zinc-400" />
        </button>

        <button className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors hidden md:block">
          <LayoutGrid size={20} className="text-gray-600 dark:text-zinc-400" />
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
              className={cn(
                "transition-colors",
                query ? "text-blue-500" : "text-gray-400"
              )}
            />
          </div>
          <input
            type="text"
            placeholder="Search mail"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-10 py-1.5 sm:py-2.5 bg-gray-100 dark:bg-zinc-800/50 border-transparent focus:bg-white dark:focus:bg-zinc-900 border focus:border-blue-500 rounded-lg sm:rounded-xl outline-none text-xs sm:text-sm transition-all shadow-inner"
          />
          {query && (
            <button 
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-zinc-200"
            >
              <X size={16} />
            </button>
          )}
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
            onClick={() => signOut({ callbackUrl: "/login" })}
            title="Sign out"
            className="p-1.5 sm:p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-full transition-all"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}

const cn = (...classes: string[]) => classes.filter(Boolean).join(" ");
