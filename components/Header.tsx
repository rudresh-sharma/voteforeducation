'use client';

import React from 'react';
import { ShieldAlert, Terminal, Users } from 'lucide-react';

interface HeaderProps {
  onAdminToggle: () => void;
  showAdmin: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onAdminToggle, showAdmin }) => {
  return (
    <header className="sticky top-0 z-50 bg-black/95 backdrop-blur-md border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        
        {/* Brand Logo / Typographic Header */}
        <div className="flex flex-col">
          <span className="text-[#FF5D22] font-display font-black tracking-tighter text-2xl leading-none">
            VOTE FOR EDUCATION
          </span>
          <span className="text-[10px] uppercase tracking-[0.25em] opacity-55 mt-1.5 font-mono">
            Scale: 1M+ Participation Enabled
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-6 md:gap-8">
          <nav className="hidden md:flex items-center gap-8 text-[11px] font-bold uppercase tracking-widest">
            <a href="#ballot-section" className="text-[#FF5D22] hover:text-white transition-colors">The Ballot</a>
            <a href="#results-section" className="text-white opacity-60 hover:opacity-100 transition-opacity">Live Counters</a>
            <a href="#stories-section" className="text-white opacity-60 hover:opacity-100 transition-opacity">Voice Board</a>
            <a href="#timeline-section" className="text-white opacity-60 hover:opacity-100 transition-opacity">Timeline</a>
          </nav>

          <button
            onClick={onAdminToggle}
            className={`px-4 py-2 font-mono text-[10px] uppercase font-black tracking-widest border transition-all flex items-center gap-1.5 ${
              showAdmin
                ? 'bg-white text-black border-white'
                : 'bg-black text-white border-white/20 hover:border-[#FF5D22] hover:text-[#FF5D22] hover:shadow-[3px_3px_0px_#FF5D22]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            {showAdmin ? 'Exit Terminal' : 'Admin Access'}
          </button>
        </div>

      </div>
    </header>
  );
};
