import React from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Wrench,
  Users,
  ArrowUpRight,
  Zap,
  Activity,
  Car,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';

export default function Overview({
  stats,
  recentBookings,
  liveEvents,
  onSelectBooking,
  setActiveTab,
  onOpenNewBooking,
}) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const statCards = [
    {
      title: 'Total Bookings',
      value: stats?.bookings?.total || 0,
      subtext: `${stats?.bookings?.today || 0} scheduled today`,
      icon: Calendar,
      color: 'from-blue-500 to-indigo-600',
      textColor: 'text-blue-400',
      badge: '+12.4%',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.revenue?.total),
      subtext: `${formatCurrency(stats?.revenue?.monthly)} this month`,
      icon: DollarSign,
      color: 'from-emerald-500 to-teal-600',
      textColor: 'text-emerald-400',
      badge: '+18.2%',
    },
    {
      title: 'Completed Jobs',
      value: stats?.bookings?.completed || 0,
      subtext: 'Successfully serviced',
      icon: CheckCircle2,
      color: 'from-emerald-600 to-green-600',
      textColor: 'text-emerald-400',
      badge: '94.2% rate',
    },
    {
      title: 'Active Bookings',
      value: stats?.bookings?.active || 0,
      subtext: `${stats?.bookings?.inProgress || 0} in progress, ${stats?.bookings?.onTheWay || 0} en route`,
      icon: Activity,
      color: 'from-purple-500 to-indigo-600',
      textColor: 'text-purple-400',
      badge: 'Live',
    },
    {
      title: 'Pending Dispatch',
      value: stats?.bookings?.pending || 0,
      subtext: 'Awaiting mechanic assignment',
      icon: Clock,
      color: stats?.bookings?.pending > 0 ? 'from-amber-500 to-orange-600' : 'from-slate-600 to-slate-700',
      textColor: stats?.bookings?.pending > 0 ? 'text-amber-400' : 'text-slate-400',
      badge: stats?.bookings?.pending > 0 ? 'Needs Action' : 'Clear',
      urgent: stats?.bookings?.pending > 0,
    },
    {
      title: 'Available Mechanics',
      value: `${stats?.mechanics?.available || 0} / ${stats?.mechanics?.total || 0}`,
      subtext: `${stats?.mechanics?.busy || 0} currently busy on jobs`,
      icon: Wrench,
      color: 'from-cyan-500 to-blue-600',
      textColor: 'text-cyan-400',
      badge: 'On Duty',
    },
    {
      title: 'Total Customers',
      value: stats?.customers?.total || 0,
      subtext: `+${stats?.customers?.newThisMonth || 0} new this month`,
      icon: Users,
      color: 'from-blue-600 to-purple-600',
      textColor: 'text-blue-400',
      badge: 'Active Base',
    },
    {
      title: 'Cancelled Jobs',
      value: stats?.bookings?.cancelled || 0,
      subtext: 'Low cancellation rate',
      icon: AlertCircle,
      color: 'from-rose-500 to-pink-600',
      textColor: 'text-rose-400',
      badge: '4.1%',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-6 rounded-2xl bg-gradient-to-r from-slate-900/90 via-blue-950/40 to-slate-900/90">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Live Operations Control Panel
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time monitoring of fleet mechanics, customer requests, and service dispatches.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('bookings')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-2"
          >
            <Calendar className="h-4 w-4 text-blue-400" /> View All Bookings
          </button>
          <button
            onClick={onOpenNewBooking}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2"
          >
            <Zap className="h-4 w-4 text-amber-300 fill-amber-300" /> Dispatch New Service
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`glass-card p-5 rounded-2xl relative overflow-hidden transition-all duration-200 hover:-translate-y-1 ${
                card.urgent ? 'ring-2 ring-amber-500/50 shadow-lg shadow-amber-500/10' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {card.title}
                  </span>
                  <div className="text-2xl font-black text-white mt-1 tracking-tight">
                    {card.value}
                  </div>
                </div>
                <div
                  className={`h-11 w-11 rounded-xl bg-gradient-to-tr ${card.color} flex items-center justify-center shadow-md`}
                >
                  <Icon className="h-5.5 w-5.5 text-white" />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium text-[11px] truncate max-w-[150px]">
                  {card.subtext}
                </span>
                <span
                  className={`font-bold text-[10px] px-2 py-0.5 rounded-md ${
                    card.urgent
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {card.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Recent Bookings & Live Event Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings Table (2 Columns) */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-400" />
              <h3 className="font-bold text-base text-white">Recent Service Requests</h3>
            </div>
            <button
              onClick={() => setActiveTab('bookings')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              View Full Table <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-3">Booking ID</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Vehicle</th>
                  <th className="py-3 px-3">Service</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentBookings && recentBookings.length > 0 ? (
                  recentBookings.map((b) => (
                    <tr
                      key={b._id}
                      onClick={() => onSelectBooking(b._id)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-3 font-mono font-bold text-blue-400">
                        {b.bookingId}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-200">
                        {b.customer?.name || 'Customer'}
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Car className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            {b.vehicle?.make} {b.vehicle?.model}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300 font-medium">{b.service}</td>
                      <td className="py-3 px-3">
                        <span className={`badge badge-${b.status}`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                          {b.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-black text-emerald-400">
                        ${b.amount}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Loading recent service requests...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live WebSocket Event Feed (1 Column) */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="status-dot status-dot-active"></span>
                <h3 className="font-bold text-base text-white">Live Event Ticker</h3>
              </div>
              <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                Real-Time
              </span>
            </div>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {liveEvents && liveEvents.length > 0 ? (
                liveEvents.map((evt, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-900/60 border border-white/5 space-y-1 animate-fadeIn"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-blue-400">{evt.bookingId}</span>
                      <span className="text-slate-500">{evt.time}</span>
                    </div>
                    <div className="text-xs text-slate-200 font-medium">
                      Status updated from{' '}
                      <span className="text-slate-400 font-semibold">{evt.oldStatus}</span> to{' '}
                      <span className={`badge badge-${evt.newStatus}`}>{evt.newStatus}</span>
                    </div>
                    {evt.mechanicName && (
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Wrench className="h-3 w-3 text-indigo-400" /> Mechanic: {evt.mechanicName}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-slate-400 text-xs bg-slate-900/40 rounded-xl border border-white/5">
                  <Activity className="h-6 w-6 text-slate-500 mx-auto mb-2 animate-spin" />
                  Listening for real-time WebSocket dispatches... Click "Simulate Live Event" above to test!
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 text-center">
            <button
              onClick={() => setActiveTab('analytics')}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center justify-center gap-2"
            >
              Explore Performance Analytics <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
