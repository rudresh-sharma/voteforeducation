'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../lib/auth-context';
import { Shield, Lock, AlertOctagon, MessageSquare, Calendar, RefreshCw, CheckCircle, XCircle, Trash2, Edit3, Plus, ArrowRight, Loader2, LogOut } from 'lucide-react';

interface AnalyticsData {
  summary: {
    totalVotes: number;
    votesByChoice: { yes: number; no: number; undecided: number };
    storyCounts: { pending: number; approved: number; rejected: number };
    abuseIndex: number;
    totalFingerprintDuplicates: number;
    totalIpDuplicates: number;
  };
  trends: Array<{ day: string; count: number }>;
  anomalies: {
    duplicateFingerprints: Array<{ deviceFingerprint: string; voteCount: number }>;
    duplicateIps: Array<{ ipHash: string; voteCount: number }>;
    hourlySpikes: Array<{ hour: string; count: number }>;
  };
}

interface AdminStory {
  id: number;
  name: string | null;
  story: string;
  isAnonymous: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface AdminEvent {
  id: number;
  title: string;
  date: string;
  description: string;
  sourceLink: string | null;
  tags: string | null;
}

export const AdminPanel: React.FC = () => {
  const { user, token: authToken, isAdmin: authIsAdmin, signOut } = useAuth();
  
  // Access control
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Nav
  const [activeTab, setActiveTab] = useState<'analytics' | 'stories' | 'timeline'>('analytics');

  // Backend state
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [stories, setStories] = useState<AdminStory[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  
  // Refresh toggles
  const [loading, setLoading] = useState(false);

  // Form states for Timeline Create/Edit
  const [editingEventId, setEditingEventId] = useState<number | null>(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    date: '',
    description: '',
    sourceLink: '',
    tags: '',
  });

  // Form states for Story Editing
  const [editingStoryId, setEditingStoryId] = useState<number | null>(null);
  const [editingStoryContent, setEditingStoryContent] = useState('');
  const [editingStoryName, setEditingStoryName] = useState('');

  // Hydrate admin session from localStorage if present
  useEffect(() => {
    const timer = setTimeout(() => {
      const savedToken = localStorage.getItem('civic_admin_token');
      if (savedToken) {
        setAdminToken(savedToken);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const getHeaders = () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (adminToken) {
      headers['x-admin-password'] = adminToken;
    }
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      localStorage.setItem('civic_admin_token', data.token);
      setAdminToken(data.token);
      setPasswordInput('');
    } catch (err: any) {
      setLoginError(err.message || 'Incorrect administration password.');
    } finally {
      setLoginLoading(false);
    }
  };

  // Fetch admin resources
  const fetchAnalytics = async () => {
    if (!adminToken && !authIsAdmin) return;
    try {
      const res = await fetch('/api/admin/analytics', { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.error("Error loading analytics:", err);
    }
  };

  const fetchStories = async () => {
    if (!adminToken && !authIsAdmin) return;
    try {
      const res = await fetch('/api/admin/stories', { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setStories(data);
      }
    } catch (err) {
      console.error("Error loading admin stories:", err);
    }
  };

  const fetchTimeline = async () => {
    if (!adminToken && !authIsAdmin) return;
    try {
      const res = await fetch('/api/timeline'); // Public API can read timeline
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (err) {
      console.error("Error loading admin timeline:", err);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([fetchAnalytics(), fetchStories(), fetchTimeline()]);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (adminToken || authIsAdmin) {
        loadAllData();
      }
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminToken, authIsAdmin, authToken]);

  const handleLogout = () => {
    localStorage.removeItem('civic_admin_token');
    setAdminToken(null);
    if (user) {
      signOut();
    }
  };

  // Moderation Handlers
  const handleStoryModerate = async (storyId: number, action: 'approve' | 'reject' | 'delete') => {
    try {
      const res = await fetch('/api/admin/stories', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ action, storyId })
      });
      if (res.ok) {
        // Optimistic state update
        if (action === 'delete') {
          setStories(stories.filter(s => s.id !== storyId));
        } else {
          setStories(stories.map(s => s.id === storyId ? { ...s, status: action === 'approve' ? 'approved' : 'rejected' as any } : s));
        }
        fetchAnalytics(); // refresh stats counts
      }
    } catch (err) {
      console.error("Moderation action failed:", err);
    }
  };

  const handleStoryEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStoryId) return;

    try {
      const res = await fetch('/api/admin/stories', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ 
          action: 'edit', 
          storyId: editingStoryId, 
          storyContent: editingStoryContent,
          storyName: editingStoryName 
        })
      });
      if (res.ok) {
        setStories(stories.map(s => s.id === editingStoryId ? { ...s, story: editingStoryContent, name: editingStoryName || null } : s));
        setEditingStoryId(null);
        setEditingStoryContent('');
        setEditingStoryName('');
      }
    } catch (err) {
      console.error("Failed to edit story:", err);
    }
  };

