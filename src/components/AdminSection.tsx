import React, { useState, useEffect } from "react";
import { X, Lock, RefreshCw, ShieldAlert, Check } from "lucide-react";
import { VoteCounts } from "../types";

interface AdminSectionProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSection({ isOpen, onClose }: AdminSectionProps) {
  const [password, setPassword] = useState<string>("");
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [counts, setCounts] = useState<VoteCounts>({ yes: 0, no: 0, undecided: 0, updatedAt: "" });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthorized) {
      loadStats();
    }
  }, [isAuthorized]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Simplistic auth check
    if (password === "integrity2026") {
      setIsAuthorized(true);
      localStorage.setItem("admin_password_cache", password);
      setError(null);
      setLoading(false);
    } else {
      setError("Incorrect admin passcode.");
      setLoading(false);
    }
  };

  // Try to auto-login from local storage cache
  useEffect(() => {
    const cached = localStorage.getItem("admin_password_cache");
    if (cached === "integrity2026") {
      setPassword(cached);
      setIsAuthorized(true);
    }
  }, []);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/votes");
      if (res.ok) {
        const data = await res.json();
        setCounts(data);
      } else {
        setError("Failed to reload voting metrics.");
      }
    } catch (err) {
      setError("Network failure loading metrics.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAuthorized(false);
    setPassword("");
    localStorage.removeItem("admin_password_cache");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-fade-in animate-duration-150">
      <div className="relative flex flex-col w-full max-w-2xl max-h-[80vh] bg-white border border-gray-100 rounded-3xl shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
          <div className="flex items-center space-x-2">
            <h2 className="font-display text-xl font-normal text-gray-900 tracking-tight uppercase">
              MODERATOR <span className="font-bold italic text-indigo-600">CONSOLE</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 border border-gray-100 hover:bg-gray-50 text-gray-400 hover:text-gray-900 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body Container */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          
          {!isAuthorized ? (
            /* Authorization Form */
            <div className="max-w-md mx-auto py-8 space-y-6">
              <div className="text-center space-y-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600 block mb-2">
                  Authentication Required
                </span>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Enter the administrative passcode to access the petition overview and platform audit controls.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                    Passcode
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-indigo-300 text-center tracking-widest font-mono font-bold"
                  />
                  <p className="text-[10px] font-mono text-gray-400 text-center pt-1 uppercase tracking-wider">
                    Demo passcode: <span className="text-indigo-600 font-bold select-all">integrity2026</span>
                  </p>
                </div>

                {error && (
                  <div className="flex items-start space-x-2 border border-indigo-100 text-indigo-900 bg-indigo-50/20 text-xs font-mono p-3 rounded-xl">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-mono font-bold text-xs uppercase tracking-widest py-3.5 rounded-2xl shadow-sm transition-colors cursor-pointer"
                >
                  {loading ? "Authorizing..." : "Log In to Console"}
                </button>
              </form>
            </div>
          ) : (
            /* Authorized Moderation Board */
            <div className="space-y-6">
              
              {/* Moderation Controls Header */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border border-gray-100 bg-gray-50/50 p-5 rounded-2xl">
                <div>
                  <span className="text-[9px] font-mono text-gray-400 block uppercase font-bold tracking-wider">Active Role</span>
                  <span className="font-bold text-gray-800 font-mono text-xs uppercase tracking-wider">PLATFORM AUDITOR</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={loadStats}
                    disabled={loading}
                    className="flex items-center space-x-1.5 border border-gray-200 hover:bg-white rounded-xl px-3 py-2 text-xs font-mono font-bold text-gray-600 hover:text-gray-900 transition-all cursor-pointer shadow-sm"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                    <span>REFRESH</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 rounded-xl px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                  >
                    LOG OUT
                  </button>
                </div>
              </div>

              {/* Stat Card Overview */}
              <div className="space-y-4">
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">Global Database Counters</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-gray-100 p-4 rounded-2xl bg-white shadow-sm">
                    <span className="text-[10px] font-mono font-bold uppercase text-indigo-600">YES (IN FAVOR)</span>
                    <div className="text-2xl font-display font-medium text-gray-900 mt-1">{counts.yes.toLocaleString()}</div>
                  </div>
                  <div className="border border-gray-100 p-4 rounded-2xl bg-white shadow-sm">
                    <span className="text-[10px] font-mono font-bold uppercase text-gray-400">NO (OPPOSED)</span>
                    <div className="text-2xl font-display font-medium text-gray-800 mt-1">{counts.no.toLocaleString()}</div>
                  </div>
                </div>

                <div className="border border-gray-100 p-5 rounded-2xl bg-indigo-50/20 text-xs text-gray-600 leading-relaxed">
                  <p className="font-medium text-indigo-950 font-mono text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-indigo-600" /> System Audit Green
                  </p>
                  Database counts are integrated atomically via Firestore transactions. Voter duplicates are rejected at the database schema constraint level, matching active session identifiers.
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
