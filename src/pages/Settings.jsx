import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bell, Sun, Lock, LogOut, ShieldCheck, Check, Key } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useAuth } from '../context/AuthContext';

export const Settings = () => {
  const navigate = useNavigate();
  const { settings, updateSettings, logout, user } = useAuth();

  const [passwordState, setPasswordState] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordMsg, setPasswordMsg] = useState('');

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!passwordState.currentPassword || !passwordState.newPassword) {
      setPasswordMsg('Please fill in current and new password fields.');
      return;
    }
    if (passwordState.newPassword !== passwordState.confirmPassword) {
      setPasswordMsg('New passwords do not match.');
      return;
    }
    setPasswordMsg('Password updated successfully!');
    setPasswordState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setTimeout(() => setPasswordMsg(''), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AppLayout>
      <div className="space-y-8 text-left max-w-4xl mx-auto">
        {/* Header */}
        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-2xl font-bold text-slate-900">Application Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure your account preferences, notification alerts, and security parameters.
          </p>
        </div>

        {/* Section 1: Account Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Account Overview</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 space-y-1">
              <span className="text-slate-400 font-medium">Logged-in Account:</span>
              <p className="font-semibold text-slate-900">{user?.email}</p>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 space-y-1">
              <span className="text-slate-400 font-medium">Role Privilege:</span>
              <p className="font-semibold text-blue-700">Student (RAG Query Access)</p>
            </div>
          </div>
        </div>

        {/* Section 2: Notifications */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Bell className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Notifications & Alerts</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Email Notifications</h4>
                <p className="text-xs text-slate-500">Receive official university circulars and notice summaries via email</p>
              </div>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => updateSettings('emailNotifications', e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between py-2 border-t border-slate-100">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Examination Deadline Reminders</h4>
                <p className="text-xs text-slate-500">Get automatic alerts for hall ticket releases and mid-sem dates</p>
              </div>
              <input
                type="checkbox"
                checked={settings.examAlerts}
                onChange={(e) => updateSettings('examAlerts', e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Appearance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sun className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Appearance & Layout</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Compact Dashboard View</h4>
                <p className="text-xs text-slate-500">Reduce spacing for higher information density on laptop screens</p>
              </div>
              <input
                type="checkbox"
                checked={settings.compactMode}
                onChange={(e) => updateSettings('compactMode', e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Security & Password */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Lock className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Security & Password</h2>
          </div>

          {passwordMsg && (
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-800 font-semibold">
              {passwordMsg}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
            <Input
              label="Current Password"
              id="currentPassword"
              type="password"
              placeholder="••••••••"
              icon={Key}
              value={passwordState.currentPassword}
              onChange={(e) => setPasswordState({ ...passwordState, currentPassword: e.target.value })}
            />

            <Input
              label="New Password"
              id="newPassword"
              type="password"
              placeholder="••••••••"
              icon={Key}
              value={passwordState.newPassword}
              onChange={(e) => setPasswordState({ ...passwordState, newPassword: e.target.value })}
            />

            <Input
              label="Confirm New Password"
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              icon={Key}
              value={passwordState.confirmPassword}
              onChange={(e) => setPasswordState({ ...passwordState, confirmPassword: e.target.value })}
            />

            <Button type="submit" variant="secondary" size="sm">
              Update Password
            </Button>
          </form>
        </div>

        {/* Section 5: Logout */}
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-rose-900">Sign Out of EduAssist AI</h3>
              <p className="text-xs text-rose-700">End your active student session on this browser.</p>
            </div>
            <Button variant="danger" icon={LogOut} onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Settings;
