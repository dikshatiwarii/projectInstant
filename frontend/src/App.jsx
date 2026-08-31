import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Overview from './components/Overview';
import Analytics from './components/Analytics';
import Bookings from './components/Bookings';
import Mechanics from './components/Mechanics';
import Customers from './components/Customers';
import LoginModal from './components/LoginModal';
import NewBookingModal from './components/NewBookingModal';
import { api } from './services/api';
import { socketService } from './services/socket';
import { CheckCircle2, Zap } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isDark, setIsDark] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [liveEvents, setLiveEvents] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);

  // Modals
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);

  useEffect(() => {
    // Check logged in user
    checkAuth();
    // Load initial dashboard stats
    loadDashboardData();

    // Setup Socket.IO connection
    const socket = socketService.connect();

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    socketService.on('booking:statusChanged', (data) => {
      console.log('⚡ WebSocket Event received: booking:statusChanged', data);
      showToast(`Booking ${data.bookingId} status changed to ${data.newStatus}`);

      setLiveEvents((prev) => [
        {
          bookingId: data.bookingId,
          oldStatus: data.oldStatus || 'pending',
          newStatus: data.newStatus,
          time: new Date().toLocaleTimeString(),
          mechanicName: data.booking?.mechanic?.name,
        },
        ...prev.slice(0, 15),
      ]);

      // Refresh stats
      loadDashboardData();
    });

    socketService.on('dashboard:refresh', () => {
      loadDashboardData();
    });

    return () => {
      socketService.disconnect();
    };
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('im_token');
      if (token) {
        const res = await api.getMe();
        if (res.success) setUser(res.user);
      }
    } catch (err) {
      console.error('Auth check error:', err);
    }
  };

  const loadDashboardData = async () => {
    try {
      const res = await api.getDashboard();
      if (res.success) {
        setStats(res.data);
        setRecentBookings(res.data?.recentBookings || []);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSimulateEvent = () => {
    if (!recentBookings.length) return;
    const randomBooking = recentBookings[Math.floor(Math.random() * recentBookings.length)];
    const statuses = ['pending', 'assigned', 'on_the_way', 'in_progress', 'completed'];
    const nextStatus = statuses[(statuses.indexOf(randomBooking.status) + 1) % statuses.length];

    socketService.emit('booking:updateStatus', {
      bookingId: randomBooking._id,
      status: nextStatus,
      userId: user?.name || 'Ops Center',
    });

    showToast(`⚡ Simulation triggered: ${randomBooking.bookingId} → ${nextStatus}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('im_token');
    setUser(null);
    showToast('Signed out successfully');
  };

  return (
    <div className={`min-h-screen font-sans ${isDark ? 'dark' : 'light'}`}>
      {/* Real-time Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 text-white border border-blue-500/40 shadow-2xl shadow-blue-500/20 text-xs font-bold">
          <Zap className="h-4 w-4 text-amber-400 fill-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <Header
        isDark={isDark}
        setIsDark={setIsDark}
        isConnected={isConnected}
        user={user}
        onOpenLogin={() => setIsLoginOpen(true)}
        onLogout={handleLogout}
        onSimulateEvent={handleSimulateEvent}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-65px)]">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          counts={{
            totalBookings: stats?.bookings?.total,
            activeMechanics: stats?.mechanics?.available,
            totalCustomers: stats?.customers?.total,
          }}
        />

        {/* Dynamic View Content */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
          {activeTab === 'overview' && (
            <Overview
              stats={stats}
              recentBookings={recentBookings}
              liveEvents={liveEvents}
              onSelectBooking={(id) => setActiveTab('bookings')}
              setActiveTab={setActiveTab}
              onOpenNewBooking={() => setIsNewBookingOpen(true)}
            />
          )}

          {activeTab === 'analytics' && <Analytics />}

          {activeTab === 'bookings' && (
            <Bookings
              onOpenNewBooking={() => setIsNewBookingOpen(true)}
              user={user}
            />
          )}

          {activeTab === 'mechanics' && <Mechanics />}

          {activeTab === 'customers' && <Customers />}
        </main>
      </div>

      {/* Modals */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={(u) => {
          setUser(u);
          showToast(`Welcome back, ${u.name}!`);
        }}
      />

      <NewBookingModal
        isOpen={isNewBookingOpen}
        onClose={() => setIsNewBookingOpen(false)}
        onBookingCreated={() => {
          showToast('New service booking dispatched successfully!');
          loadDashboardData();
        }}
      />
    </div>
  );
}
