'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Shield, Sparkles, MessageSquare } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <section className="relative overflow-hidden bg-black py-16 md:py-24 border-b border-white/10">
      {/* Decorative Diagonal Stripes / Background Slits */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(45deg,#FF5D22_10%,transparent_10%,transparent_50%,#FF5D22_50%,#FF5D22_60%,transparent_60%)] bg-[length:60px_60px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Core Slogans / Headers */}
        <div className="lg:col-span-7 space-y-6 md:space-y-8">
          <div className="inline-flex items-center gap-2 bg-[#FF5D22] text-black px-3 py-1 text-[10px] font-mono uppercase font-black tracking-widest">
            <Sparkles className="w-3.5 h-3.5 animate-spin" /> NATIONAL STUDENT PETITION
          </div>

          <div className="space-y-[-1rem] sm:space-y-[-1.5rem]">
            <motion.h1 
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-6xl sm:text-7xl md:text-[110px] leading-[0.85] font-black italic tracking-tighter text-white uppercase font-display"
            >
              OUR<br />FUTURES<br /><span className="text-[#FF5D22]">ARE NOT</span><br />FOR SALE.
            </motion.h1>
          </div>

          <div className="bg-white text-black p-6 mt-8 border-l-[12px] border-[#FF5D22]">
            <p className="text-base sm:text-lg font-bold leading-tight uppercase font-display">
              Exam paper leaks have compromised the hard work of millions. Our education system must be held accountable. We demand a fully independent, transparent, and binding inquiry into exam administrators&apos; failures.
            </p>
            <div className="flex gap-4 mt-4 font-mono text-[10px] font-black uppercase tracking-tighter">
              <div className="px-3 py-1 bg-black text-white">#EndTheLeaks</div>
              <div className="px-3 py-1 bg-black text-white">#JusticeForStudents</div>
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-md pt-4">
            <div className="border border-white/10 p-3 bg-zinc-950/50">
              <span className="font-mono text-zinc-500 text-[10px] uppercase">Goal</span>
              <div className="text-lg font-bold font-mono text-white">1M Signatures</div>
            </div>
            <div className="border border-white/10 p-3 bg-zinc-950/50">
              <span className="font-mono text-zinc-500 text-[10px] uppercase">Integrity</span>
              <div className="text-lg font-bold font-mono text-[#FF5D22]">IP Checked</div>
            </div>
            <div className="border border-white/10 p-3 bg-zinc-950/50 col-span-2 md:col-span-1">
              <span className="font-mono text-zinc-500 text-[10px] uppercase">Review</span>
              <div className="text-lg font-bold font-mono text-[#FF007F]">Moderated</div>
            </div>
          </div>
        </div>

        {/* Visual Call-Out Box */}
        <div className="lg:col-span-5 bg-[#111111] border border-white/15 p-6 space-y-4 shadow-[6px_6px_0px_#FF007F]">
          <div className="flex items-center gap-2 text-[#FF5D22]">
            <Shield className="w-5 h-5 shrink-0" />
            <span className="font-mono text-xs uppercase font-bold tracking-widest">
              OUR PLEDGE TO YOU
            </span>
          </div>
          
          <ul className="space-y-4 font-mono text-[11px] text-zinc-400 leading-relaxed uppercase">
            <li>
              <strong className="text-white block mb-0.5">1. 100% SECURE &amp; ANONYMOUS:</strong>
              Individual IPs are hashed on submission. We do not store raw IP addresses, protecting your privacy.
            </li>
            <li>
              <strong className="text-white block mb-0.5">2. NO ACCIDENTAL MULTI-VOTE:</strong>
              Advanced client-side device fingerprinting blocks duplicates instantly.
            </li>
            <li>
              <strong className="text-white block mb-0.5">3. LIVE DEMOCRATIC SCORES:</strong>
              Counters use atomic increments, avoiding any performance blockages.
            </li>
          </ul>
        </div>

      </div>
    </section>
  );
};
