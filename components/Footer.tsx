'use client';

import React from 'react';
import { ShieldCheck, Mail, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-black border-t border-white/10 py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-10">
        
        {/* Main section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-2 bg-black border border-white/10 text-white px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.15em] font-bold">
              <ShieldCheck className="text-[#FF5D22] w-4.5 h-4.5" /> SECURE CITIZEN DATABASE
            </div>
            <p className="text-zinc-500 text-xs leading-relaxed max-w-md">
              VOTE FOR EDUCATION is a completely non-partisan, self-funded, independent grassroots initiative powered by students, educators, and citizens demanding academic security and transparency.
            </p>
          </div>

          {/* Quick contact / social sharing links */}
          <div className="md:col-span-6 flex flex-col md:items-end justify-start space-y-3">
            <span className="font-mono text-zinc-400 text-[10px] uppercase font-bold tracking-widest">
              Get in Touch / Inquiry Support
            </span>
            <div className="flex flex-col md:items-end gap-1 font-mono text-[11px] text-zinc-500">
              <a href="mailto:support@educational-accountability.org" className="hover:text-[#FF5D22] transition-colors flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> support@educational-accountability.org
              </a>
              <span className="flex items-center gap-1.5 text-zinc-500 mt-1">
                <Globe className="w-3.5 h-3.5" /> Regional-Southeast Asia (Secured)
              </span>
            </div>
          </div>
        </div>

        {/* Sticky-style footer milestones and status */}
        <div className="flex flex-col lg:flex-row justify-between items-center border-t border-white/10 pt-8 gap-6">
          <div className="flex flex-col sm:flex-row gap-6 items-center w-full lg:w-auto">
            <div className="flex flex-col">
              <span className="text-[9px] uppercase tracking-wider opacity-50 font-mono font-bold">Current Campaign Goal</span>
              <span className="font-bold font-mono text-sm text-white">1.0M TARGET</span>
            </div>
            <div className="w-full sm:w-64 h-2 bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#FF5D22] to-[#FF007F] w-[83%]"></div>
            </div>
          </div>
          
          <div className="flex gap-4 items-center justify-between w-full lg:w-auto">
            <div className="flex flex-col items-start lg:items-end font-mono">
              <span className="text-[9px] uppercase opacity-50 italic font-bold">System Status</span>
              <span className="text-[10px] text-[#00FF00] font-bold uppercase tracking-wider">
                ● Secured / Atomic Write Active
              </span>
            </div>
          </div>
        </div>

        {/* Legal bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-zinc-600 font-mono text-[10px] uppercase tracking-wider text-center md:text-left">
            © 2026 Educational Accountability League • All Rights Reserved. Not affiliated with any governmental exam board.
          </p>
          <div className="flex gap-4 text-zinc-600 font-mono text-[10px] uppercase">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-white transition-colors">Terms of Use</a>
          </div>
        </div>

      </div>
    </footer>
  );
};
