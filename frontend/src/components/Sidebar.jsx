import React from 'react';
import {
  LayoutDashboard,
  BarChart3,
  Calendar,
  Wrench,
  Users,
  BookOpen,
  CheckCircle2,
  Activity,
  Layers,
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, counts = {} }) {
  const navItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      badge: 'Live',
    },
    {
      id: 'bookings',
      label: 'Bookings',
      icon: Calendar,
      badge: counts.totalBookings || '520+',
    },
    {
      id: 'mechanics',
      label: 'Mechanics',
      icon: Wrench,
      badge: `${counts.activeMechanics || 10} active`,
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: Users,
      badge: counts.totalCustomers || '55',
    },
  ];

  return (
    <aside className="w-full lg:w-64 glass-panel border-r border-white/10 shrink-0 p-4 flex flex-col justify-between">
      <div className="space-y-6">
        {/* Navigation Label */}
        <div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
            Main Menu
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-md shadow-blue-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-blue-500/30 text-blue-300'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick Operations Info Box */}
        <div className="hidden lg:block p-4 rounded-2xl glass-card bg-gradient-to-br from-slate-900/90 via-slate-900/40 to-blue-950/40 border border-blue-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-slate-200">System Status</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-3">
            Real-time WebSocket dispatcher active. Auto-synced across all operational channels.
          </p>
          <div className="space-y-1.5 text-[11px] font-semibold text-slate-300">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Database:</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> MongoDB Live
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">WebSocket:</span>
              <span className="text-blue-400">Socket.IO 4.6</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Environment:</span>
              <span className="text-indigo-400">Production SaaS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="hidden lg:block pt-4 border-t border-slate-800 text-center">
        <div className="text-[11px] text-slate-500 font-medium">
          Instant Mechanic Operations v1.0
        </div>
      </div>
    </aside>
  );
}
