import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Download,
  Calendar,
  Clock,
  Car,
  User,
  Wrench,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit3,
  UserPlus,
  X,
  CheckCircle2,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { api } from '../services/api';

export default function Bookings({ onOpenNewBooking, user }) {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('scheduledAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modals & Drawers
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [assignModalBooking, setAssignModalBooking] = useState(null);
  const [mechanicsList, setMechanicsList] = useState([]);
  const [selectedMechanicId, setSelectedMechanicId] = useState('');
  const [statusModalBooking, setStatusModalBooking] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    loadBookings();
  }, [pagination.page, status, category, sortBy, sortOrder]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await api.getBookings({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status,
        category,
        sortBy,
        sortOrder,
      });

      if (res.success) {
        setBookings(res.data || []);
        setPagination(res.pagination || pagination);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination({ ...pagination, page: 1 });
    loadBookings();
  };

  const handleExportCSV = () => {
    if (!bookings.length) return;
    const headers = ['Booking ID', 'Customer', 'Email', 'Vehicle', 'Plate', 'Service', 'Category', 'Mechanic', 'Status', 'Amount', 'Scheduled At'];
    const rows = bookings.map((b) => [
      b.bookingId,
      `"${b.customer?.name || ''}"`,
      b.customer?.email || '',
      `"${b.vehicle?.make || ''} ${b.vehicle?.model || ''}"`,
      b.vehicle?.plate || '',
      `"${b.service || ''}"`,
      b.category || '',
      `"${b.mechanic?.name || 'Unassigned'}"`,
      b.status,
      b.amount,
      new Date(b.scheduledAt).toLocaleString(),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `instant_mechanic_bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openAssignModal = async (booking) => {
    setAssignModalBooking(booking);
    setSelectedMechanicId(booking.mechanic?._id || '');
    try {
      const res = await api.getMechanics({ status: 'available' });
      if (res.success) setMechanicsList(res.data || []);
    } catch (err) {
      console.error('Failed to load mechanics:', err);
    }
  };

  const handleAssignSubmit = async () => {
    if (!assignModalBooking || !selectedMechanicId) return;
    try {
      const res = await api.assignMechanic(assignModalBooking._id, selectedMechanicId);
      if (res.success) {
        setAssignModalBooking(null);
        loadBookings();
      }
    } catch (err) {
      console.error('Assign mechanic failed:', err);
    }
  };

  const openStatusModal = (booking) => {
    setStatusModalBooking(booking);
    setNewStatus(booking.status);
  };

  const handleStatusSubmit = async () => {
    if (!statusModalBooking || !newStatus) return;
    try {
      const res = await api.updateBookingStatus(statusModalBooking._id, newStatus);
      if (res.success) {
        setStatusModalBooking(null);
        loadBookings();
      }
    } catch (err) {
      console.error('Update status failed:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 glass-card p-6 rounded-2xl">
        <div>
          <h2 className="text-xl font-black text-white">Bookings Operations Management</h2>
          <p className="text-xs text-slate-400 mt-1">
            Search, filter, assign mechanics, and track live service dispatches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <Download className="h-4 w-4 text-emerald-400" /> Export CSV
          </button>
          <button
            onClick={onOpenNewBooking}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> New Booking
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Control */}
      <div className="glass-card p-4 rounded-2xl space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by ID, plate, customer, service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </form>

          {/* Category Filter */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Repair">Repair</option>
              <option value="Diagnostics">Diagnostics</option>
              <option value="Tyres & Wheels">Tyres & Wheels</option>
              <option value="AC & Cooling">AC & Cooling</option>
              <option value="Electrical">Electrical</option>
            </select>

            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split('-');
                setSortBy(sb);
                setSortOrder(so);
              }}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 focus:outline-none"
            >
              <option value="scheduledAt-desc">Scheduled: Newest First</option>
              <option value="scheduledAt-asc">Scheduled: Oldest First</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </div>
        </div>

        {/* Status Pills Filter */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
          <span className="text-xs font-bold text-slate-400 mr-2 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" /> Status:
          </span>
          {[
            { id: '', label: 'All Statuses' },
            { id: 'pending', label: 'Pending' },
            { id: 'assigned', label: 'Assigned' },
            { id: 'on_the_way', label: 'On The Way' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => {
                setStatus(st.id);
                setPagination({ ...pagination, page: 1 });
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                status === st.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Bookings Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-900/80 border-b border-white/10 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-4">Booking ID</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Vehicle</th>
                <th className="py-3.5 px-4">Service</th>
                <th className="py-3.5 px-4">Mechanic</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Scheduled</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Loading bookings database...
                  </td>
                </tr>
              ) : bookings.length > 0 ? (
                bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-400">
                      {b.bookingId}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200">{b.customer?.name || 'N/A'}</div>
                      <div className="text-[10px] text-slate-400">{b.customer?.phone || ''}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-200">
                        {b.vehicle?.make} {b.vehicle?.model}
                      </div>
                      <div className="text-[10px] font-mono text-indigo-300 font-bold">
                        {b.vehicle?.plate}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200">{b.service}</div>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                        {b.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {b.mechanic ? (
                        <div className="flex items-center gap-1.5">
                          <span className={`status-dot badge-${b.mechanic.status}`}></span>
                          <span className="font-semibold text-slate-200">{b.mechanic.name}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => openAssignModal(b)}
                          className="px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-bold hover:bg-amber-500/20 flex items-center gap-1"
                        >
                          <UserPlus className="h-3 w-3" /> Assign Mechanic
                        </button>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        onClick={() => openStatusModal(b)}
                        className={`badge badge-${b.status} cursor-pointer hover:opacity-80`}
                        title="Click to change status"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                        {b.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-emerald-400">${b.amount}</td>
                    <td className="py-3.5 px-4 text-slate-300">
                      {new Date(b.scheduledAt).toLocaleDateString()}{' '}
                      <span className="text-slate-500 text-[10px]">
                        {new Date(b.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedBooking(b)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                          title="View Full Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => openStatusModal(b)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 border border-slate-700"
                          title="Update Status"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No bookings found matching query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-900/60 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing Page <span className="font-bold text-white">{pagination.page}</span> of{' '}
            <span className="font-bold text-white">{pagination.totalPages}</span> ({pagination.total} total bookings)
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

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-xl w-full rounded-2xl p-6 space-y-6 relative border border-white/20">
            <button
              onClick={() => setSelectedBooking(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-black text-blue-400">{selectedBooking.bookingId}</span>
              <span className={`badge badge-${selectedBooking.status}`}>
                {selectedBooking.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                <span className="text-slate-400 uppercase font-bold text-[10px]">Customer Info</span>
                <div className="font-bold text-white">{selectedBooking.customer?.name}</div>
                <div className="text-slate-300">{selectedBooking.customer?.email}</div>
                <div className="text-slate-400">{selectedBooking.customer?.phone}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                <span className="text-slate-400 uppercase font-bold text-[10px]">Vehicle Specs</span>
                <div className="font-bold text-white">{selectedBooking.vehicle?.make} {selectedBooking.vehicle?.model} ({selectedBooking.vehicle?.year})</div>
                <div className="text-indigo-300 font-mono font-bold">Plate: {selectedBooking.vehicle?.plate}</div>
                <div className="text-slate-400">Color: {selectedBooking.vehicle?.color}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Service Required:</span>
                <span className="font-bold text-white">{selectedBooking.service} ({selectedBooking.category})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total Amount:</span>
                <span className="font-black text-emerald-400 text-sm">${selectedBooking.amount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Service Address:</span>
                <span className="text-slate-300 font-medium">{selectedBooking.address}</span>
              </div>
            </div>

            {/* Status History Timeline */}
            <div>
              <h4 className="font-bold text-xs text-slate-300 uppercase tracking-wider mb-2">Status Timeline</h4>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {selectedBooking.statusHistory?.map((hist, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-900/40">
                    <span className={`badge badge-${hist.status}`}>{hist.status}</span>
                    <span className="text-slate-400 text-[10px]">By {hist.changedBy || 'system'}</span>
                    <span className="text-slate-500 text-[10px]">{new Date(hist.changedAt || Date.now()).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Mechanic Modal */}
      {assignModalBooking && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full rounded-2xl p-6 space-y-4 relative border border-white/20">
            <button
              onClick={() => setAssignModalBooking(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-bold text-base text-white">Assign Dispatch Mechanic</h3>
            <p className="text-xs text-slate-400">
              Assign an available fleet mechanic to booking <span className="font-mono text-blue-400 font-bold">{assignModalBooking.bookingId}</span>
            </p>

            <select
              value={selectedMechanicId}
              onChange={(e) => setSelectedMechanicId(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none"
            >
              <option value="">Select an available mechanic...</option>
              {mechanicsList.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} — ⭐ {m.rating} ({m.jobsCompleted} jobs)
                </option>
              ))}
            </select>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setAssignModalBooking(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignSubmit}
                disabled={!selectedMechanicId}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-bold"
              >
                Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Status Modal */}
      {statusModalBooking && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full rounded-2xl p-6 space-y-4 relative border border-white/20">
            <button
              onClick={() => setStatusModalBooking(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-bold text-base text-white">Update Dispatch Status</h3>
            <p className="text-xs text-slate-400">
              Change status for <span className="font-mono text-blue-400 font-bold">{statusModalBooking.bookingId}</span>
            </p>

            <div className="grid grid-cols-2 gap-2">
              {['pending', 'assigned', 'on_the_way', 'in_progress', 'completed', 'cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setNewStatus(st)}
                  className={`p-3 rounded-xl text-xs font-bold capitalize transition-all ${
                    newStatus === st
                      ? 'bg-blue-600 text-white border-2 border-blue-400'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setStatusModalBooking(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusSubmit}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg"
              >
                Update & Dispatch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
