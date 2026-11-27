import React, { useState, useRef, useEffect } from 'react';
import { User } from 'firebase/auth';
import { LogIn, LogOut, ChevronDown } from 'lucide-react';

export type AppTab = 'survey' | 'history' | 'guide';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  savedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  savedCount,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('survey')}
          className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-indigo-700 transition-colors"
        >
          Бодит Мэргэжил
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={() => onSelectTab('survey')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'survey'
                ? 'border-indigo-700 text-indigo-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Судалгаа
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('history')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'history'
                ? 'border-indigo-700 text-indigo-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Хадгалсан түүх{user && savedCount > 0 ? ` (${savedCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('guide')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'guide'
                ? 'border-indigo-700 text-indigo-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            ЭШ & Сургууль
          </button>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center shrink-0" ref={menuRef}>
          {authLoading ? (
            <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              Шалгаж байна...
            </span>
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="max-w-[140px] truncate">
                  {user.displayName || user.email || 'Хэрэглэгч'}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-40">
                  <div className="pb-2.5 mb-2.5 border-b border-slate-100">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {user.displayName || 'Сурагч'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectTab('history');
                    }}
                    className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                  >
                    Миний хадгалсан түүх ({savedCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 mt-1 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Системээс гарах</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Google-ээр нэвтрэх</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile secondary nav row */}
      <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around text-xs font-semibold">
        <button
          type="button"
          onClick={() => onSelectTab('survey')}
          className={`px-3 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'survey' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
          }`}
        >
          Судалгаа
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('history')}
          className={`px-3 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'history' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
          }`}
        >
          Хадгалсан түүх{user && savedCount > 0 ? ` (${savedCount})` : ''}
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('guide')}
          className={`px-3 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'guide' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
          }`}
        >
          ЭШ & Сургууль
        </button>
      </div>
    </header>
  );
};
