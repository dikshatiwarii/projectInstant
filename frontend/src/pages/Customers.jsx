import React, { useEffect, useState } from 'react';
import { Users, Search, ChevronLeft, ChevronRight, Eye, Car, DollarSign } from 'lucide-react';
import { CustomerDetailModal } from '../components/CustomerDetailModal';
import { api } from '../services/api';

export const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const params = {
          page: pagination.page,
          limit: pagination.limit,
          ...(search && { search }),
          ...(tierFilter && { tier: tierFilter }),
        };
        const res = await api.getCustomers(params);
        if (res.success) {
          setCustomers(res.data);
          setPagination(res.pagination);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, [pagination.page, search, tierFilter]);

  const tierColors = {
    platinum: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    gold: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    silver: 'bg-slate-300/10 text-slate-300 border-slate-300/20',
    bronze: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-cyan-400" /> Customer Directory & Loyalty Tiers
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Registered vehicle owners, spending tiers, and service history ({pagination.total} total)
          </p>
        </div>
      </div>

      {/* Control Bar: Search & Tier Filter */}
      <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex flex-col sm:flex-row gap-3 backdrop-blur-xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search customers by name, email, or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <select
          value={tierFilter}
          onChange={(e) => {
            setTierFilter(e.target.value);
            setPagination((prev) => ({ ...prev, page: 1 }));
          }}
          className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
        >
          <option value="">All Tiers</option>
          <option value="platinum">Platinum</option>
          <option value="gold">Gold</option>
          <option value="silver">Silver</option>
          <option value="bronze">Bronze</option>
        </select>
      </div>

      {/* Customers Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-xl">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            No customers found matching criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider bg-slate-800/40">
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Contact Info</th>
                  <th className="p-4">Tier</th>
                  <th className="p-4">Vehicles</th>
                  <th className="p-4">Bookings</th>
                  <th className="p-4 text-right">Lifetime Spent</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 font-semibold text-white flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 font-bold text-xs flex items-center justify-center border border-cyan-500/30">
                        {c.name.charAt(0)}
                      </div>
                      {c.name}
                    </td>
                    <td className="p-4 text-slate-300">
                      <p>{c.email}</p>
                      <p className="text-[10px] text-slate-500">{c.phone}</p>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${tierColors[c.membershipTier]}`}>
                        {c.membershipTier}
                      </span>
                    </td>
                    <td className="p-4 text-slate-300">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Car className="w-3.5 h-3.5 text-cyan-400" /> {c.vehicles?.length || 0}
                      </span>
                    </td>
                    <td className="p-4 text-slate-300 font-semibold">{c.totalBookings}</td>
                    <td className="p-4 text-right font-bold text-emerald-400">${c.totalSpent?.toFixed(2)}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setSelectedCustomerId(c._id)}
                        className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/20 transition-colors"
                        title="View Customer Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Page <strong className="text-white">{pagination.page}</strong> of <strong className="text-white">{pagination.totalPages}</strong> ({pagination.total} records)
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={!pagination.hasPrev || loading}
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
              className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-40 hover:text-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={!pagination.hasNext || loading}
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
              className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-40 hover:text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomerId && (
        <CustomerDetailModal
          customerId={selectedCustomerId}
          onClose={() => setSelectedCustomerId(null)}
        />
      )}
    </div>
  );
};
