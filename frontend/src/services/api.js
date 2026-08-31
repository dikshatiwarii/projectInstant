const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('im_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export const api = {
  // Auth
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
    return res.json();
  },

  // Dashboard
  async getDashboard() {
    const res = await fetch(`${API_BASE}/dashboard`, { headers: getHeaders() });
    return res.json();
  },

  // Bookings
  async getBookings(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/bookings?${query}`, { headers: getHeaders() });
    return res.json();
  },

  async getBookingById(id) {
    const res = await fetch(`${API_BASE}/bookings/${id}`, { headers: getHeaders() });
    return res.json();
  },

  async updateBookingStatus(id, status, mechanicId = null) {
    const res = await fetch(`${API_BASE}/bookings/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status, mechanicId }),
    });
    return res.json();
  },

  async assignMechanic(id, mechanicId) {
    const res = await fetch(`${API_BASE}/bookings/${id}/assign`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ mechanicId }),
    });
    return res.json();
  },

  // Mechanics
  async getMechanics(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/mechanics?${query}`, { headers: getHeaders() });
    return res.json();
  },

  async getMechanicById(id) {
    const res = await fetch(`${API_BASE}/mechanics/${id}`, { headers: getHeaders() });
    return res.json();
  },

  async updateMechanicStatus(id, status) {
    const res = await fetch(`${API_BASE}/mechanics/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  // Customers
  async getCustomers(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/customers?${query}`, { headers: getHeaders() });
    return res.json();
  },

  async getCustomerById(id) {
    const res = await fetch(`${API_BASE}/customers/${id}`, { headers: getHeaders() });
    return res.json();
  },

  // Analytics
  async getBookingsOverTime(period = '30d') {
    const res = await fetch(`${API_BASE}/analytics/bookings-over-time?period=${period}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  async getRevenueOverTime(period = '30d') {
    const res = await fetch(`${API_BASE}/analytics/revenue-over-time?period=${period}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  async getBookingStatusBreakdown() {
    const res = await fetch(`${API_BASE}/analytics/booking-status`, { headers: getHeaders() });
    return res.json();
  },

  async getServiceBreakdown() {
    const res = await fetch(`${API_BASE}/analytics/service-breakdown`, { headers: getHeaders() });
    return res.json();
  },

  async getTopMechanics() {
    const res = await fetch(`${API_BASE}/analytics/top-mechanics`, { headers: getHeaders() });
    return res.json();
  },
};
