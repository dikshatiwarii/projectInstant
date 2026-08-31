import React, { useEffect, useState, useCallback } from 'react';
import {
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  DollarSign,
  Wrench,
  UserPlus,
  TrendingUp,
  Activity,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { BookingDetailModal } from '../components/BookingDetailModal';
import { api } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [timeSeries, setTimeSeries] = useState([]);
  const [statusBreakdown, setStatusBreakdown] = useState([]);
  const { socket } = useSocket();

  const fetchDashboardData = useCallback(async () => {
    try {
      setError('');
      const [resStats, resTime, resStatus] = await Promise.all([
        api.getDashboardStats(),
        api.getBookingsOverTime('7d'),
        api.getBookingStatusBreakdown(),
      ]);

      if (resStats.success) setStats(resStats.data);
      if (resTime.success) setTimeSeries(resTime.data);
      if (resStatus.success) setStatusBreakdown(resStatus.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch operations data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();

    // Listen for WebSocket updates
    if (socket) {
      const handleRefresh = () => {
        fetchDashboardData();
      };
      socket.on('dashboard:refresh', handleRefresh);
      socket.on('booking:statusChanged', handleRefresh);

      return () => {
        socket.off('dashboard:refresh', handleRefresh);
        socket.off('booking:statusChanged', handleRefresh);
      };
    }
  }, [fetchDashboardData, socket]);

  const COLORS = ['#10b981', '#3b82f6', '#6366f1', '#8b5cf6', '#f59e0b', '#ef4444'];

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-32 bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center gap-3">
          <ShieldAlert className="w-6 h-6" />
          <div>
            <h3 className="font-bold text-sm">Failed to connect to Operations Engine</h3>
            <p className="text-xs text-rose-400/80 mt-1">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="mt-3 px-3 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-semibold"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { bookings = {}, revenue = {}, mechanics = {}, customers = {}, recentBookings = [] } = stats || {};

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Overview Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Live Operations Overview</h1>
          <p className="text-xs text-slate-400 mt-1">Real-time status monitor for Instant Mechanic fleet & bookings</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
            <Activity className="w-4 h-4 animate-pulse text-indigo-400" /> System Operational
          </span>
        </div>
      </div>

      {/* 8 Primary Requirement Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Bookings"
          value={bookings.total || 0}
          icon={Calendar}
          color="indigo"
          subtitle="All time vehicle service jobs"
        />
        <StatCard
          title="Today's Bookings"
          value={bookings.today || 0}
          icon={Clock}
          color="cyan"
          subtitle="Scheduled for today"
        />
        <StatCard
          title="Completed Bookings"
          value={bookings.completed || 0}
          icon={CheckCircle}
          color="emerald"
          change={`${(((bookings.completed || 0) / (bookings.total || 1)) * 100).toFixed(0)}% Rate`}
          changeType="positive"
        />
        <StatCard
          title="Pending Bookings"
          value={bookings.pending || 0}
          icon={Clock}
          color="amber"
          subtitle="Awaiting mechanic assignment"
        />
        <StatCard
          title="Cancelled Bookings"
          value={bookings.cancelled || 0}
          icon={XCircle}
          color="rose"
          changeType="negative"
          subtitle="Customer/system cancellations"
        />
        <StatCard
          title="Total Revenue"
          value={`$${(revenue.total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={DollarSign}
          color="emerald"
          change={`+$${(revenue.weekly || 0).toLocaleString()} this week`}
          changeType="positive"
        />
        <StatCard
          title="Active Mechanics"
          value={mechanics.available || 0}
          icon={Wrench}
          color="indigo"
          subtitle={`${mechanics.busy || 0} currently on jobs`}
        />
        <StatCard
          title="New Customers"
          value={customers.newToday || 0}
          icon={UserPlus}
          color="cyan"
          subtitle={`${customers.newThisMonth || 0} joined this month`}
        />
      </div>

      {/* Visual Charts Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bookings Trend mini chart */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">7-Day Booking Velocity</h2>
              <p className="text-xs text-slate-500">Daily breakdown of incoming vs completed service requests</p>
            </div>
            <Link to="/analytics" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
              Full Analytics <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeries}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="_id" stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" name="Total Jobs" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Status Pie Breakdown */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-1">Status Mix</h2>
            <p className="text-xs text-slate-500 mb-4">Distribution across lifecycle stages</p>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {statusBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mt-4 text-[10px]">
            {statusBreakdown.map((sb, idx) => (
              <span key={sb._id} className="inline-flex items-center gap-1 text-slate-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="capitalize">{sb._id.replace(/_/g, ' ')} ({sb.count})</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Live Operations Feed */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">Live Booking Stream</h2>
            <p className="text-xs text-slate-500">Most recent bookings placed across the platform</p>
          </div>
          <Link to="/bookings" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
            View All Bookings <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <th className="pb-3">Booking ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Vehicle</th>
                <th className="pb-3">Service</th>
                <th className="pb-3">Mechanic</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {recentBookings.map((bk) => (
                <tr
                  key={bk._id}
                  onClick={() => setSelectedBooking(bk)}
                  className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 font-semibold text-white">{bk.bookingId}</td>
                  <td className="py-3 text-slate-300">{bk.customer?.name || 'N/A'}</td>
                  <td className="py-3 text-slate-400">{bk.vehicle?.make} {bk.vehicle?.model}</td>
                  <td className="py-3 text-slate-300">{bk.service}</td>
                  <td className="py-3 text-slate-400">{bk.mechanic?.name || 'Unassigned'}</td>
                  <td className="py-3">
                    <StatusBadge status={bk.status} />
                  </td>
                  <td className="py-3 text-right font-bold text-emerald-400">${bk.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <BookingDetailModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onStatusUpdated={() => {
            fetchDashboardData();
            setSelectedBooking(null);
          }}
        />
      )}
    </div>
  );
};
