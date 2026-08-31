import React from 'react';
import {
  Wrench,
  Wifi,
  WifiOff,
  Sun,
  Moon,
  Bell,
  User,
  ExternalLink,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export default function Header({
  isDark,
  setIsDark,
  isConnected,
  user,
  onOpenLogin,
  onLogout,
  onSimulateEvent,
  activeTab,
  setActiveTab,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 glass-panel px-4 lg:px-8 py-3.5 flex items-center justify-between transition-all">
      {/* Brand & Connection Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Wrench className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                INSTANT MECHANIC
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
                LIVE OPS
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Vehicle Service Operations Control Center
            </p>
          </div>
        </div>

        {/* Real-time Connection Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800/80 border border-slate-700/80">
          {isConnected ? (
            <>
              <span className="status-dot status-dot-active"></span>
              <span className="text-emerald-400 flex items-center gap-1.5">
                <Wifi className="h-3.5 w-3.5" /> WebSocket Live
              </span>
            </>
          ) : (
            <>
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping"></span>
              <span className="text-amber-400 flex items-center gap-1.5">
                <WifiOff className="h-3.5 w-3.5" /> Connecting...
              </span>
            </>
          )}
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3">
        {/* Quick Event Simulation Trigger */}
        <button
          onClick={onSimulateEvent}
          title="Simulate a real-time WebSocket status event"
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Zap className="h-3.5 w-3.5 text-amber-400 fill-amber-400 animate-bounce" />
          Simulate Live Event
        </button>

        {/* API Docs Button */}
        <a
          href="http://localhost:5000/api/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium transition-all"
        >
          <ExternalLink className="h-3.5 w-3.5" /> Swagger Docs
        </a>

        {/* Theme Toggle */}
        <button
          onClick={() => setIsDark(!isDark)}
          className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/80 transition-all"
          title="Toggle Light / Dark Mode"
        >
          {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-400" />}
        </button>

        {/* User Auth Section */}
        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-700/80">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-slate-100">{user.name}</div>
              <div className="text-[10px] text-blue-400 font-semibold capitalize flex items-center justify-end gap-1">
                <ShieldCheck className="h-3 w-3" /> {user.role}
              </div>
            </div>
            <button
              onClick={onLogout}
              className="px-3 py-1.5 text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg transition-all"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02]"
          >
            <User className="h-3.5 w-3.5" /> Sign In
          </button>
        )}
      </div>
    </header>
  );
}
