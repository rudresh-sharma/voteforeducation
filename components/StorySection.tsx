'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, UserCheck, Shield, Check, ShieldAlert, Loader2 } from 'lucide-react';

interface Story {
  id: number;
  name: string | null;
  story: string;
  isAnonymous: boolean;
  createdAt: string;
}

export const StorySection: React.FC = () => {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [name, setName] = useState('');
  const [storyText, setStoryText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStories = async () => {
    try {
      const res = await fetch('/api/stories');
      if (res.ok) {
        const list = await res.json();
        setStories(list);
      }
    } catch (err) {
      console.error('Error fetching stories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStories();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyText.trim()) {
      setError('Please share your experience.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: isAnonymous ? null : name,
          story: storyText,
          isAnonymous,
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to submit experience.');
      }

      setSubmitSuccess(true);
      setStoryText('');
      setName('');
      
      // Auto dismiss success after 6 seconds
      setTimeout(() => setSubmitSuccess(false), 6000);
    } catch (err: any) {
      setError(err.message || 'Failed to submit story. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Submission Form */}
      <div className="lg:col-span-5 border border-white/10 bg-[#111111] p-6 md:p-8 shadow-[6px_6px_0px_#FF5D22] space-y-6">
        <div>
          <span className="text-[#FF5D22] font-mono text-[10px] uppercase tracking-[0.25em] block mb-2 font-bold">
            Voice the Struggle
          </span>
          <h3 className="font-display font-black text-2xl md:text-3xl leading-none uppercase tracking-tight text-white">
            Share Your Story
          </h3>
          <p className="text-zinc-400 text-xs mt-2 leading-relaxed">
            Has a paper leak, exam cancellation, or delayed accountability affected your career, mental health, or hard work? Let your truth be documented.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Story Input */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Your Experience / Story (Required)
            </label>
            <textarea
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              placeholder="E.g. 'I studied 14 hours a day for three years. On the morning of the chemistry exam, it was canceled. The mental fatigue was unbearable...'"
              rows={5}
              className="w-full bg-black border border-white/10 p-3 text-sm text-white focus:outline-none focus:border-[#FF5D22] transition-colors resize-none placeholder-zinc-700 font-sans leading-relaxed"
              maxLength={2000}
              required
            />
          </div>

          {/* Anonymous Toggle */}
          <div className="flex items-center gap-3 bg-black border border-white/10 p-3">
            <input
              type="checkbox"
              id="isAnonymous"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 accent-[#FF5D22] cursor-pointer"
            />
            <label htmlFor="isAnonymous" className="text-[11px] font-mono uppercase text-zinc-300 cursor-pointer select-none font-bold">
              Submit Anonymously (Recommended)
            </label>
          </div>

          {/* Optional Name field */}
          <AnimatePresence initial={false}>
            {!isAnonymous && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1.5 overflow-hidden"
              >
                <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  Your Public Name / Initials
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g. Rudresh S. or Student in Delhi"
                  className="w-full bg-black border border-white/10 p-2.5 text-sm text-white focus:outline-none focus:border-[#FF5D22] transition-colors placeholder-zinc-700"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-[#FF5D22] text-black hover:bg-white uppercase tracking-widest font-display font-black text-xs transition-all flex items-center justify-center gap-2 hover:shadow-[4px_4px_0px_#FF007F] active:translate-y-[1px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> SUBMITTING...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" /> SUBMIT FOR REVIEW
              </>
            )}
          </button>

          {/* Feedback messages */}
          <AnimatePresence>
            {submitSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-green-500/10 border border-green-500 text-green-400 p-4 text-xs font-mono space-y-1.5"
              >
                <div className="flex items-center gap-1.5 font-bold uppercase">
                  <Check className="w-4 h-4" /> TESTIMONIAL RECEIVED
                </div>
                <p className="leading-relaxed text-zinc-400 font-sans">
                  Your story has been securely logged. To prevent hate-speech and spam, all submissions must undergo brief admin review. It will appear on the public board once approved.
                </p>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-red-500/10 border border-red-500 text-red-400 p-4 text-xs font-mono flex items-start gap-2"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="text-[10px] text-zinc-600 font-mono flex items-center gap-1.5 pt-1 uppercase">
            <Shield className="w-3.5 h-3.5" />
            IP addresses are hashed instantly. Privacy is guaranteed.
          </div>
        </form>
      </div>

      {/* Stories Feed */}
      <div className="lg:col-span-7 space-y-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="text-[#FF5D22] w-6 h-6" />
          <h3 className="font-display font-black text-2xl uppercase text-white tracking-tight">
            APPROVED CITIZEN VOICE BOARD ({stories.length})
          </h3>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="border border-white/10 p-5 bg-zinc-950/40 animate-pulse space-y-3">
                <div className="h-4 w-1/4 bg-zinc-800" />
                <div className="h-10 bg-zinc-900" />
              </div>
            ))}
          </div>
        ) : stories.length === 0 ? (
          <div className="border border-dashed border-white/15 p-12 text-center space-y-2">
            <p className="font-mono text-zinc-500 uppercase text-xs tracking-wider font-bold">NO TESTIMONIALS LOGGED YET</p>
            <p className="text-zinc-600 text-xs font-sans max-w-sm mx-auto leading-relaxed">
              Be the first to share your experience on how educational paper leaks and cancellations affected your life.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[550px] overflow-y-auto pr-2 custom-scrollbar">
            {stories.map((story) => (
              <motion.div
                key={story.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-white/10 bg-[#111111] p-5 hover:border-[#FF007F] hover:shadow-[4px_4px_0px_#FF007F] transition-all duration-200 relative flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <p className="text-zinc-300 text-xs leading-relaxed italic font-sans whitespace-pre-wrap">
                    &ldquo;{story.story}&rdquo;
                  </p>
                </div>
                <div className="border-t border-white/10 mt-4 pt-3 flex items-center justify-between font-mono text-[9px] font-bold">
                  <span className="text-[#FF5D22] uppercase tracking-wide">
                    {story.isAnonymous ? 'ANONYMOUS STUDENT' : (story.name || 'Anonymous Citizen')}
                  </span>
                  <span className="text-zinc-500">
                    {new Date(story.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
