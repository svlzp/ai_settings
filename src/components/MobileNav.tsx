'use client';

import { useState } from 'react';
import Link from 'next/link';
import LogoutButton from './LogoutButton';

interface NavLink {
  href: string;
  label: string;
}

export interface MobileNavProps {
  navLinks: NavLink[];
  profileLabel: string;
  isServer: boolean;
}

export default function MobileNav({ navLinks, profileLabel, isServer }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
        aria-expanded={open}
        className="text-gray-300 hover:text-cyan-400 transition-colors p-2 -mr-2 text-lg"
      >
        {open ? '✕' : '☰'}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-14 bg-[#0f1117] border-b border-gray-800 shadow-lg z-50">
          <nav className="flex flex-col px-4 py-2">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-gray-300 hover:text-cyan-400 transition-colors text-sm font-medium py-2.5 border-b border-gray-800/60 last:border-0"
              >
                {l.label}
              </Link>
            ))}
            <div className="flex items-center justify-between py-3">
              <Link
                href="/settings"
                onClick={() => setOpen(false)}
                className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  isServer ? 'border-orange-700 text-orange-400 bg-orange-950/20' : 'border-gray-700 text-gray-400 bg-gray-900'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isServer ? 'bg-orange-400' : 'bg-green-400'}`} />
                {isServer ? '🖥' : '💻'} {profileLabel}
              </Link>
              <LogoutButton />
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
