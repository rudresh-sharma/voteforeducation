'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Link as LinkIcon, AlertTriangle, RefreshCw } from 'lucide-react';

interface TimelineEvent {
  id: number;
  title: string;
  date: string;
  description: string;
  sourceLink: string | null;
  tags: string | null;
  createdAt: string;
}

export const TimelineSection: React.FC = () => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTimeline = async () => {
    try {
      const res = await fetch('/api/timeline');
      if (res.ok) {
        const list = await res.json();
        setEvents(list);
      }
    } catch (err) {
      console.error('Error loading timeline:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTimeline();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-28 bg-[#111111] border border-white/10 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="relative font-mono">
      {/* Absolute Vertical Line */}
      <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-[#FF5D22] via-[#FF007F] to-transparent transform md:-translate-x-1/2" />

      <div className="space-y-12">
        {events.map((event, idx) => {
          const isEven = idx % 2 === 0;
          const tagsArray = event.tags ? event.tags.split(',') : [];

          return (
            <div 
              key={event.id}
              className={`flex flex-col md:flex-row items-stretch justify-between relative md:gap-16 ${
                isEven ? 'md:flex-row-reverse' : ''
              }`}
            >
              {/* Event Circular Anchor point on vertical track */}
              <div className="absolute left-4 md:left-1/2 w-5 h-5 rounded-full bg-black border-4 border-[#FF5D22] transform -translate-x-1/2 z-10 flex items-center justify-center top-6" />

              {/* Card Container */}
              <div className={`w-full md:w-[45%] pl-10 md:pl-0 ${isEven ? 'md:text-right md:items-end' : 'md:text-left md:items-start'} flex flex-col`}>
                <div className="border border-white/10 hover:border-[#FF5D22] bg-[#111111] p-5 shadow-[4px_4px_0px_#FF007F] hover:shadow-[4px_4px_0px_#FF5D22] transition-all duration-300 w-full group">
                  
                  {/* Date badge */}
                  <div className={`flex items-center gap-1.5 text-[#FF5D22] font-mono text-xs uppercase tracking-widest font-bold mb-3 ${
                    isEven ? 'md:justify-end' : 'justify-start'
                  }`}>
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{event.date}</span>
                  </div>

                  {/* Title */}
                  <h4 className="font-display font-black text-xl text-white uppercase tracking-tight group-hover:text-[#FF5D22] transition-colors">
                    {event.title}
                  </h4>

                  {/* Tags */}
                  {tagsArray.length > 0 && (
                    <div className={`flex flex-wrap gap-1.5 mt-2.5 ${
                      isEven ? 'md:justify-end' : 'justify-start'
                    }`}>
                      {tagsArray.map((tag, tIdx) => (
                        <span 
                          key={tIdx} 
                          className="bg-black text-zinc-400 font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 border border-white/10"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Description */}
                  <p className="text-zinc-400 text-xs mt-3.5 leading-relaxed font-sans font-light">
                    {event.description}
                  </p>

                  {/* Source link */}
                  {event.sourceLink && (
                    <div className={`mt-4 pt-3 border-t border-white/10 flex ${
                      isEven ? 'md:justify-end' : 'justify-start'
                    }`}>
                      <a
                        href={event.sourceLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] text-[#FF007F] hover:text-white uppercase font-bold tracking-wider transition-colors"
                      >
                        <LinkIcon className="w-3.5 h-3.5" />
                        Verify Official Source
                      </a>
                    </div>
                  )}

                </div>
              </div>

              {/* Empty placeholder on opposite side for desktop layout */}
              <div className="hidden md:block w-[45%]" />
            </div>
          );
        })}
      </div>
    </div>
  );
};
