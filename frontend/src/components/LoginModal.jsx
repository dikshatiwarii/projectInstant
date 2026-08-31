import React, { useState } from 'react';
import { X, Lock, Mail, ShieldCheck, Zap, Wrench } from 'lucide-react';
import { api } from '../services/api';

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [email, setEmail] = useState('admin@instantmechanic.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.login(email, password);
      if (res.success) {
        localStorage.setItem('im_token', res.token);
        onLoginSuccess(res.user);
        onClose();
      } else {
        setError(res.message || 'Invalid email or password');
      }
    } catch (err) {
      setError('Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (quickEmail, quickPass) => {
    setEmail(quickEmail);
    setPassword(quickPass);
    setLoading(true);
    setError('');
    try {
      const res = await api.login(quickEmail, quickPass);
      if (res.success) {
        localStorage.setItem('im_token', res.token);
        onLoginSuccess(res.user);
        onClose();
      } else {
        setError(res.message || 'Quick login failed');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-card max-w-md w-full rounded-2xl p-6 space-y-6 relative border border-white/20 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="font-black text-lg text-white">Operations Sign In</h3>
            <p className="text-xs text-slate-400">Access role-based dispatch & admin controls</p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Password</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* 1-Click Demo Accounts */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">
            ⚡ 1-Click Demo Quick Login
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin('admin@instantmechanic.com', 'admin123')}
              className="p-2 rounded-xl bg-slate-900 hover:bg-blue-900/40 border border-blue-500/30 text-left text-xs transition-all"
            >
              <div className="font-bold text-blue-400">👑 Admin</div>
              <div className="text-[9px] text-slate-400">Full Control</div>
            </button>
            <button
              onClick={() => handleQuickLogin('ops@instantmechanic.com', 'ops123')}
              className="p-2 rounded-xl bg-slate-900 hover:bg-indigo-900/40 border border-indigo-500/30 text-left text-xs transition-all"
            >
              <div className="font-bold text-indigo-400">⚙️ Ops</div>
              <div className="text-[9px] text-slate-400">Dispatch</div>
            </button>
            <button
              onClick={() => handleQuickLogin('viewer@instantmechanic.com', 'viewer123')}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-left text-xs transition-all"
            >
              <div className="font-bold text-slate-300">👁️ Viewer</div>
              <div className="text-[9px] text-slate-400">Read Only</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
