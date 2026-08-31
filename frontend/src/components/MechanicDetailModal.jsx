import React, { useEffect, useState } from 'react';
import { X, Wrench, Star, CheckCircle, Clock, MapPin, Award, DollarSign } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { api } from '../services/api';

export const MechanicDetailModal = ({ mechanicId, onClose }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!mechanicId) return;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await api.getMechanicById(mechanicId);
        if (res.success) {
          setDetails(res.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load mechanic detail');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [mechanicId]);

  if (!mechanicId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/40">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 font-bold text-lg flex items-center justify-center border border-indigo-500/30">
              {details?.mechanic?.name?.charAt(0) || 'M'}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white tracking-tight">{details?.mechanic?.name || 'Mechanic Detail'}</h2>
                {details?.mechanic && <StatusBadge status={details.mechanic.status} />}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{details?.mechanic?.email} • {details?.mechanic?.phone}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading mechanic portfolio...
          </div>
        ) : error ? (
          <div className="p-6 text-center text-rose-400 text-sm">{error}</div>
        ) : (
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* Top Key Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Jobs Done</span>
                <p className="text-xl font-extrabold text-white mt-1">{details.mechanic.jobsCompleted}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Avg Rating</span>
                <p className="text-xl font-extrabold text-amber-400 mt-1 flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400" /> {details.mechanic.rating}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Month Earnings</span>
                <p className="text-xl font-extrabold text-emerald-400 mt-1">
                  ${details.monthlyEarnings?.total?.toFixed(0) || 0}
                </p>
              </div>
            </div>

            {/* Specializations & Certifications */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Skills & Specializations</span>
              <div className="flex flex-wrap gap-2">
                {details.mechanic.specializations?.map((spec) => (
                  <span key={spec} className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-medium">
                    {spec}
                  </span>
                ))}
                {details.mechanic.certifications?.map((cert) => (
                  <span key={cert} className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-medium">
                    {cert}
                  </span>
                ))}
              </div>
            </div>

            {/* Recent Bookings Assigned */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Recent Assigned Jobs</h3>
              {details.recentBookings?.length === 0 ? (
                <p className="text-xs text-slate-500">No jobs assigned yet.</p>
              ) : (
                <div className="space-y-2">
                  {details.recentBookings.map((bk) => (
                    <div key={bk._id} className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-white">{bk.bookingId}</span> - <span className="text-slate-300">{bk.service}</span>
                        <p className="text-[10px] text-slate-500">{new Date(bk.scheduledAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-emerald-400">${bk.amount}</span>
                        <StatusBadge status={bk.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
