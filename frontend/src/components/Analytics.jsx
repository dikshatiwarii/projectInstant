import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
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
  CartesianGrid,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Wrench,
  Award,
  DollarSign,
  Calendar,
  Filter,
} from 'lucide-react';
import { api } from '../services/api';

const STATUS_COLORS = {
  pending: '#f59e0b',
  assigned: '#3b82f6',
  on_the_way: '#6366f1',
  in_progress: '#a855f7',
  completed: '#10b981',
  cancelled: '#f43f5e',
};

const CATEGORY_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function Analytics() {
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [bookingsData, setBookingsData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [serviceData, setServiceData] = useState([]);
  const [topMechanics, setTopMechanics] = useState([]);

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [bookingsRes, revenueRes, statusRes, serviceRes, topMechRes] = await Promise.all([
        api.getBookingsOverTime(period),
        api.getRevenueOverTime(period),
        api.getBookingStatusBreakdown(),
        api.getServiceBreakdown(),
        api.getTopMechanics(),
      ]);

      if (bookingsRes.success) setBookingsData(bookingsRes.data || []);
      if (revenueRes.success) setRevenueData(revenueRes.data || []);
      if (statusRes.success) setStatusData(statusRes.data || []);
      if (serviceRes.success) setServiceData(serviceRes.data || []);
      if (topMechRes.success) setTopMechanics(topMechRes.data || []);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => `$${val?.toLocaleString() || 0}`;

  return (
    <div className="space-y-6">
      {/* Header & Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-6 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-blue-400" />
            <h2 className="text-xl font-black text-white">Operations Performance Analytics</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Data insights on booking volume trends, revenue growth, status distributions, and mechanic performance.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          {['7d', '30d', '90d', '12m'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                period === p
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {p.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Row 1: Bookings & Revenue over time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bookings Over Time Area Chart */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-400" />
              <h3 className="font-bold text-slate-100 text-base">Bookings Over Time</h3>
            </div>
            <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-500/20">
              Volume Trend
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bookingsData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="_id" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Total Bookings"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorCount)"
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorCompleted)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Over Time Bar/Area Chart */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-400" />
              <h3 className="font-bold text-slate-100 text-base">Revenue Growth ($)</h3>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
              Financials
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="_id" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  formatter={(val) => [`$${val.toLocaleString()}`, 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="revenue" name="Total Revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Chart Row 2: Booking Status Pie & Service Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Status Pie Chart (1 Column) */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PieIcon className="h-5 w-5 text-purple-400" />
              <h3 className="font-bold text-slate-100 text-base">Status Breakdown</h3>
            </div>
          </div>

          <div className="h-64 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={STATUS_COLORS[entry._id] || '#64748b'} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val, name) => [val, name.replace(/_/g, ' ')]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {statusData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-900/50">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[item._id] || '#64748b' }}
                  ></span>
                  <span className="capitalize text-slate-300 font-medium">
                    {item._id?.replace(/_/g, ' ')}
                  </span>
                </div>
                <span className="font-bold text-white">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Service Category Breakdown (2 Columns) */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-indigo-400" />
              <h3 className="font-bold text-slate-100 text-base">Service Category Performance</h3>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serviceData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis dataKey="_id" type="category" stroke="#64748b" fontSize={11} width={110} />
                <Tooltip
                  formatter={(val, name) => [name === 'revenue' ? `$${val}` : val, name]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="count" name="Total Jobs" fill="#6366f1" radius={[0, 6, 6, 0]} />
                <Bar dataKey="completed" name="Completed Jobs" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Mechanics Leaderboard */}
      <div className="glass-card p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-400" />
            <h3 className="font-bold text-slate-100 text-base">Top Performing Mechanics</h3>
          </div>
          <span className="text-xs text-slate-400">Ranked by completed jobs & customer ratings</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {topMechanics.slice(0, 5).map((mech, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-2 hover:border-amber-500/30 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  #{idx + 1} TOP
                </span>
                <span className="text-xs font-bold text-amber-300">⭐ {mech.rating || 4.8}</span>
              </div>
              <div className="font-bold text-sm text-white truncate">{mech.name}</div>
              <div className="text-xs text-slate-400 flex items-center justify-between">
                <span>Jobs Done:</span>
                <span className="font-bold text-slate-200">{mech.completedJobs}</span>
              </div>
              <div className="text-xs text-slate-400 flex items-center justify-between">
                <span>Earned:</span>
                <span className="font-bold text-emerald-400">${mech.totalRevenue}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
