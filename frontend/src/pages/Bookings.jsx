import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  ChevronLeft,
  ChevronRight,
  Eye,
  CalendarCheck,
  RefreshCw,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { BookingDetailModal } from '../components/BookingDetailModal';
import { api } from '../services/api';
import { useSocket } from '../context/SocketContext';

export const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const { socket } = useSocket();

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        sortBy,
        sortOrder,
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter }),
        ...(categoryFilter && { category: categoryFilter }),
      };
      const res = await api.getBookings(params);
      if (res.success) {
        setBookings(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      setError(err.message || 'Failed to load bookings table');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, statusFilter, categoryFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchBookings();

    if (socket) {
      const handleSocketUpdate = () => fetchBookings();
      socket.on('booking:statusChanged', handleSocketUpdate);
      return () => socket.off('booking:statusChanged', handleSocketUpdate);
    }
  }, [fetchBookings, socket]);

  // CSV Export feature
  const exportToCSV = () => {
    const headers = ['Booking ID', 'Customer Name', 'Customer Email', 'Vehicle', 'Plate', 'Service', 'Category', 'Mechanic', 'Status', 'Amount', 'Scheduled At'];
    const rows = bookings.map((b) => [
      b.bookingId,
      b.customer?.name || '',
      b.customer?.email || '',
      `${b.vehicle?.year || ''} ${b.vehicle?.make || ''} ${b.vehicle?.model || ''}`,
      b.vehicle?.plate || '',
      b.service,
      b.category,
      b.mechanic?.name || 'Unassigned',
      b.status,
      b.amount,
      new Date(b.scheduledAt).toLocaleString(),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `instant_mechanic_bookings_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const categories = ['Maintenance', 'Repair', 'Diagnostics', 'Electrical', 'Tyres & Wheels', 'AC & Cooling', 'Body Work'];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-indigo-400" /> Bookings Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Search, filter, sort and inspect all customer service bookings ({pagination.total} total)
          </p>
        </div>

        <button
          onClick={exportToCSV}
          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700 font-semibold text-xs flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-emerald-400" /> Export CSV
        </button>
      </div>

      {/* Control Bar: Search, Filters, Sorting */}
      <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-4 backdrop-blur-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by ID, plate, service..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="on_the_way">Mechanic En Route</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option value="createdAt">Date Created</option>
              <option value="scheduledAt">Scheduled Date</option>
              <option value="amount">Amount ($)</option>
              <option value="bookingId">Booking ID</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white"
              title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-xl">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin mx-auto mb-3" />
            Fetching live booking records...
          </div>
        ) : error ? (
          <div className="p-6 text-center text-rose-400 text-sm">{error}</div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            No bookings found matching your search and filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider bg-slate-800/40">
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Vehicle</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Mechanic</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Amount</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {bookings.map((b) => (
                  <tr
                    key={b._id}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="p-4 font-semibold text-white">{b.bookingId}</td>
                    <td className="p-4 text-slate-300">
                      <p className="font-semibold text-white">{b.customer?.name || 'N/A'}</p>
                      <p className="text-[10px] text-slate-500">{b.customer?.email}</p>
                    </td>
                    <td className="p-4 text-slate-300">
                      <p>{b.vehicle?.year} {b.vehicle?.make} {b.vehicle?.model}</p>
                      <p className="text-[10px] font-mono text-slate-500">{b.vehicle?.plate}</p>
                    </td>
                    <td className="p-4 text-slate-300">
                      <p className="font-medium">{b.service}</p>
                      <span className="text-[10px] text-indigo-400">{b.category}</span>
                    </td>
                    <td className="p-4 text-slate-400">
                      {b.mechanic ? (
                        <div>
                          <p className="text-slate-200 font-medium">{b.mechanic.name}</p>
                        </div>
                      ) : (
                        <span className="text-amber-500 text-[10px]">Unassigned</span>
                      )}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="p-4 text-right font-bold text-emerald-400">${b.amount}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 transition-colors"
                        title="View Details"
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

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <BookingDetailModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onStatusUpdated={() => {
            fetchBookings();
            setSelectedBooking(null);
          }}
        />
      )}
    </div>
  );
};
