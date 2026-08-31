import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Car,
  Mail,
  Phone,
  MapPin,
  Crown,
  DollarSign,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { api } from '../services/api';

const TIER_BADGES = {
  platinum: { color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30', label: 'Platinum 💎' },
  gold: { color: 'bg-amber-500/20 text-amber-300 border-amber-500/30', label: 'Gold 🥇' },
  silver: { color: 'bg-slate-500/20 text-slate-300 border-slate-500/30', label: 'Silver 🥈' },
  bronze: { color: 'bg-orange-500/20 text-orange-300 border-orange-500/30', label: 'Bronze 🥉' },
};

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    loadCustomers();
  }, [pagination.page]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.getCustomers({ page: pagination.page, limit: pagination.limit, search });
      if (res.success) {
        setCustomers(res.data || []);
        setPagination(res.pagination || pagination);
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination({ ...pagination, page: 1 });
    loadCustomers();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-400" />
            <h2 className="text-xl font-black text-white">Customer Operations & Directory</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Registered vehicle owners, garage histories, membership tiers, and total lifetime spend.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search customers by name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none"
          />
        </form>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-900/80 border-b border-white/10 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-4">Customer Name</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Garage Vehicles</th>
                <th className="py-3.5 px-4">Tier</th>
                <th className="py-3.5 px-4 text-center">Total Bookings</th>
                <th className="py-3.5 px-4 text-right">Lifetime Spent</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Loading customer directory...
                  </td>
                </tr>
              ) : customers.length > 0 ? (
                customers.map((c) => {
                  const tier = TIER_BADGES[c.membershipTier] || TIER_BADGES.bronze;
                  return (
                    <tr key={c._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-100">{c.name}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 text-indigo-400 shrink-0" />
                          <span className="truncate max-w-[180px]">{c.address}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-blue-400" /> {c.email}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                          <Phone className="h-3 w-3 text-emerald-400" /> {c.phone}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {c.vehicles?.map((v, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-semibold text-slate-200 bg-slate-800 px-2 py-0.5 rounded border border-slate-700"
                            >
                              {v.make} {v.model} ({v.plate})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${tier.color}`}
                        >
                          {tier.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-slate-200">
                        {c.totalBookings || 0}
                      </td>
                      <td className="py-3.5 px-4 text-right font-black text-emerald-400">
                        ${c.totalSpent?.toLocaleString() || 0}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => setSelectedCustomer(c)}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700"
                        >
                          View Profile
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 bg-slate-900/60 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <div>
            Page <span className="font-bold text-white">{pagination.page}</span> of{' '}
            <span className="font-bold text-white">{pagination.totalPages}</span> ({pagination.total} customers)
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              className="px-3 py-1.5 rounded-lg bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-700 flex items-center gap-1 font-semibold"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              className="px-3 py-1.5 rounded-lg bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-700 flex items-center gap-1 font-semibold"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full rounded-2xl p-6 space-y-6 relative border border-white/20">
            <button
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-black text-xl flex items-center justify-center shadow-lg">
                {selectedCustomer.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-base text-white">{selectedCustomer.name}</h3>
                <div className="text-xs text-slate-400">{selectedCustomer.email}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center text-xs">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Total Spent</span>
                <div className="font-black text-emerald-400 text-base mt-0.5">${selectedCustomer.totalSpent}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Total Bookings</span>
                <div className="font-black text-white text-base mt-0.5">{selectedCustomer.totalBookings}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">
                Registered Garage Vehicles ({selectedCustomer.vehicles?.length || 0})
              </div>
              <div className="space-y-2">
                {selectedCustomer.vehicles?.map((v, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">{v.make} {v.model} ({v.year})</div>
                      <div className="text-[10px] text-slate-400">Color: {v.color}</div>
                    </div>
                    <span className="font-mono text-xs text-indigo-300 font-bold bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                      {v.plate}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
