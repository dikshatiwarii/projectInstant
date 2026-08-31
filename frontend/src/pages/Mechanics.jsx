import React, { useEffect, useState } from 'react';
import { Wrench, Star, Search, Filter, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { MechanicDetailModal } from '../components/MechanicDetailModal';
import { api } from '../services/api';

export const Mechanics = () => {
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedMechanicId, setSelectedMechanicId] = useState(null);

  useEffect(() => {
    const fetchMechanics = async () => {
      try {
        setLoading(true);
        const params = {
          ...(search && { search }),
          ...(statusFilter && { status: statusFilter }),
        };
        const res = await api.getMechanics(params);
        if (res.success) {
          setMechanics(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMechanics();
  }, [search, statusFilter]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Wrench className="w-6 h-6 text-indigo-400" /> Mechanic Roster & Live Status
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor active field mechanics, availability, job volume and ratings ({mechanics.length} listed)
          </p>
        </div>
      </div>

      {/* Control Bar: Search & Status Filter */}
      <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex flex-col sm:flex-row gap-3 backdrop-blur-xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search mechanics by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="offline">Offline</option>
        </select>
      </div>

      {/* Mechanics Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 bg-slate-800 rounded-2xl" />
          ))}
        </div>
      ) : mechanics.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-sm bg-slate-900/60 border border-slate-800 rounded-2xl">
          No mechanics found matching your query.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mechanics.map((m) => (
            <div
              key={m._id}
              onClick={() => setSelectedMechanicId(m._id)}
              className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl hover:border-slate-700 hover:shadow-lg transition-all cursor-pointer group space-y-4"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 font-bold text-sm flex items-center justify-center border border-indigo-500/30 group-hover:scale-105 transition-transform">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm group-hover:text-indigo-400 transition-colors">{m.name}</h3>
                    <p className="text-[10px] text-slate-400">{m.phone}</p>
                  </div>
                </div>
                <StatusBadge status={m.status} />
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-2 gap-2 bg-slate-800/40 p-3 rounded-xl border border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Jobs Done</span>
                  <p className="font-extrabold text-white">{m.jobsCompleted} jobs</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Rating</span>
                  <p className="font-extrabold text-amber-400 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> {m.rating}
                  </p>
                </div>
              </div>

              {/* Current/Last Booking */}
              <div className="text-xs space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Current / Last Job</span>
                {m.currentBooking ? (
                  <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex justify-between items-center">
                    <span className="font-semibold">{m.currentBooking.bookingId}</span>
                    <span className="text-[10px] truncate max-w-[120px]">{m.currentBooking.service}</span>
                  </div>
                ) : (
                  <p className="text-slate-400 italic text-[11px]">No active job assigned</p>
                )}
              </div>

              {/* Specializations Badges */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {m.specializations?.map((spec) => (
                  <span key={spec} className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 text-[10px] font-medium border border-slate-700">
                    {spec}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedMechanicId && (
        <MechanicDetailModal
          mechanicId={selectedMechanicId}
          onClose={() => setSelectedMechanicId(null)}
        />
      )}
    </div>
  );
};
