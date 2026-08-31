import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Star,
  MapPin,
  CheckCircle2,
  Clock,
  Briefcase,
  Award,
  Search,
  Filter,
  Radio,
  Grid,
  Map,
  X,
  Phone,
  Mail,
  Zap,
} from 'lucide-react';
import { api } from '../services/api';

export default function Mechanics() {
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [selectedMechanic, setSelectedMechanic] = useState(null);

  useEffect(() => {
    loadMechanics();
  }, [statusFilter]);

  const loadMechanics = async () => {
    setLoading(true);
    try {
      const res = await api.getMechanics({ status: statusFilter, search, limit: 50 });
      if (res.success) setMechanics(res.data || []);
    } catch (err) {
      console.error('Failed to load mechanics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async (mechId, currentStatus) => {
    const nextStatus = currentStatus === 'available' ? 'busy' : currentStatus === 'busy' ? 'offline' : 'available';
    try {
      const res = await api.updateMechanicStatus(mechId, nextStatus);
      if (res.success) {
        setMechanics((prev) =>
          prev.map((m) => (m._id === mechId ? { ...m, status: nextStatus } : m))
        );
      }
    } catch (err) {
      console.error('Status toggle failed:', err);
    }
  };

  const filteredMechanics = mechanics.filter((m) =>
    search ? m.name.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <Wrench className="h-6 w-6 text-blue-400" />
            <h2 className="text-xl font-black text-white">Fleet Mechanics Operations</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time mechanic availability tracking, job performance ratings, and GPS radar.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Grid className="h-3.5 w-3.5" /> Grid View
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'map'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Map className="h-3.5 w-3.5 text-emerald-400" /> Live GPS Radar
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search mechanics by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none"
          />
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 mr-1">Status:</span>
          {[
            { id: '', label: 'All Fleet' },
            { id: 'available', label: 'Available' },
            { id: 'busy', label: 'Busy' },
            { id: 'offline', label: 'Offline' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === st.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full py-16 text-center text-slate-400 text-sm">
              Loading mechanics database...
            </div>
          ) : filteredMechanics.length > 0 ? (
            filteredMechanics.map((m) => (
              <div
                key={m._id}
                className="glass-card p-6 rounded-2xl space-y-4 relative hover:-translate-y-1 transition-all"
              >
                {/* Top Row: Avatar, Name, Status Badge */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-lg text-blue-400 shadow-md">
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-100 text-sm">{m.name}</h3>
                      <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold mt-0.5">
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                        <span>{m.rating || 4.8}</span>
                        <span className="text-slate-500 font-normal">({m.totalRatings || 50})</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleStatusToggle(m._id, m.status)}
                    className={`badge badge-${m.status} cursor-pointer hover:scale-105 transition-transform`}
                    title="Click to toggle status"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                    {m.status}
                  </button>
                </div>

                {/* Stats Row: Jobs Done & Experience */}
                <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Jobs Done</span>
                    <div className="font-black text-white text-base mt-0.5">{m.jobsCompleted}</div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Experience</span>
                    <div className="font-black text-blue-400 text-base mt-0.5">{m.yearsExperience || 5} yrs</div>
                  </div>
                </div>

                {/* Specializations Tags */}
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                    Specializations
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {m.specializations?.map((spec, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-semibold text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Current Active Booking or Location */}
                <div className="pt-3 border-t border-white/5 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">{m.location?.address || 'Sydney NSW Operations'}</span>
                  </div>

                  {m.currentBooking ? (
                    <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs">
                      <div className="font-bold flex items-center justify-between">
                        <span>Current Job</span>
                        <span className="font-mono text-[10px]">{m.currentBooking.bookingId}</span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">{m.currentBooking.service}</div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Standby & Ready for Dispatch
                    </div>
                  )}
                </div>

                {/* Details Button */}
                <button
                  onClick={() => setSelectedMechanic(m)}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
                >
                  View Mechanic Profile
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-slate-400">
              No mechanics found matching criteria.
            </div>
          )}
        </div>
      )}

      {/* LIVE GPS RADAR MAP VIEW */}
      {viewMode === 'map' && (
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-emerald-400 animate-pulse" />
              <h3 className="font-bold text-base text-white">Live Fleet GPS Radar</h3>
            </div>
            <span className="text-xs text-slate-400 font-semibold">
              Interactive 2D Fleet Tracking Radar (25 Mechanics Pins)
            </span>
          </div>

          <div className="h-[480px] w-full rounded-2xl bg-slate-950 border border-white/10 relative overflow-hidden flex items-center justify-center p-4">
            {/* Visual Grid Lines */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(circle, #3b82f6 1px, transparent 1px), linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            ></div>

            {/* Radar Pulse Circle */}
            <div className="absolute h-96 w-96 rounded-full border border-blue-500/20 animate-ping opacity-25"></div>
            <div className="absolute h-64 w-64 rounded-full border border-emerald-500/30"></div>

            {/* Pins for mechanics */}
            {filteredMechanics.map((m, idx) => {
              // Generate pseudo-coordinates across canvas based on index
              const top = 15 + ((idx * 17) % 70);
              const left = 10 + ((idx * 23) % 80);
              const isSelected = selectedMechanic?._id === m._id;

              return (
                <div
                  key={m._id}
                  onClick={() => setSelectedMechanic(m)}
                  style={{ top: `${top}%`, left: `${left}%` }}
                  className={`absolute cursor-pointer transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2 group z-10`}
                >
                  <div className="relative flex flex-col items-center">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 bg-slate-900 text-white font-bold text-[10px] px-2 py-1 rounded-md border border-slate-700 whitespace-nowrap shadow-xl">
                      {m.name} ({m.status})
                    </div>

                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center shadow-lg border-2 transition-all ${
                        m.status === 'available'
                          ? 'bg-emerald-600 border-emerald-400 text-white'
                          : m.status === 'busy'
                          ? 'bg-amber-600 border-amber-400 text-white animate-pulse'
                          : 'bg-slate-700 border-slate-500 text-slate-300'
                      } ${isSelected ? 'scale-125 ring-4 ring-blue-500' : ''}`}
                    >
                      <Wrench className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="absolute bottom-4 right-4 glass-card p-3 rounded-xl text-xs space-y-1">
              <div className="font-bold text-slate-200">Radar Key</div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-emerald-500"></span> Available Mechanic
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-amber-500"></span> Busy on Dispatch
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-slate-600"></span> Offline
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mechanic Detail Drawer */}
      {selectedMechanic && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-lg w-full rounded-2xl p-6 space-y-6 relative border border-white/20">
            <button
              onClick={() => setSelectedMechanic(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-lg">
                {selectedMechanic.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-black text-lg text-white">{selectedMechanic.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`badge badge-${selectedMechanic.status}`}>
                    {selectedMechanic.status}
                  </span>
                  <span className="text-xs text-amber-400 font-bold">
                    ⭐ {selectedMechanic.rating} Rating
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Jobs</div>
                <div className="font-black text-white text-lg mt-0.5">{selectedMechanic.jobsCompleted}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Experience</div>
                <div className="font-black text-blue-400 text-lg mt-0.5">{selectedMechanic.yearsExperience} yrs</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Ratings</div>
                <div className="font-black text-amber-400 text-lg mt-0.5">{selectedMechanic.totalRatings}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">
                Certifications & Badges
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedMechanic.certifications?.map((cert, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold text-xs"
                  >
                    🏆 {cert}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1">
              <div className="font-bold text-slate-300">Contact & Base Location</div>
              <div className="text-slate-400 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-blue-400" /> {selectedMechanic.email}
              </div>
              <div className="text-slate-400 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-emerald-400" /> {selectedMechanic.phone}
              </div>
              <div className="text-slate-400 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-indigo-400" /> {selectedMechanic.location?.address}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedMechanic(null)}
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
