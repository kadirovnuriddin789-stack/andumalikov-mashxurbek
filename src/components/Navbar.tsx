import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView, UserAccount } from '../types';

interface NavbarProps {
  activeView: AppView;
  user: UserAccount | null;
  onNavigate: (view: AppView) => void;
  onOpenAuth: (mode: 'register' | 'login') => void;
}

export function Navbar({ activeView, user, onNavigate, onOpenAuth }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Bosh sahifa' },
    { id: 'courses', label: 'Kurslar' },
    { id: 'ai', label: 'AI Ustoz' },
    { id: 'cabinet', label: 'Kabinet' },
  ];

  const handleNavClick = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B57D0]"
        >
          Bilim AI
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Asosiy menyu">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B57D0] ${
                  isActive ? 'text-[#0B57D0]' : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#0B57D0]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleNavClick('cabinet')}
              className="rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 max-w-[180px] truncate cursor-pointer transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B57D0]"
            >
              {user.fullName.split(' ')[0]} · Kabinet
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="rounded-lg bg-[#0B57D0] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#0842A0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B57D0]"
            >
              Roʻyxatdan oʻtish
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
          aria-expanded={mobileOpen}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium cursor-pointer ${
                    isActive
                      ? 'bg-[#0B57D0]/8 text-[#0B57D0]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            {user ? (
              <button
                type="button"
                onClick={() => handleNavClick('cabinet')}
                className="flex h-11 w-full items-center justify-center rounded-lg bg-[#0F172A] px-4 text-sm font-medium text-white cursor-pointer"
              >
                Shaxsiy kabinet ({user.fullName.split(' ')[0]})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('register');
                }}
                className="flex h-11 w-full items-center justify-center rounded-lg bg-[#0B57D0] px-4 text-sm font-medium text-white cursor-pointer"
              >
                Roʻyxatdan oʻtish / Kirish
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
