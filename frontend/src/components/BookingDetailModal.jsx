import React, { useState } from 'react';
import { X, Calendar, User, Wrench, MapPin, DollarSign, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { api } from '../services/api';

export const BookingDetailModal = ({ booking, onClose, onStatusUpdated }) => {
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(booking?.status || '');
  const [error, setError] = useState('');

  if (!booking) return null;

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdating(true);
      setError('');
      const res = await api.updateBookingStatus(booking._id, newStatus);
      if (res.success) {
        setSelectedStatus(newStatus);
        if (onStatusUpdated) onStatusUpdated(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const statusOptions = ['pending', 'assigned', 'on_the_way', 'in_progress', 'completed', 'cancelled'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/40">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white tracking-tight">{booking.bookingId}</h2>
              <StatusBadge status={selectedStatus || booking.status} />
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Created on {new Date(booking.createdAt).toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
              {error}
            </div>
          )}

          {/* Quick Status Switcher */}
          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-800">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
              Update Live Operations Status
            </label>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((st) => (
                <button
                  key={st}
                  disabled={updating}
                  onClick={() => handleStatusChange(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    (selectedStatus || booking.status) === st
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {st.replace(/_/g, ' ').toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer Info */}
            <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Customer Details
              </span>
              <p className="text-sm font-semibold text-white">{booking.customer?.name || 'N/A'}</p>
              <p className="text-xs text-slate-400">{booking.customer?.email || 'N/A'}</p>
              <p className="text-xs text-slate-400">{booking.customer?.phone || 'N/A'}</p>
            </div>

            {/* Vehicle Info */}
            <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" /> Vehicle Info
              </span>
              <p className="text-sm font-semibold text-white">
                {booking.vehicle?.year} {booking.vehicle?.make} {booking.vehicle?.model}
              </p>
              <p className="text-xs text-slate-400">Plate: <span className="font-mono text-slate-200">{booking.vehicle?.plate}</span></p>
              <p className="text-xs text-slate-400">Color: {booking.vehicle?.color || 'N/A'}</p>
            </div>

            {/* Service & Category */}
            <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Service Category
              </span>
              <p className="text-sm font-semibold text-white">{booking.service}</p>
              <p className="text-xs text-slate-400">Category: {booking.category}</p>
              <p className="text-xs text-emerald-400 font-semibold mt-1">
                Amount: ${booking.amount?.toFixed(2)}
              </p>
            </div>

            {/* Mechanic Assigned */}
            <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Assigned Mechanic
              </span>
              <p className="text-sm font-semibold text-white">
                {booking.mechanic?.name || 'Unassigned'}
              </p>
              {booking.mechanic && (
                <p className="text-xs text-slate-400">Status: {booking.mechanic.status}</p>
              )}
            </div>
          </div>

          {/* Service Address */}
          <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
              <MapPin className="w-3.5 h-3.5 text-rose-400" /> Location / Service Address
            </span>
            <p className="text-xs text-slate-300 font-medium">{booking.address}</p>
          </div>

          {/* Status Timeline */}
          {booking.statusHistory && booking.statusHistory.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Audit Status Log</h3>
              <div className="space-y-2 border-l-2 border-slate-800 pl-4">
                {booking.statusHistory.map((hist, idx) => (
                  <div key={idx} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="font-semibold text-slate-200 uppercase">{hist.status.replace(/_/g, ' ')}</span>
                    <span className="text-slate-500 ml-2">
                      by {hist.changedBy || 'System'} at {new Date(hist.changedAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
