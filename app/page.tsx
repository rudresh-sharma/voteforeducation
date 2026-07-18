'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { VotingBox } from '../components/VotingBox';
import { ResultsDashboard } from '../components/ResultsDashboard';
import { StorySection } from '../components/StorySection';
import { TimelineSection } from '../components/TimelineSection';
import { Footer } from '../components/Footer';
import { AdminPanel } from '../components/AdminPanel';
import { Share2, FileText, Download, Mail, Copy, Check, Megaphone, Users, Landmark, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Home() {
  const [showAdmin, setShowAdmin] = useState(false);
  const [refreshResultsCounter, setRefreshResultsCounter] = useState(0);

  // Petition Signature Form States
  const [petitionName, setPetitionName] = useState('');
  const [petitionEmail, setPetitionEmail] = useState('');
  const [signedCount, setSignedCount] = useState(482931); // Seeded campaign starting scroll number
  const [hasSignedPetition, setHasSignedPetition] = useState(false);
  const [signMessage, setSignMessage] = useState(false);

  // Email Template Copy state
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  useEffect(() => {
    // Read local signature
    const timer = setTimeout(() => {
      const signed = localStorage.getItem('civic_signed_petition');
      if (signed) {
        setHasSignedPetition(true);
        setSignedCount(prev => prev + 1);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleVoteCompleted = () => {
    // Refresh ResultsDashboard by incrementing its refresh trigger counter
    setRefreshResultsCounter(prev => prev + 1);
  };

  const handlePetitionSign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!petitionName.trim() || !petitionEmail.trim()) return;

    localStorage.setItem('civic_signed_petition', 'true');
    setHasSignedPetition(true);
    setSignedCount(prev => prev + 1);
    setSignMessage(true);
    
    // Blast confetti!
    confetti({
      particleCount: 80,
      spread: 60,
      colors: ['#FF5D22', '#FFFFFF', '#EC4899']
    });

    setTimeout(() => setSignMessage(false), 5000);
  };

  // Generate and Download SVG Posters
  const handlePosterDownload = (title: string, subtitle: string, color: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" width="800" height="1200">
      <rect width="100%" height="100%" fill="#000000"/>
      <rect x="25" y="25" width="750" height="1150" fill="none" stroke="${color}" stroke-width="16"/>
      <line x1="25" y1="200" x2="775" y2="200" stroke="${color}" stroke-width="8" />
      <line x1="25" y1="1000" x2="775" y2="1000" stroke="${color}" stroke-width="8" />
      
      <!-- Top Header -->
      <text x="50%" y="120" font-family="system-ui, sans-serif" font-weight="900" font-size="28" fill="#FFFFFF" text-anchor="middle" letter-spacing="8">EDUCATIONAL ACCOUNTABILITY LEAGUE</text>
      
      <!-- Poster Title -->
      <text x="50%" y="400" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="82" fill="#FFFFFF" text-anchor="middle" letter-spacing="-1">${title.toUpperCase()}</text>
      <text x="50%" y="540" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="76" fill="${color}" text-anchor="middle" letter-spacing="-1">${subtitle.toUpperCase()}</text>
      
      <!-- Body Text -->
      <text x="50%" y="740" font-family="system-ui, sans-serif" font-weight="700" font-size="26" fill="#888888" text-anchor="middle" letter-spacing="4">WE DEMAND AN INDEPENDENT INQUIRY</text>
      <text x="50%" y="790" font-family="system-ui, sans-serif" font-weight="700" font-size="22" fill="#888888" text-anchor="middle" letter-spacing="2">INTO EXAM LEAKS &amp; ADMINISTRATIVE FAILURE</text>
      
      <!-- Sign-off block -->
      <rect x="200" y="870" width="400" height="90" fill="${color}" stroke="#FFFFFF" stroke-width="4"/>
      <text x="50%" y="925" font-family="Impact, sans-serif" font-weight="900" font-size="34" fill="#000000" text-anchor="middle" letter-spacing="2">DEMAND JUSTICE</text>
      
      <!-- Footer Metadata -->
      <text x="50%" y="1080" font-family="monospace" font-size="16" fill="#555555" text-anchor="middle" letter-spacing="4">JOIN THE CAMPAIGN • SIGN THE DIGITAL SCROLL</text>
      <text x="50%" y="1120" font-family="monospace" font-size="14" fill="#444444" text-anchor="middle">HTTPS://EDUCATIONAL-ACCOUNTABILITY.ORG • 2026</text>
    </svg>`;
    
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/\s+/g, '_')}_campaign_poster.svg`;
    link.click();
  };

  const copyEmailTemplate = () => {
    const template = `Subject: Urgent Action Needed: Demand Independent Inquiry Into Exam Paper Leaks

Dear Education Representative,

I am writing to you as an extremely concerned citizen and student to draw your immediate attention to the widespread exam paper leaks and systemic oversight failures within our educational bodies. 

These compromises have directly devalued the integrity of academic scores and severely impacted the mental health and futures of millions of hard-working students. 

Therefore, I strongly urge you to back the public movement demanding:
1. An fully independent judicial inquiry panel to investigate the recent leak vectors.
2. Swift, transparent prosecution of administrative failures.
3. Systemic blockchain-encrypted audit controls for exam dissemination.

Our educational integrity is not for sale. I look forward to your urgent public stance and corrective legislative response.

Sincerely,
[Your Name]
Educational Transparency Supporter`;

    navigator.clipboard.writeText(template);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 3000);
  };

  const sharePlatform = (channel: 'twitter' | 'whatsapp' | 'copy') => {
    const text = '🚨 Our futures are not for sale! Demand an independent inquiry into exam paper leaks and educational accountability. Sign the digital scroll now! 🗳️';
    const url = 'https://educational-accountability.org';

    if (channel === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
    } else if (channel === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
    } else {
      navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* Navigation */}
      <Header onAdminToggle={() => setShowAdmin(!showAdmin)} showAdmin={showAdmin} />

      {/* Admin screen (if toggled) */}
      <AnimatePresence mode="wait">
        {showAdmin ? (
          <motion.main
            key="admin-layout"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex-grow max-w-7xl mx-auto px-4 md:px-8 py-10 w-full"
          >
            <AdminPanel />
          </motion.main>
        ) : (
          <motion.main
            key="public-layout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-grow"
          >
            {/* Hero */}
            <Hero />

            {/* Campaign grid */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 space-y-16">
              
              {/* SECTION 1: VOTING Referendum */}
              <section id="ballot-section" className="space-y-6">
                <div className="flex items-center gap-2.5">
                  <span className="bg-[#FF5D22] text-black w-7 h-7 flex items-center justify-center font-mono font-black text-xs">01</span>
                  <h3 className="font-display font-black text-2xl md:text-3xl uppercase tracking-tight text-white">
                    The Referendum Ballot
                  </h3>
                </div>
                <VotingBox onVoteSuccess={handleVoteCompleted} />
              </section>

              {/* SECTION 2: RESULTS DASHBOARD */}
              <section id="results-section" className="space-y-6 scroll-mt-24">
                <ResultsDashboard refreshTrigger={refreshResultsCounter} />
              </section>

              {/* SECTION 3: SHARE YOUR STORY */}
              <section id="stories-section" className="space-y-6 scroll-mt-24">
                <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
                  <span className="bg-[#FF5D22] text-black w-7 h-7 flex items-center justify-center font-mono font-black text-xs">02</span>
                  <h3 className="font-display font-black text-2xl md:text-3xl uppercase tracking-tight text-white">
                    Citizen Voice Board
                  </h3>
                </div>
                <StorySection />
              </section>

              {/* SECTION 4: EDITABLE TIMELINE */}
              <section id="timeline-section" className="space-y-8 scroll-mt-24">
                <div className="border-b border-white/10 pb-5">
                  <span className="bg-[#FF007F] text-black px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest font-black inline-block mb-3">
                    CHRONOLOGY OF COMPROMISE
                  </span>
                  <h3 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tight text-white">
                    Evidence Chronicle
                  </h3>
                  <p className="text-zinc-500 text-xs mt-2.5 leading-relaxed max-w-xl uppercase font-mono">
                    A timeline of recent major exam paper leaks, subsequent student protests, policy cancellations, and governmental reactions across the education network.
                  </p>
                </div>
                <TimelineSection />
              </section>

              {/* SECTION 5: TAKE ACTION & DIGITAL SCROLL */}
              <section id="action-section" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                
                {/* Scroll Signatures */}
                <div className="lg:col-span-6 border border-white/10 bg-[#111111] p-6 md:p-8 flex flex-col justify-between shadow-[6px_6px_0px_#FF007F]">
                  <div className="space-y-6">
                    <div className="flex items-center gap-2.5">
                      <Users className="text-[#FF5D22] w-6 h-6" />
                      <h4 className="font-display font-black text-xl md:text-2xl uppercase tracking-tight text-white">
                        THE DIGITAL PETITION SCROLL
                      </h4>
                    </div>

                    <div className="bg-black border border-white/10 p-4 flex items-center justify-between font-mono">
                      <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Digital Signatures</span>
                      <span className="text-2xl font-black text-[#FF5D22] tracking-wider animate-pulse">
                        {signedCount.toLocaleString()}
                      </span>
                    </div>

                    {!hasSignedPetition ? (
                      <form onSubmit={handlePetitionSign} className="space-y-4 text-xs font-mono">
                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-wide">Full Name / Initials</label>
                          <input
                            type="text"
                            value={petitionName}
                            onChange={(e) => setPetitionName(e.target.value)}
                            placeholder="Rudresh S. Sharma"
                            className="w-full bg-black border border-white/10 p-2.5 text-white focus:outline-none focus:border-[#FF5D22]"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-zinc-400 uppercase tracking-wide">Citizen Email (Private)</label>
                          <input
                            type="email"
                            value={petitionEmail}
                            onChange={(e) => setPetitionEmail(e.target.value)}
                            placeholder="rudresh@example.com"
                            className="w-full bg-black border border-white/10 p-2.5 text-white focus:outline-none focus:border-[#FF5D22]"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3.5 bg-[#FF007F] text-black hover:bg-white uppercase font-display font-black text-xs tracking-widest transition-all hover:shadow-[4px_4px_0px_#FF5D22]"
                        >
                          SIGN THE DIGITAL SCROLL
                        </button>
                      </form>
                    ) : (
                      <div className="text-center py-6 space-y-4">
                        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-green-500/10 text-green-400 border border-green-500">
                          <Check className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-mono text-zinc-400 uppercase tracking-wide">
                          THANK YOU FOR SIGNING! YOUR SIGNATURE HAS BEEN RECORDED ON THE DIGITAL MOVE SCROLL.
                        </p>
                      </div>
                    )}

                    <AnimatePresence>
                      {signMessage && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="bg-[#FF5D22]/10 border border-[#FF5D22] text-[#FF5D22] p-4 text-[10px] font-mono flex items-start gap-2 uppercase tracking-wide font-bold"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>PLEDGE COMMITTED • SIGNATURE #{(signedCount).toLocaleString()} LOGGED</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  <div className="border-t border-white/10 mt-6 pt-4 text-[9px] text-zinc-500 font-mono flex items-center gap-2 uppercase font-bold">
                    <Landmark className="w-4 h-4 text-[#FF5D22]" /> Signatures are audited weekly before representation submission.
                  </div>
                </div>

                {/* Campaign Action Toolbox */}
                <div className="lg:col-span-6 border border-white/10 bg-[#111111] p-6 md:p-8 space-y-6 flex flex-col justify-between shadow-[6px_6px_0px_#FF5D22]">
                  <div className="space-y-6">
                    <div className="flex items-center gap-2.5">
                      <Megaphone className="text-[#FF5D22] w-6 h-6" />
                      <h4 className="font-display font-black text-xl md:text-2xl uppercase tracking-tight text-white">
                        THE CAMPAIGN HUB
                      </h4>
                    </div>

                    <p className="text-zinc-400 text-xs leading-relaxed font-sans font-light uppercase font-mono">
                      Do not remain silent. Take immediate digital action to put public pressure on exam authorities. Use our one-click campaign toolbox below.
                    </p>

                    {/* Social Shares */}
                    <div className="space-y-2">
                      <span className="block font-mono text-zinc-500 text-[9px] uppercase tracking-widest font-bold">
                        1. SPREAD AWARENESS (VIRAL COORDS)
                      </span>
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          onClick={() => sharePlatform('twitter')}
                          className="py-2.5 bg-black border border-white/10 hover:border-[#FF007F] text-zinc-400 hover:text-white font-mono text-[10px] uppercase tracking-wider font-bold transition-colors"
                        >
                          X / Twitter
                        </button>
                        <button
                          onClick={() => sharePlatform('whatsapp')}
                          className="py-2.5 bg-black border border-white/10 hover:border-green-500 text-zinc-400 hover:text-white font-mono text-[10px] uppercase tracking-wider font-bold transition-colors"
                        >
                          WhatsApp
                        </button>
                        <button
                          onClick={() => sharePlatform('copy')}
                          className="py-2.5 bg-[#FF5D22] text-black hover:bg-white font-mono text-[10px] uppercase tracking-wider font-black transition-colors hover:shadow-[3px_3px_0px_#FF007F]"
                        >
                          Copy Link
                        </button>
                      </div>
                    </div>

                    {/* Copy email template */}
                    <div className="space-y-2">
                      <span className="block font-mono text-zinc-500 text-[9px] uppercase tracking-widest font-bold">
                        2. LOBBY REPRESENTATIVES (COPY SCRIPT)
                      </span>
                      <button
                        onClick={copyEmailTemplate}
                        className="w-full py-3 bg-black border border-white/10 hover:border-[#FF5D22] text-zinc-300 hover:text-white transition-all font-mono text-xs uppercase flex items-center justify-center gap-2"
                      >
                        {copiedTemplate ? (
                          <>
                            <Check className="text-green-400 w-4.5 h-4.5" />
                            Email Script Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4.5 h-4.5 text-[#FF007F]" />
                            Copy Campaign Email Template
                          </>
                        )}
                      </button>
                    </div>

                    {/* Vector assets generator */}
                    <div className="space-y-2">
                      <span className="block font-mono text-zinc-500 text-[9px] uppercase tracking-widest font-bold">
                        3. DOWNLOAD PROTEST POSTERS (VECTOR SVG)
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <button
                          onClick={() => handlePosterDownload('OUR FUTURES', 'AREN\'T FOR SALE', '#FF5D22')}
                          className="py-3 px-4 bg-black border border-white/10 hover:border-[#FF5D22] text-left text-xs font-mono uppercase text-zinc-400 hover:text-white flex items-center justify-between transition-colors group"
                        >
                          <span>Poster: Futures</span>
                          <Download className="w-4.5 h-4.5 text-[#FF5D22] group-hover:animate-bounce" />
                        </button>
                        <button
                          onClick={() => handlePosterDownload('FAIR SHOT', 'STUDENTS DESERVE IT', '#FF007F')}
                          className="py-3 px-4 bg-black border border-white/10 hover:border-[#FF007F] text-left text-xs font-mono uppercase text-zinc-400 hover:text-white flex items-center justify-between transition-colors group"
                        >
                          <span>Poster: Fair Shot</span>
                          <Download className="w-4.5 h-4.5 text-[#FF007F] group-hover:animate-bounce" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

              </section>

            </div>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Footer */}
      <Footer />

    </div>
  );
}
