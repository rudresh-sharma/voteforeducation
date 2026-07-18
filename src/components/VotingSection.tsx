import React, { useState, useEffect, useCallback } from "react";
import { VoteCounts } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, ShieldAlert, LogIn, X, AlertTriangle, TrendingUp, Users, BarChart3 } from "lucide-react";
import { User } from "firebase/auth";

// Declare global grecaptcha
declare global {
  interface Window {
    grecaptcha: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

const RECAPTCHA_SITE_KEY = "6LetxFktAAAAAIikQrLv__pnUAuddg5TqDA4TGxt";

interface VotingSectionProps {
  voterId: string | null;
  hasVotedLocal: boolean;
  onVoteSuccess: (choice: string) => void;
  user: User | null;
  onSignIn: () => void;
}

export default function VotingSection({ voterId, hasVotedLocal, onVoteSuccess, user, onSignIn }: VotingSectionProps) {
  const [counts, setCounts] = useState<VoteCounts>({ yes: 0, no: 0, updatedAt: "" });
  const [loading, setLoading] = useState<boolean>(true);
  const [voting, setVoting] = useState<boolean>(false);
  const [votedChoice, setVotedChoice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Modal tracking
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [pendingChoice, setPendingChoice] = useState<"yes" | "no" | null>(null);

  // Load reCAPTCHA v3 script
  useEffect(() => {
    if (document.querySelector(`script[src*="recaptcha"]`)) return;
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  // Poll for live totals every 15 seconds
  useEffect(() => {
    fetchCounts();
    const interval = setInterval(fetchCounts, 15000);
    return () => clearInterval(interval);
  }, []);

  // Check local state on mount
  useEffect(() => {
    const savedChoice = localStorage.getItem("voted_choice");
    if (savedChoice) {
      setVotedChoice(savedChoice);
    }
  }, []);

  // Auto-vote after successful authentication
  useEffect(() => {
    if (user && !user.isAnonymous && pendingChoice) {
      const choiceToVote = pendingChoice;
      setPendingChoice(null);
      setAuthModalOpen(false);
      executeVote(choiceToVote);
    }
  }, [user, pendingChoice]);

  const fetchCounts = async () => {
    try {
      const response = await fetch("/api/votes");
      if (response.ok) {
        const data = await response.json();
        setCounts(data);
      }
    } catch (err) {
      console.error("Error fetching live counts:", err);
    } finally {
      setLoading(false);
    }
  };

  const getRecaptchaToken = useCallback(async (): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!window.grecaptcha) {
        reject(new Error("reCAPTCHA not loaded"));
        return;
      }
      window.grecaptcha.ready(async () => {
        try {
          const token = await window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: "vote" });
          resolve(token);
        } catch (err) {
          reject(err);
        }
      });
    });
  }, []);

  const handleVoteClick = (choice: "yes" | "no") => {
    const isGoogleAuthed = user && !user.isAnonymous;
    if (!isGoogleAuthed) {
      setPendingChoice(choice);
      setAuthModalOpen(true);
    } else {
      executeVote(choice);
    }
  };

  const executeVote = async (choice: "yes" | "no") => {
    if (!voterId) {
      setError("Establishing secure voter session. Please wait...");
      return;
    }

    setVoting(true);
    setError(null);

    try {
      let googleIdToken: string | undefined = undefined;
      const isGoogleAuthed = user && !user.isAnonymous;
      if (isGoogleAuthed) {
        googleIdToken = await user.getIdToken();
      }

      // Get reCAPTCHA token
      let recaptchaToken = "";
      try {
        recaptchaToken = await getRecaptchaToken();
      } catch (err) {
        console.warn("reCAPTCHA token generation failed, proceeding:", err);
      }

      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          choice,
          voterId,
          googleIdToken,
          recaptchaToken
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setVotedChoice(choice);
        localStorage.setItem("voted_choice", choice);
        onVoteSuccess(choice);
        fetchCounts(); // Refresh totals immediately
      } else {
        setError(data.error || "An error occurred during submission.");
      }
    } catch (err) {
      console.error("Voting error:", err);
      setError("Network or server error occurred. Please try again.");
    } finally {
      setVoting(false);
    }
  };

  const totalVotes = counts.yes + counts.no;
  const getPercentage = (value: number) => {
    if (totalVotes === 0) return 0;
    return Math.round((value / totalVotes) * 100);
  };

  const hasAlreadyVoted = hasVotedLocal || votedChoice !== null;
  const isGoogleAuthed = user && !user.isAnonymous;

  return (
    <section id="vote" className="space-y-6">

      {/* Tagline Header */}
      <div className="text-center space-y-3 mb-2">
        <h1 className="text-3xl sm:text-5xl font-normal tracking-tight text-gray-900 leading-none">
          Take Yours <span className="text-indigo-600 font-extrabold italic">Justice</span>
        </h1>
        <p className="text-[11px] sm:text-xs text-gray-400 font-mono font-bold uppercase tracking-widest">
          National Student & Parent Civic Petition
        </p>
      </div>

      {/* Voting Card - FIRST */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-100/50 overflow-hidden">
        <div className="p-6 sm:p-10 space-y-6">
          
          {/* Question */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-indigo-600 animate-pulse"></span>
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-indigo-600/80">
                Cast Your Vote
              </span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-normal text-gray-900 leading-tight">
              Do you want a resignation of the <span className="font-bold italic">Education Minister</span>?
            </h3>
          </div>

          <AnimatePresence mode="wait">
            {!hasAlreadyVoted ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                {/* Vote Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleVoteClick("yes")}
                    disabled={voting}
                    className="h-24 border-2 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/30 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {voting ? (
                      <span className="text-sm text-gray-400 font-mono uppercase tracking-wider animate-pulse">Submitting...</span>
                    ) : (
                      <>
                        <span className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 group-hover:scale-110 transition-all">
                          YES
                        </span>
                        <span className="text-[10px] tracking-wider font-mono text-gray-400 uppercase mt-1">
                          Demand Resignation
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleVoteClick("no")}
                    disabled={voting}
                    className="h-24 border-2 border-gray-200 hover:border-gray-400 hover:bg-gray-50 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {voting ? (
                      <span className="text-sm text-gray-400 font-mono uppercase tracking-wider animate-pulse">Submitting...</span>
                    ) : (
                      <>
                        <span className="text-xl font-bold text-gray-900 group-hover:scale-110 transition-all">
                          NO
                        </span>
                        <span className="text-[10px] tracking-wider font-mono text-gray-400 uppercase mt-1">
                          Oppose Resignation
                        </span>
                      </>
                    )}
                  </button>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-start space-x-3 border border-red-100 text-red-800 bg-red-50/30 text-xs font-mono p-4 rounded-xl"
                  >
                    <ShieldAlert className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
                    <span>{error}</span>
                  </motion.div>
                )}

                <p className="text-[9px] text-gray-300 text-center font-mono uppercase tracking-wider">
                  Protected by reCAPTCHA · Google Sign-In required
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                {/* Voted Confirmation Badge */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-slate-900 text-white py-4 px-6 rounded-2xl gap-3">
                  <div className="text-[11px] font-mono tracking-wider flex items-center space-x-2">
                    <CheckCircle2 className="h-4.5 w-4.5 text-green-400 shrink-0" />
                    <span>YOUR VOTE HAS BEEN RECORDED {isGoogleAuthed && "· GOOGLE VERIFIED"}</span>
                  </div>
                  {votedChoice && (
                    <span className={`font-mono uppercase font-bold text-[10px] px-3 py-1 rounded-full ${votedChoice === "yes" ? "bg-indigo-600 text-white" : "bg-gray-600 text-white"}`}>
                      VOTED: {votedChoice.toUpperCase()}
                    </span>
                  )}
                </div>

                <p className="text-[10px] text-gray-400 text-center font-mono uppercase tracking-wider">
                  Thank you for participating. Your voice matters.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Live Vote Counter - BELOW */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-100/50 overflow-hidden">
        <div className="p-6 sm:p-8">
          
          {/* Counter Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-indigo-600" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-indigo-600/80">
                Live Results
              </span>
            </div>
            <div className="flex items-center space-x-1.5 bg-green-50 border border-green-100 px-2.5 py-1 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-[10px] font-mono font-bold text-green-700 uppercase tracking-wider">Live</span>
            </div>
          </div>

          {/* Total Vote Count */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <Users className="h-4 w-4 text-gray-400" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">Total Votes</span>
            </div>
            <motion.div 
              key={totalVotes}
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              className="text-4xl sm:text-5xl font-bold text-gray-900 tabular-nums"
            >
              {loading ? "—" : totalVotes.toLocaleString()}
            </motion.div>
          </div>

          {/* YES / NO Breakdown */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-indigo-50/50 border border-indigo-100/60 rounded-2xl p-4 text-center">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600 block mb-1">
                Yes — Demand Resignation
              </span>
              <motion.span
                key={counts.yes}
                initial={{ scale: 1.05 }}
                animate={{ scale: 1 }}
                className="text-2xl sm:text-3xl font-bold text-indigo-700 tabular-nums block"
              >
                {loading ? "—" : counts.yes.toLocaleString()}
              </motion.span>
              <span className="text-[10px] font-mono font-bold text-indigo-500 mt-0.5 block">
                {getPercentage(counts.yes)}%
              </span>
            </div>

            <div className="bg-gray-50/50 border border-gray-100/80 rounded-2xl p-4 text-center">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-500 block mb-1">
                No — Oppose Resignation
              </span>
              <motion.span
                key={counts.no}
                initial={{ scale: 1.05 }}
                animate={{ scale: 1 }}
                className="text-2xl sm:text-3xl font-bold text-gray-700 tabular-nums block"
              >
                {loading ? "—" : counts.no.toLocaleString()}
              </motion.span>
              <span className="text-[10px] font-mono font-bold text-gray-400 mt-0.5 block">
                {getPercentage(counts.no)}%
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative h-3 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200/50">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getPercentage(counts.yes)}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full"
            />
          </div>

          <div className="flex justify-between text-[10px] font-mono font-bold uppercase tracking-wide text-gray-400 mt-2">
            <span>{getPercentage(counts.yes)}% YES</span>
            <span>{getPercentage(counts.no)}% NO</span>
          </div>

          {counts.updatedAt && (
            <div className="text-center mt-4">
              <span className="text-[9px] font-mono text-gray-300 uppercase tracking-wider">
                Updated {counts.updatedAt ? new Date(counts.updatedAt).toLocaleTimeString() : "just now"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Google Authentication Modal Popup */}
      <AnimatePresence>
        {authModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAuthModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-2xl p-6 sm:p-8 space-y-6 z-10"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 bg-indigo-50 border border-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider">
                  <AlertTriangle className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                  <span>Sign In Required</span>
                </div>
                <button
                  onClick={() => setAuthModalOpen(false)}
                  className="rounded-xl p-1.5 hover:bg-gray-50 text-gray-400 hover:text-gray-900 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                <h4 className="text-xl font-bold text-gray-900 leading-snug">
                  Sign in to Cast Your Vote
                </h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  To ensure one person = one vote and present results officially, please sign in with your Google account. Your vote will be submitted automatically after sign-in.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    onSignIn();
                  }}
                  className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In with Google & Vote</span>
                </button>

                <button
                  onClick={() => setAuthModalOpen(false)}
                  className="w-full h-12 border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