  // Timeline Event Handlers
  const handleEventFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const action = editingEventId ? 'edit' : 'create';

    try {
      const res = await fetch('/api/admin/timeline', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          action,
          eventId: editingEventId,
          ...eventForm
        })
      });

      const data = await res.json();
      if (res.ok) {
        setEventForm({ title: '', date: '', description: '', sourceLink: '', tags: '' });
        setEditingEventId(null);
        fetchTimeline();
      } else {
        alert(data.message || "Failed to save timeline event.");
      }
    } catch (err) {
      console.error("Failed to submit timeline event:", err);
    }
  };

  const handleEventDelete = async (eventId: number) => {
    if (!confirm("Are you sure you want to delete this incident from the timeline?")) return;
    try {
      const res = await fetch('/api/admin/timeline', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ action: 'delete', eventId })
      });
      if (res.ok) {
        setEvents(events.filter(e => e.id !== eventId));
      }
    } catch (err) {
      console.error("Failed to delete event:", err);
    }
  };

  const handleEventEditStart = (ev: AdminEvent) => {
    setEditingEventId(ev.id);
    setEventForm({
      title: ev.title,
      date: ev.date,
      description: ev.description,
      sourceLink: ev.sourceLink || '',
      tags: ev.tags || '',
    });
  };

  // Access check
  const hasAccess = !!adminToken || authIsAdmin;

  if (!hasAccess) {
    return (
      <div className="max-w-md mx-auto border border-white/10 bg-[#111111] p-6 md:p-8 shadow-[6px_6px_0px_#FF007F] space-y-6">
        <div className="flex items-center gap-2 text-[#FF5D22]">
          <Shield className="w-8 h-8 shrink-0" />
          <h3 className="font-display font-black text-2xl uppercase tracking-tight text-white">
            Access Gate
          </h3>
        </div>
        
        <p className="text-[11px] text-zinc-400 font-mono leading-relaxed uppercase">
          This panel is password-protected. Enter credentials to manage campaign stories, verify database voting anomalies, and edit timeline events.
        </p>

        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-500 font-bold">
              Admin Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-600" />
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="•••••••••••••"
                className="w-full bg-black border border-white/10 py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-[#FF5D22] font-mono"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loginLoading}
            className="w-full py-3 bg-[#FF5D22] text-black font-display font-black text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-all hover:shadow-[4px_4px_0px_#FF007F] active:translate-y-[1px] flex items-center justify-center gap-1.5"
          >
            {loginLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Unlock Panel <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {loginError && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 text-[10px] font-mono uppercase tracking-wider font-bold">
              {loginError}
            </div>
          )}

          <div className="border-t border-zinc-900 pt-4 text-[10px] text-zinc-600 font-mono">
            Default Password: <code className="text-zinc-500 font-bold bg-zinc-950 px-1">civic-admin-2026</code>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="text-[#FF5D22] w-6 h-6" />
            <h3 className="font-display font-black text-2xl md:text-3xl uppercase tracking-tight text-white">
              Campaign Administration Panel
            </h3>
          </div>
          <p className="text-xs text-zinc-400 font-mono uppercase mt-1">
            Role: {authIsAdmin ? 'Verified superadmin' : 'Password Access'} • Session active
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadAllData}
            disabled={loading}
            className="p-2 border border-zinc-800 hover:border-[#FF5D22] text-zinc-400 hover:text-white transition-colors"
            title="Refresh database"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-zinc-900 border border-zinc-700 hover:bg-red-600 hover:border-white text-xs font-mono uppercase font-bold text-white flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Log Out
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b-2 border-zinc-800">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`py-3 px-6 font-display font-black text-sm uppercase tracking-wider border-b-2 transition-colors ${
            activeTab === 'analytics'
              ? 'border-[#FF5D22] text-[#FF5D22] bg-[#FF5D22]/5'
              : 'border-transparent text-zinc-500 hover:text-white'
          }`}
        >
          Anomalies &amp; Abuse
        </button>
        <button
          onClick={() => setActiveTab('stories')}
          className={`py-3 px-6 font-display font-black text-sm uppercase tracking-wider border-b-2 transition-colors ${
            activeTab === 'stories'
              ? 'border-[#FF5D22] text-[#FF5D22] bg-[#FF5D22]/5'
              : 'border-transparent text-zinc-500 hover:text-white'
          }`}
        >
          Stories Review ({stories.filter(s => s.status === 'pending').length} Pending)
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`py-3 px-6 font-display font-black text-sm uppercase tracking-wider border-b-2 transition-colors ${
            activeTab === 'timeline'
              ? 'border-[#FF5D22] text-[#FF5D22] bg-[#FF5D22]/5'
              : 'border-transparent text-zinc-500 hover:text-white'
          }`}
        >
          Timeline Incidents
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {loading && !analytics ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-[#FF5D22]" />
          </div>
        ) : (
          <>
            {/* 1. Analytics & Abuse */}
            {activeTab === 'analytics' && analytics && (
              <div className="space-y-8 animate-fade-in">
                {/* Stats cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-zinc-950 border border-zinc-800 p-5">
                    <span className="font-mono text-xs text-zinc-500 uppercase">Registered Votes</span>
                    <h4 className="text-3xl font-display font-black text-white mt-1">
                      {analytics.summary.totalVotes.toLocaleString()}
                    </h4>
                  </div>
                  <div className="bg-zinc-950 border border-zinc-800 p-5">
                    <span className="font-mono text-xs text-zinc-500 uppercase">Yes Votes</span>
                    <h4 className="text-3xl font-display font-black text-green-500 mt-1">
                      {analytics.summary.votesByChoice.yes.toLocaleString()}
                    </h4>
                  </div>
                  <div className="bg-zinc-950 border border-zinc-800 p-5">
                    <span className="font-mono text-xs text-zinc-500 uppercase">Story Testimonies</span>
                    <h4 className="text-3xl font-display font-black text-pink-500 mt-1">
                      {stories.length}
                    </h4>
                  </div>
                  <div className={`border p-5 ${
                    analytics.summary.abuseIndex > 20 
                      ? 'bg-red-950/20 border-red-500 text-red-400' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}>
                    <span className="font-mono text-xs uppercase text-zinc-500">Ballot Abuse Index</span>
                    <h4 className="text-3xl font-display font-black mt-1">
                      {analytics.summary.abuseIndex}%
                    </h4>
                    <span className="text-[10px] font-mono block mt-1 uppercase">
                      {analytics.summary.abuseIndex > 20 ? '• CRITICAL RE-VOTE SPIKES DETECTED' : '• System Clean &amp; Validated'}
                    </span>
                  </div>
                </div>

                {/* Anomalies Tracking Details */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Fingerprint duplication list */}
                  <div className="bg-zinc-950 border border-zinc-800 p-5 space-y-4">
                    <div className="flex items-center gap-2 text-[#FF5D22] font-display font-black text-lg uppercase">
                      <AlertOctagon className="w-5 h-5" /> Fingerprint Duplication Anomalies
                    </div>
                    <p className="text-xs text-zinc-500 font-mono leading-relaxed">
                      Browsers attempting multiple votes (indicates user closing/reopening tabs or session forging).
                    </p>

                    {analytics.anomalies.duplicateFingerprints.length === 0 ? (
                      <div className="p-4 bg-zinc-900 border border-zinc-800 text-center font-mono text-zinc-600 text-xs">
                        NO DUPLICATE FINGERPRINTS FOUND
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left font-mono text-xs">
                          <thead>
                            <tr className="border-b border-zinc-800 text-zinc-500">
                              <th className="pb-2">FINGERPRINT ID</th>
                              <th className="pb-2 text-right">BLOCKED EFFORTS</th>
                            </tr>
                          </thead>
                          <tbody>
                            {analytics.anomalies.duplicateFingerprints.map((item, index) => (
                              <tr key={index} className="border-b border-zinc-900 hover:bg-zinc-900/40">
                                <td className="py-2.5 text-zinc-400 truncate max-w-[200px]">{item.deviceFingerprint}</td>
                                <td className="py-2.5 text-right text-red-400 font-bold">{item.voteCount} times</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* IP Hash duplication list */}
                  <div className="bg-zinc-950 border border-zinc-800 p-5 space-y-4">
                    <div className="flex items-center gap-2 text-[#FF5D22] font-display font-black text-lg uppercase">
                      <AlertOctagon className="w-5 h-5" /> IP Hash Duplication Anomalies
                    </div>
                    <p className="text-xs text-zinc-500 font-mono leading-relaxed">
                      Multiple distinct browsers using same internet network (potential school WiFi, proxy, or bot click farms).
                    </p>

                    {analytics.anomalies.duplicateIps.length === 0 ? (
                      <div className="p-4 bg-zinc-900 border border-zinc-800 text-center font-mono text-zinc-600 text-xs">
                        NO DUPLICATE IP HASHES FOUND
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left font-mono text-xs">
                          <thead>
                            <tr className="border-b border-zinc-800 text-zinc-500">
                              <th className="pb-2">SALTED IP HASH</th>
                              <th className="pb-2 text-right">TOTAL CASTS</th>
                            </tr>
                          </thead>
                          <tbody>
                            {analytics.anomalies.duplicateIps.map((item, index) => (
                              <tr key={index} className="border-b border-zinc-900 hover:bg-zinc-900/40">
                                <td className="py-2.5 text-zinc-400 truncate max-w-[200px]">{item.ipHash}</td>
                                <td className="py-2.5 text-right text-[#FF5D22] font-bold">{item.voteCount} times</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bot hourly spike tracking table */}
                <div className="bg-zinc-950 border border-zinc-800 p-5 space-y-4">
                  <h4 className="font-display font-black text-lg uppercase text-white">
                    Peak Velocity Spike Monitoring (Traffic Spikes)
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono text-xs">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-500">
                          <th className="pb-2">HOUR BLOCK</th>
                          <th className="pb-2">VELOCITY (VOTES/HR)</th>
                          <th className="pb-2 text-right">STATUS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.anomalies.hourlySpikes.map((item, index) => (
                          <tr key={index} className="border-b border-zinc-900 hover:bg-zinc-900/40">
                            <td className="py-2">{item.hour}</td>
                            <td className="py-2 font-bold text-white">{item.count} votes</td>
                            <td className="py-2 text-right">
                              {item.count > 500 ? (
                                <span className="text-red-400 bg-red-400/10 px-2 py-0.5 font-bold uppercase text-[9px]">SUSPICIOUS OUTBURST</span>
                              ) : (
                                <span className="text-green-400 bg-green-400/10 px-2 py-0.5 uppercase text-[9px]">ORGANIC LIMIT</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Story Moderation */}
            {activeTab === 'stories' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-black text-xl uppercase text-white">
                    Citizen Testimonial Submissions ({stories.length})
                  </h4>
                </div>

                {stories.length === 0 ? (
                  <div className="p-12 border-2 border-zinc-800 border-dashed text-center font-mono text-zinc-500 text-xs uppercase">
                    No submitted stories found in the database.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stories.map((story) => (
                      <div 
                        key={story.id} 
                        className={`border-2 p-5 bg-zinc-950 flex flex-col md:flex-row justify-between gap-6 transition-colors ${
                          story.status === 'pending' ? 'border-[#FF5D22]' : 
                          story.status === 'approved' ? 'border-zinc-800' : 'border-red-950'
                        }`}
                      >
                        {/* Story details */}
                        <div className="space-y-3 max-w-2xl flex-1">
                          <div className="flex items-center gap-3 font-mono text-xs">
                            <span className="text-[#FF5D22] font-bold">
                              {story.isAnonymous ? 'ANONYMOUS STUDENT' : (story.name || 'Anonymous citizen')}
                            </span>
                            <span className="text-zinc-600">
                              {new Date(story.createdAt).toLocaleString()}
                            </span>
                            <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-bold ${
                              story.status === 'pending' ? 'bg-[#FF5D22]/20 text-[#FF5D22]' :
                              story.status === 'approved' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                            }`}>
                              {story.status}
                            </span>
                          </div>

                          {editingStoryId === story.id ? (
                            <form onSubmit={handleStoryEditSubmit} className="space-y-3">
                              <div className="space-y-1.5">
                                <label className="text-[10px] text-zinc-500 font-mono uppercase">Name</label>
                                <input
                                  type="text"
                                  value={editingStoryName}
                                  onChange={(e) => setEditingStoryName(e.target.value)}
                                  className="w-full bg-black border border-zinc-800 p-2 text-xs text-white focus:outline-none focus:border-[#FF5D22]"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-[10px] text-zinc-500 font-mono uppercase">Story Testimonial</label>
                                <textarea
                                  value={editingStoryContent}
                                  onChange={(e) => setEditingStoryContent(e.target.value)}
                                  rows={4}
                                  className="w-full bg-black border border-zinc-800 p-2 text-xs text-white focus:outline-none focus:border-[#FF5D22]"
                                />
                              </div>
                              <div className="flex gap-2">
                                <button type="submit" className="px-3 py-1 bg-green-600 text-white font-mono text-xs font-bold uppercase hover:bg-green-700">Save</button>
                                <button type="button" onClick={() => setEditingStoryId(null)} className="px-3 py-1 bg-zinc-800 text-zinc-400 font-mono text-xs font-bold uppercase hover:bg-zinc-700">Cancel</button>
                              </div>
                            </form>
                          ) : (
                            <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                              &ldquo;{story.story}&rdquo;
                            </p>
                          )}
                        </div>

                        {/* Story moderation buttons */}
                        {editingStoryId !== story.id && (
                          <div className="flex flex-row md:flex-col items-center justify-end gap-2.5 shrink-0">
                            {story.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleStoryModerate(story.id, 'approve')}
                                  className="p-2 bg-green-600 hover:bg-green-500 text-white rounded-sm"
                                  title="Approve Testimonial"
                                >
                                  <CheckCircle className="w-5 h-5" />
                                </button>
                                <button
                                  onClick={() => handleStoryModerate(story.id, 'reject')}
                                  className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-sm"
                                  title="Reject Testimonial"
                                >
                                  <XCircle className="w-5 h-5" />
                                </button>
                              </>
                            )}

                            {story.status === 'approved' && (
                              <button
                                onClick={() => handleStoryModerate(story.id, 'reject')}
                                className="px-2 py-1 border border-red-500/50 text-red-400 hover:bg-red-500 hover:text-white font-mono text-[10px] uppercase font-bold"
                              >
                                Revoke Approval
                              </button>
                            )}

                            {story.status === 'rejected' && (
                              <button
                                onClick={() => handleStoryModerate(story.id, 'approve')}
                                className="px-2 py-1 border border-green-500/50 text-green-400 hover:bg-green-500 hover:text-white font-mono text-[10px] uppercase font-bold"
                              >
                                Approve story
                              </button>
                            )}

                            <div className="flex gap-2 mt-2 md:mt-0">
                              <button
                                onClick={() => {
                                  setEditingStoryId(story.id);
                                  setEditingStoryContent(story.story);
                                  setEditingStoryName(story.name || '');
                                }}
                                className="p-2 border border-zinc-800 hover:border-[#FF5D22] text-zinc-400 hover:text-[#FF5D22] rounded-sm"
                                title="Edit text"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Delete story forever?")) {
                                    handleStoryModerate(story.id, 'delete');
                                  }
                                }}
                                className="p-2 border border-zinc-800 hover:border-red-500 text-zinc-400 hover:text-red-500 rounded-sm"
                                title="Delete testimonial"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. Timeline Management */}
            {activeTab === 'timeline' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
                {/* Form to Create/Edit */}
                <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 p-5 space-y-4">
                  <h4 className="font-display font-black text-lg uppercase text-white flex items-center gap-1.5">
                    <Plus className="text-[#FF5D22] w-5 h-5" /> 
                    {editingEventId ? 'Edit Incident' : 'Add Incident Event'}
                  </h4>

                  <form onSubmit={handleEventFormSubmit} className="space-y-4 font-mono text-xs">
                    <div className="space-y-1">
                      <label className="text-zinc-400 uppercase tracking-wide">Incident Title</label>
                      <input
                        type="text"
                        value={eventForm.title}
                        onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                        placeholder="E.g. chemistry paper leaks confirmed"
                        className="w-full bg-black border border-zinc-800 p-2 text-white focus:outline-none focus:border-[#FF5D22]"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-zinc-400 uppercase tracking-wide">Date / Timeline Node</label>
                      <input
                        type="text"
                        value={eventForm.date}
                        onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                        placeholder="E.g. 2026-06-02 or June 2nd, 2026"
                        className="w-full bg-black border border-zinc-800 p-2 text-white focus:outline-none focus:border-[#FF5D22]"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-zinc-400 uppercase tracking-wide">Incident Description</label>
                      <textarea
                        value={eventForm.description}
                        onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                        placeholder="Detailed leak confirmation, leaks vectors, and consequences."
                        rows={4}
                        className="w-full bg-black border border-zinc-800 p-2 text-white focus:outline-none focus:border-[#FF5D22] resize-none"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-zinc-400 uppercase tracking-wide">Verification URL (Optional)</label>
                      <input
                        type="url"
                        value={eventForm.sourceLink}
                        onChange={(e) => setEventForm({ ...eventForm, sourceLink: e.target.value })}
                        placeholder="https://example.com/verify-leak"
                        className="w-full bg-black border border-zinc-800 p-2 text-white focus:outline-none focus:border-[#FF5D22]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-zinc-400 uppercase tracking-wide">Tags (Comma-separated)</label>
                      <input
                        type="text"
                        value={eventForm.tags}
                        onChange={(e) => setEventForm({ ...eventForm, tags: e.target.value })}
                        placeholder="Leaks, National, Postponed"
                        className="w-full bg-black border border-zinc-800 p-2 text-white focus:outline-none focus:border-[#FF5D22]"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#FF5D22] text-black hover:bg-white uppercase font-black tracking-wider transition-colors"
                      >
                        {editingEventId ? 'Update Incident' : 'Publish Incident'}
                      </button>
                      {editingEventId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEventId(null);
                            setEventForm({ title: '', date: '', description: '', sourceLink: '', tags: '' });
                          }}
                          className="px-4 py-2 bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white uppercase font-bold tracking-wider transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* List and Actions */}
                <div className="lg:col-span-7 bg-zinc-950 border border-zinc-800 p-5 space-y-4">
                  <h4 className="font-display font-black text-lg uppercase text-white">
                    Documented Timeline Events ({events.length})
                  </h4>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {events.map((ev) => (
                      <div key={ev.id} className="border border-zinc-800 bg-black p-4 flex justify-between items-start gap-4">
                        <div className="space-y-1.5 flex-1">
                          <span className="font-mono text-xs text-[#FF5D22] font-bold block">{ev.date}</span>
                          <h5 className="font-display font-black text-white uppercase text-sm">{ev.title}</h5>
                          <p className="text-zinc-500 text-xs leading-relaxed max-w-md font-sans">{ev.description}</p>
                          {ev.tags && (
                            <div className="flex gap-1.5 flex-wrap pt-1">
                              {ev.tags.split(',').map((tag, tIdx) => (
                                <span key={tIdx} className="bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono text-[9px] uppercase px-1.5 py-0.5">
                                  {tag.trim()}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEventEditStart(ev)}
                            className="p-1.5 border border-zinc-800 hover:border-[#FF5D22] text-zinc-400 hover:text-white"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleEventDelete(ev.id)}
                            className="p-1.5 border border-zinc-800 hover:border-red-500 text-zinc-400 hover:text-white"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
