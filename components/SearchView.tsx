'use client';

import { cn } from '@/lib/utils';
import { ArrowRight, Clock, FileText, Search, Send, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SearchResult {
  _id: string;
  type: 'sent' | 'draft';
  subject: string;
  text: string;
  recipients: string[];
  sentAt?: string;
  updatedAt?: string;
  previewUrl?: string;
}

interface SearchViewProps {
  query: string;
  onEditDraft: (draft: any) => void;
  onResend: (email: any) => void;
}

export function SearchView({ query, onEditDraft, onResend }: SearchViewProps) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
      } catch (err) {
        console.error('Search fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 dark:border-zinc-800 flex items-center gap-2">
        <Search size={16} className="text-gray-400" />
        <span className="text-sm font-medium">
          Showing results for <span className="text-blue-500">"{query}"</span>
        </span>
        <span className="ml-auto text-[10px] text-gray-400 font-medium uppercase tracking-wider">
          {results.length} found
        </span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 bg-gray-50 dark:bg-zinc-800 animate-pulse rounded-xl"
              />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="w-16 h-16 bg-gray-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
              <Search size={32} className="text-gray-200 dark:text-zinc-700" />
            </div>
            <p className="text-gray-500 dark:text-zinc-400 font-medium">
              No results found
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Try different keywords or check spelling
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-zinc-800/40">
            {results.map((item) => (
              <div
                key={item._id}
                onClick={() =>
                  item.type === 'draft' ? onEditDraft(item) : null
                }
                className={cn(
                  'p-4 hover:bg-gray-50 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer group',
                  item.type === 'sent' && 'cursor-default'
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
                      item.type === 'sent'
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-500'
                        : 'bg-amber-50 dark:bg-amber-900/20 text-amber-500'
                    )}
                  >
                    {item.type === 'sent' ? (
                      <Send size={16} />
                    ) : (
                      <FileText size={16} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-tight',
                            item.type === 'sent'
                              ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                              : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                          )}
                        >
                          {item.type}
                        </span>
                        <h4 className="text-sm font-semibold text-gray-800 dark:text-zinc-200 truncate">
                          {item.subject || '(No subject)'}
                        </h4>
                      </div>
                      <span className="text-[10px] text-gray-400 whitespace-nowrap">
                        <Clock size={10} className="inline mr-1 -mt-0.5" />
                        {new Date(
                          item.sentAt || item.updatedAt!
                        ).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {item.text || 'No content summary available...'}
                    </p>

                    <div className="flex items-center mt-2">
                      <div className="flex -space-x-1.5 overflow-hidden">
                        {item.recipients.slice(0, 3).map((r, i) => (
                           <div key={i} title={r} className="inline-block h-5 w-5 rounded-full ring-2 ring-white dark:ring-zinc-900 bg-gray-200 dark:bg-zinc-700 flex items-center justify-center text-[8px] font-bold">
                             {r[0].toUpperCase()}
                           </div>
                        ))}
                        {item.recipients.length > 3 && (
                          <div className="inline-block h-5 w-5 rounded-full ring-2 ring-white dark:ring-zinc-900 bg-gray-100 dark:bg-zinc-800 flex items-center justify-center text-[8px] font-medium">
                            +{item.recipients.length - 3}
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium ml-3">
                        To: {item.recipients.slice(0, 2).join(', ')}
                        {item.recipients.length > 2 ? '...' : ''}
                      </span>
                    </div>
                  </div>

                  {item.type === 'draft' ? (
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="p-2 bg-blue-600 text-white rounded-lg">
                        <ArrowRight size={14} />
                      </div>
                    </div>
                  ) : (
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => { e.stopPropagation(); onResend(item); }}
                        className="p-2 bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        title="Resend this"
                      >
                        <RotateCcw size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
