'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { Users, TrendingUp, Award, RefreshCw } from 'lucide-react';

interface ResultsData {
  counts: {
    yes: number;
    no: number;
    undecided: number;
  };
  total: number;
  percentages: {
    yes: number;
    no: number;
    undecided: number;
  };
  milestone: {
    target: number;
    progress: number;
  };
  lastUpdated: string;
}

interface ResultsDashboardProps {
  refreshTrigger: number;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ refreshTrigger }) => {
  const [data, setData] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchResults = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/results');
      if (res.ok) {
        const results = await res.json();
        setData(results);
      }
    } catch (err) {
      console.error('Failed to load results:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchResults();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshTrigger]);

  if (loading || !data) {
    return (
      <div className="border border-white/10 bg-[#111111] p-6 md:p-8 space-y-6 shadow-[6px_6px_0px_#FF007F]">
        <div className="h-6 w-1/3 bg-zinc-800 animate-pulse" />
        <div className="h-40 bg-zinc-900 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-20 bg-zinc-900 animate-pulse" />
          <div className="h-20 bg-zinc-900 animate-pulse" />
          <div className="h-20 bg-zinc-900 animate-pulse" />
        </div>
      </div>
    );
  }

  // Map Recharts Data
  const chartData = [
    { name: 'YES', count: data.counts.yes, color: '#FF5D22' },
    { name: 'NO', count: data.counts.no, color: '#FF007F' },
    { name: 'UNDECIDED', count: data.counts.undecided, color: '#4B5563' }
  ];

  return (
    <div id="results-dashboard" className="border border-white/10 bg-[#111111] p-6 md:p-8 shadow-[6px_6px_0px_#FF007F] relative">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-black text-2xl md:text-3xl uppercase tracking-tight text-white flex items-center gap-2">
          <TrendingUp className="text-[#FF5D22] w-7 h-7" /> Live Counters
        </h3>
        <button
          onClick={fetchResults}
          disabled={isRefreshing}
          className="p-2 border border-white/10 hover:border-[#FF5D22] hover:text-[#FF5D22] text-zinc-400 transition-all font-mono text-xs uppercase flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="hidden md:inline">Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Metric Cards & Progress */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FF007F] p-5 text-black relative overflow-hidden shadow-[4px_4px_0px_rgba(255,255,255,0.15)]">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Users className="w-16 h-16 text-black" />
            </div>
            <div className="font-mono text-black text-[10px] uppercase font-black tracking-[0.15em]">
              Total Verified Ballots Cast
            </div>
            <div className="text-4xl md:text-5xl font-display font-black italic mt-1 tracking-tight">
              {data.total.toLocaleString()}
            </div>
            <div className="text-[10px] font-mono text-black/75 mt-3 flex items-center gap-1.5 font-bold uppercase">
              <span className="w-2 h-2 bg-black rounded-full inline-block animate-pulse" />
              Audited On-Chain &amp; IP Check • Active
            </div>
          </div>

          {/* Yes/No/Undecided Custom Progress Bars */}
          <div className="space-y-4 font-mono">
            {/* Yes Option */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-white uppercase">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#FF5D22]" /> Yes, inquiry needed
                </span>
                <span>{data.percentages.yes}% ({data.counts.yes.toLocaleString()})</span>
              </div>
              <div className="h-4 bg-black border border-white/10 p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.percentages.yes}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-[#FF5D22] to-[#FF007F]"
                />
              </div>
            </div>

            {/* No Option */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-white uppercase font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#FF007F]" /> No, oppose inquiry
                </span>
                <span>{data.percentages.no}% ({data.counts.no.toLocaleString()})</span>
              </div>
              <div className="h-4 bg-black border border-white/10 p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.percentages.no}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-[#FF007F]"
                />
              </div>
            </div>

            {/* Undecided Option */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-white uppercase font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-zinc-600" /> Undecided / Neutral
                </span>
                <span>{data.percentages.undecided}% ({data.counts.undecided.toLocaleString()})</span>
              </div>
              <div className="h-4 bg-black border border-white/10 p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.percentages.undecided}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-zinc-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Recharts Graphical Display */}
        <div className="lg:col-span-7 bg-black border border-white/10 p-4 h-64 md:h-72">
          <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.2em] mb-4 font-bold">
            Demographic Breakdown (Visualized)
          </div>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <XAxis 
                dataKey="name" 
                stroke="#6B7280" 
                fontSize={10} 
                fontFamily="var(--font-mono)" 
                tickLine={false} 
              />
              <YAxis 
                stroke="#6B7280" 
                fontSize={10} 
                fontFamily="var(--font-mono)" 
                tickLine={false} 
              />
              <Tooltip 
                cursor={{ fill: 'rgba(255, 93, 34, 0.05)' }}
                contentStyle={{ 
                  backgroundColor: '#000000', 
                  borderColor: '#333333', 
                  borderRadius: 0,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px'
                }}
              />
              <Bar dataKey="count" radius={0}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Campaign Milestone Goal tracker */}
      <div className="mt-8 border-t border-white/10 pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Award className="text-[#FF5D22] w-5 h-5 shrink-0" />
            <span className="font-display font-black text-sm uppercase tracking-wider text-white">
              Campaign Milestone: {data.milestone.target.toLocaleString()} Signatures
            </span>
          </div>
          <span className="font-mono text-xs text-zinc-400 uppercase tracking-widest font-bold">
            {data.milestone.progress}% Reached
          </span>
        </div>
        <div className="h-3 bg-black border border-white/10 p-0.5 relative">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${data.milestone.progress}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-[#FF007F] to-[#FF5D22]"
          />
        </div>
        <p className="text-zinc-500 font-mono text-[9px] uppercase mt-2.5 tracking-widest text-right font-bold">
          Last Cached: {new Date(data.lastUpdated).toLocaleTimeString()} • Updated Live
        </p>
      </div>
    </div>
  );
};
