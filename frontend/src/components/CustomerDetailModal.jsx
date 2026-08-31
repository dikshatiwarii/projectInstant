import React, { useEffect, useState } from 'react';
import { X, User, Car, Calendar, DollarSign, Award, Phone, Mail, ShieldCheck } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { api } from '../services/api';

export const CustomerDetailModal = ({ customerId, onClose }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!customerId) return;
    const fetchCustomer = async () => {
      try {
        setLoading(true);
        const res = await api.getCustomerById(customerId);
        if (res.success) {
          setData(res.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load customer profile');
      } finally {
        setLoading(false);
      }
    };
    fetchCustomer();
  }, [customerId]);

  if (!customerId) return null;

  const tierColors = {
    platinum: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    gold: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    silver: 'bg-slate-300/10 text-slate-300 border-slate-300/20',
    bronze: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/40">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 font-bold text-lg flex items-center justify-center border border-cyan-500/30">
              {data?.customer?.name?.charAt(0) || 'C'}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white tracking-tight">{data?.customer?.name || 'Customer Profile'}</h2>
                {data?.customer?.membershipTier && (
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border ${tierColors[data.customer.membershipTier]}`}>
                    {data.customer.membershipTier}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{data?.customer?.email} • {data?.customer?.phone}</p>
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
            <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading customer history...
          </div>
        ) : error ? (
          <div className="p-6 text-center text-rose-400 text-sm">{error}</div>
        ) : (
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* Quick Overview Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Bookings</span>
                <p className="text-xl font-extrabold text-white mt-1">{data.customer.totalBookings}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Lifetime Spent</span>
                <p className="text-xl font-extrabold text-emerald-400 mt-1">${data.customer.totalSpent?.toFixed(0) || 0}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Vehicles Saved</span>
                <p className="text-xl font-extrabold text-cyan-400 mt-1">{data.customer.vehicles?.length || 0}</p>
              </div>
            </div>

            {/* Registered Vehicles */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Car className="w-4 h-4 text-cyan-400" /> Garage Vehicles
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.customer.vehicles?.map((v, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs space-y-1">
                    <p className="font-bold text-white">{v.year} {v.make} {v.model}</p>
                    <p className="text-slate-400">Plate: <span className="font-mono text-slate-200">{v.plate}</span> • Color: {v.color}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Booking History */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Service History</h3>
              {data.bookings?.length === 0 ? (
                <p className="text-xs text-slate-500">No booking history available.</p>
              ) : (
                <div className="space-y-2">
                  {data.bookings.map((bk) => (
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
