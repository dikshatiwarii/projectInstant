import React, { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3, TrendingUp, DollarSign, PieChart as PieIcon, Award, Calendar } from 'lucide-react';
import { api } from '../services/api';

export const Analytics = () => {
  const [period, setPeriod] = useState('30d');
  const [bookingsOverTime, setBookingsOverTime] = useState([]);
  const [revenueOverTime, setRevenueOverTime] = useState([]);
  const [statusBreakdown, setStatusBreakdown] = useState([]);
  const [serviceBreakdown, setServiceBreakdown] = useState([]);
  const [topMechanics, setTopMechanics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const [resBookings, resRevenue, resStatus, resService, resTop] = await Promise.all([
          api.getBookingsOverTime(period),
          api.getRevenueOverTime(period),
          api.getBookingStatusBreakdown(),
          api.getServiceBreakdown(),
          api.getTopMechanics(),
        ]);

        if (resBookings.success) setBookingsOverTime(resBookings.data);
        if (resRevenue.success) setRevenueOverTime(resRevenue.data);
        if (resStatus.success) setStatusBreakdown(resStatus.data);
        if (resService.success) setServiceBreakdown(resService.data);
        if (resTop.success) setTopMechanics(resTop.data);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [period]);

  const COLORS = ['#10b981', '#3b82f6', '#6366f1', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899'];

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-800 rounded-2xl" />
          <div className="h-80 bg-slate-800 rounded-2xl" />
          <div className="h-80 bg-slate-800 rounded-2xl" />
          <div className="h-80 bg-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-400" /> Operational Analytics & Trends
          </h1>
          <p className="text-xs text-slate-400 mt-1">Deep insights into bookings velocity, revenue growth, and fleet performance</p>
        </div>

        {/* Time Period Filter */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
          {['7d', '30d', '90d', '12m'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition-all ${
                period === p
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Bookings Over Time */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" /> Bookings Over Time ({period})
              </h2>
              <p className="text-xs text-slate-500">Volume of service jobs requested</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bookingsOverTime}>
                <defs>
                  <linearGradient id="colorBk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="_id" stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorBk)" name="Bookings" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Revenue Over Time */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" /> Revenue Over Time ({period})
              </h2>
              <p className="text-xs text-slate-500">Completed job revenue totals ($)</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueOverTime}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="_id" stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" name="Revenue ($)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Booking Status Breakdown */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-cyan-400" /> Status Distribution
              </h2>
              <p className="text-xs text-slate-500">Percentage breakdown by status stage</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {statusBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Service Category Breakdown */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-purple-400" /> Service Category Performance
              </h2>
              <p className="text-xs text-slate-500">Total jobs per category</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serviceBreakdown}>
                <XAxis dataKey="_id" stroke="#475569" fontSize={10} angle={-15} textAnchor="end" />
                <YAxis stroke="#475569" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Bookings Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Mechanics Leaderboard */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> Top Performing Mechanics Leaderboard
            </h2>
            <p className="text-xs text-slate-500">Mechanics sorted by completed job volume</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {topMechanics.map((m, i) => (
            <div key={m._id} className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-400 font-bold mx-auto flex items-center justify-center border border-indigo-500/30">
                #{i + 1}
              </div>
              <h3 className="font-bold text-white text-xs truncate">{m.name}</h3>
              <p className="text-[10px] text-slate-400">Completed: <span className="font-bold text-emerald-400">{m.completedJobs} jobs</span></p>
              <p className="text-[10px] text-slate-400">Revenue: <span className="font-bold text-white">${m.totalRevenue?.toLocaleString()}</span></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
