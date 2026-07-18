'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../lib/auth-context';
import { Check, ShieldAlert, Sparkles, Loader2, LogIn, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface VotingBoxProps {
  onVoteSuccess: () => void;
}

export const VotingBox: React.FC<VotingBoxProps> = ({ onVoteSuccess }) => {
  const { user, signInWithGoogle, loading: authLoading, token } = useAuth();
  const [choice, setChoice] = useState<'yes' | 'no' | 'undecided' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedChoice, setVotedChoice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Slide Verification State
  const [sliderPosition, setSliderPosition] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check if user already voted in this browser session/localstorage
    const timer = setTimeout(() => {
      const savedVote = localStorage.getItem('civic_voted_choice');
      if (savedVote) {
        setHasVoted(true);
        setVotedChoice(savedVote);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const generateFingerprint = () => {
    if (typeof window === 'undefined') return '';
    const components = [
      window.navigator.userAgent,
      window.screen.width,
      window.screen.height,
      window.navigator.language,
      new Date().getTimezoneOffset(),
    ];
    const str = components.join('|');
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return 'fp_' + Math.abs(hash).toString(16);
  };

  // Drag handlers for verification slider
  const handleStart = () => {
    if (isVerified) return;
    setIsDragging(true);
  };

  const handleMove = (clientX: number) => {
    if (!isDragging || isVerified || !sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const trackWidth = rect.width - 50; // handle size is ~48px
    let position = clientX - rect.left - 24;
    position = Math.max(0, Math.min(position, trackWidth));
    const percentage = Math.round((position / trackWidth) * 100);
    setSliderPosition(percentage);

    if (percentage >= 98) {
      setIsVerified(true);
      setIsDragging(false);
      setSliderPosition(100);
      confetti({
        particleCount: 15,
        spread: 40,
        colors: ['#FF5D22', '#EC4899', '#EF4444'],
        origin: { y: 0.8 }
      });
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    handleMove(e.clientX);
  };

  const handleEnd = () => {
    setIsDragging(false);
    if (!isVerified) {
      setSliderPosition(0);
    }
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging]);

  const submitVote = async () => {
    if (!choice) {
      setError('Please choose an option first.');
      return;
    }
    if (!isVerified) {
      setError('Please solve the verification slider before submitting.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const fingerprint = generateFingerprint();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/vote', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          choice,
          deviceFingerprint: fingerprint,
          captchaValue: 42 // Solved state code
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to register vote.');
      }

      // Save to localStorage
      localStorage.setItem('civic_voted_choice', choice);
      setHasVoted(true);
      setVotedChoice(choice);
      
      // Multi-confetti explosion!
      confetti({
        particleCount: 150,
        spread: 80,
        colors: ['#FF5D22', '#EC4899', '#FFFFFF', '#EF4444']
      });

      onVoteSuccess();
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="voting-card" className="border border-white/10 bg-[#111111] p-6 md:p-8 relative overflow-hidden shadow-[6px_6px_0px_#FF5D22] transition-all duration-300">
      <div className="absolute top-0 right-0 bg-[#FF5D22] text-black font-mono text-[10px] uppercase px-3.5 py-1.5 font-black tracking-widest z-10">
        Official Public Poll
      </div>

      <AnimatePresence mode="wait">
        {!hasVoted ? (
          <motion.div
            key="ballot-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div>
              <h3 className="font-display font-black text-2xl md:text-3xl leading-snug text-white tracking-tight uppercase">
                Do you support an independent inquiry into exam paper leaks and educational accountability?
              </h3>
              <p className="text-zinc-400 text-xs mt-3 leading-relaxed">
                Your vote demands transparency from exam authorities, justice for affected students, and systemic reforms to secure our academic future.
              </p>
            </div>

            {/* Voting Options */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                id="vote-yes"
                onClick={() => setChoice('yes')}
                className={`py-4 px-6 border uppercase font-mono font-black tracking-widest transition-all duration-200 text-lg flex flex-col items-center justify-center gap-1.5 ${
                  choice === 'yes'
                    ? 'bg-[#FF5D22] text-black border-[#FF5D22] shadow-[4px_4px_0px_rgba(255,255,255,0.15)]'
                    : 'bg-black text-white border-white/10 hover:border-[#FF5D22]'
                }`}
              >
                <span className="text-2xl font-black italic">YES</span>
                <span className="text-[10px] opacity-80 font-bold uppercase tracking-tighter">Support Inquiry</span>
              </button>

              <button
                id="vote-no"
                onClick={() => setChoice('no')}
                className={`py-4 px-6 border uppercase font-mono font-black tracking-widest transition-all duration-200 text-lg flex flex-col items-center justify-center gap-1.5 ${
                  choice === 'no'
                    ? 'bg-[#FF007F] text-black border-[#FF007F] shadow-[4px_4px_0px_rgba(255,255,255,0.15)]'
                    : 'bg-black text-white border-white/10 hover:border-[#FF007F]'
                }`}
              >
                <span className="text-2xl font-black italic">NO</span>
                <span className="text-[10px] opacity-80 font-bold uppercase tracking-tighter">Oppose Inquiry</span>
              </button>

              <button
                id="vote-undecided"
                onClick={() => setChoice('undecided')}
                className={`py-4 px-6 border uppercase font-mono font-bold tracking-widest transition-all duration-200 text-lg flex flex-col items-center justify-center gap-1.5 ${
                  choice === 'undecided'
                    ? 'bg-zinc-700 text-white border-zinc-700 shadow-[4px_4px_0px_rgba(255,255,255,0.15)]'
                    : 'bg-black text-zinc-400 border-white/10 hover:border-zinc-500'
                }`}
              >
                <span className="text-xl font-black italic">UNDECIDED</span>
                <span className="text-[10px] opacity-80 font-bold uppercase tracking-tighter">Neutral</span>
              </button>
            </div>

            {/* Verification Slider (Interactive CAPTCHA) */}
            <div className="space-y-2">
              <label className="block text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400">
                1. Citizen Verification Slider
              </label>
              <div 
                ref={sliderRef}
                className="h-14 bg-black border border-white/10 rounded-none relative overflow-hidden select-none"
              >
                <div 
                  className="absolute inset-y-0 left-0 bg-[#FF5D22]/15 transition-all duration-100"
                  style={{ width: `${sliderPosition}%` }}
                />
                
                <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-zinc-500 pointer-events-none">
                  {isVerified ? (
                    <span className="text-green-400 flex items-center gap-2 font-bold uppercase">
                      <Check className="w-4 h-4" /> HUMAN VERIFIED
                    </span>
                  ) : (
                    <span>DRAG TO SECURE YOUR VOTE &gt;&gt;</span>
                  )}
                </div>

                <div
                  onMouseDown={handleStart}
                  onTouchStart={handleStart}
                  className={`absolute top-1 bottom-1 w-12 border border-white/10 flex items-center justify-center cursor-grab active:cursor-grabbing transition-shadow ${
                    isVerified 
                      ? 'bg-green-500 text-white' 
                      : 'bg-[#FF5D22] text-black hover:scale-105'
                  }`}
                  style={{ 
                    left: `calc(${sliderPosition}% - ${sliderPosition * 0.48}px)`,
                    transition: isDragging ? 'none' : 'left 0.2s, background-color 0.2s'
                  }}
                >
                  {isVerified ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <span className="font-mono font-black text-lg">::</span>
                  )}
                </div>
              </div>
            </div>

            {/* Verification Options / Firebase Sign-In */}
            <div className="border border-white/10 bg-[#0c0c0d] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-[0.15em] font-bold">
                    Optional: Multi-Factor Integrity
                  </span>
                </div>
                {user && (
                  <span className="text-[9px] font-mono text-green-400 bg-green-500/10 px-2 py-0.5 rounded-sm">
                    Verified Citizen
                  </span>
                )}
              </div>
              
              {!user ? (
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                  <p className="text-[11px] text-zinc-500 leading-relaxed max-w-md">
                    To make your vote 100% tamper-proof, you can optionally authenticate your email using Google login. This locks your vote securely to your identity.
                  </p>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    disabled={authLoading}
                    className="whitespace-nowrap px-3.5 py-1.5 border border-white/20 text-white hover:border-white hover:bg-white/5 transition-colors font-mono text-[10px] uppercase font-bold flex items-center gap-1.5"
                  >
                    {authLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <LogIn className="w-3.5 h-3.5" />
                    )}
                    Verify with Google
                  </button>
                </div>
              ) : (
                <div className="text-[11px] text-zinc-400 flex items-center gap-2 font-mono">
                  <span className="text-green-400 font-bold">✓ SECURED:</span> 
                  Casting vote as <strong className="text-white font-bold">{user.email}</strong>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                id="submit-vote"
                onClick={submitVote}
                disabled={isSubmitting || !choice || !isVerified}
                className="w-full py-4 bg-[#FF5D22] text-black font-display font-black text-lg uppercase tracking-widest hover:bg-white transition-all disabled:opacity-50 disabled:hover:bg-[#FF5D22] disabled:cursor-not-allowed hover:shadow-[5px_5px_0px_#FF007F] active:translate-y-[2px] relative"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" /> SUBMITTING BALLOT...
                  </span>
                ) : (
                  <span>SUBMIT MY OFFICIAL BALLOT</span>
                )}
              </button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 border border-red-500 text-red-400 p-4 text-sm font-mono flex items-start gap-2"
              >
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="vote-confirmed"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8 space-y-6"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 border-2 border-green-500 text-green-400 animate-bounce">
              <Check className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="font-display font-black text-3xl uppercase tracking-tight text-white">
                YOUR BALLOT RECEIVED!
              </h3>
              <p className="text-gray-400 font-mono text-xs uppercase tracking-widest">
                Verification: SUCCESS • Salted Hash Logged
              </p>
            </div>

            <div className="max-w-md mx-auto bg-zinc-950 border border-zinc-800 p-4 space-y-2">
              <div className="text-gray-500 text-xs font-mono uppercase">You Voted:</div>
              <div className="text-2xl font-black uppercase text-[#FF5D22] tracking-wider font-display">
                {votedChoice === 'yes' ? '✓ YES — IN FAVOR OF INQUIRY' : 
                 votedChoice === 'no' ? '✗ NO — OPPOSED TO INQUIRY' : '• UNDECIDED'}
              </div>
            </div>

            <p className="text-gray-400 text-sm leading-relaxed max-w-md mx-auto">
              Your voice has been recorded in the secure atomic counter. Results below are updated in real-time. Share this petition to accelerate educational justice.
            </p>

            <button
              onClick={() => {
                // Trigger a friendly confetti burst
                confetti({
                  particleCount: 50,
                  angle: 60,
                  spread: 55,
                  origin: { x: 0 }
                });
                confetti({
                  particleCount: 50,
                  angle: 120,
                  spread: 55,
                  origin: { x: 1 }
                });
              }}
              className="px-6 py-2 border border-[#FF5D22] text-[#FF5D22] hover:bg-[#FF5D22] hover:text-black transition-colors font-mono text-xs uppercase font-bold"
            >
              Spread the word
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
