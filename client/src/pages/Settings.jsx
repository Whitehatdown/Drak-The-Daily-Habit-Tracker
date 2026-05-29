import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import { authAPI } from '../services/api';

export default function Settings() {
  const { user, updateUser, logout } = useAuthStore();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const setP = (f) => (e) => setProfileForm((prev) => ({ ...prev, [f]: e.target.value }));
  const setPw = (f) => (e) => setPasswordForm((prev) => ({ ...prev, [f]: e.target.value }));

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(profileForm);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (passwordForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setChangingPw(true);
    try {
      await authAPI.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      toast.success('Password changed!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  const tabs = ['profile', 'security', 'about'];

  return (
    <div className="space-y-6 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="section-title">Settings</h1>
        <p className="section-subtitle">Manage your account and preferences</p>
      </motion.div>

      <div className="flex gap-1 bg-gray-200 dark:bg-surface-800 rounded-xl p-1 w-fit">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              activeTab === t ? 'bg-brand-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
          <div className="card p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-2xl font-black">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white text-lg">{user?.name}</p>
                <p className="text-slate-400 text-sm">{user?.email}</p>
                <p className="text-xs text-slate-600 mt-0.5">Member since {new Date(user?.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="label">Display Name</label>
                <input type="text" value={profileForm.name} onChange={setP('name')} className="input" />
              </div>
              <div>
                <label className="label">Bio</label>
                <textarea
                  value={profileForm.bio}
                  onChange={setP('bio')}
                  placeholder="Tell us a bit about yourself..."
                  className="input resize-none"
                  rows={3}
                  maxLength={200}
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" value={user?.email} disabled className="input opacity-50 cursor-not-allowed" />
                <p className="text-xs text-slate-600 mt-1">Email cannot be changed</p>
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      )}

      {activeTab === 'security' && (
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
          <div className="card p-6">
            <h2 className="text-slate-900 dark:text-white font-semibold mb-4">Change Password</h2>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="label">Current Password</label>
                <input type="password" value={passwordForm.currentPassword} onChange={setPw('currentPassword')} className="input" autoComplete="current-password" />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" value={passwordForm.newPassword} onChange={setPw('newPassword')} className="input" autoComplete="new-password" />
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <input type="password" value={passwordForm.confirmPassword} onChange={setPw('confirmPassword')} className="input" autoComplete="new-password" />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={changingPw} className="btn-primary">
                  {changingPw ? 'Changing…' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>

          <div className="card p-6 border-red-200 dark:border-red-900/30">
            <h2 className="text-red-400 font-semibold mb-2">Danger Zone</h2>
            <p className="text-slate-500 text-sm mb-4">Actions here are permanent and cannot be undone.</p>
            <button
              onClick={() => { if (confirm('Sign out of all sessions?')) logout(); }}
              className="bg-red-50 hover:bg-red-100 border border-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:border-red-800/50 text-red-500 dark:text-red-400 font-medium rounded-xl px-5 py-2.5 text-sm transition-all"
            >
              Sign Out
            </button>
          </div>
        </motion.div>
      )}

      {activeTab === 'about' && (
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
          <div className="card p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-3xl mx-auto mb-4 shadow-glow">🔥</div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Drak</h2>
            <p className="text-slate-400 mb-2">The Daily Habit Tracker</p>
            <p className="text-xs text-slate-600 mb-6">Version 1.0.0</p>
            <div className="space-y-2 text-sm text-slate-500">
              <p>Built with React · Node.js · PostgreSQL · Prisma</p>
              <p>Designed for consistency, built for results.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center">
            {[
              { icon: '🎯', label: 'Day, Week & Month views' },
              { icon: '🔥', label: 'Streak tracking' },
              { icon: '📊', label: 'Rich analytics' },
              { icon: '📋', label: '16+ templates' },
            ].map((f) => (
              <div key={f.label} className="card p-4">
                <div className="text-2xl mb-1">{f.icon}</div>
                <p className="text-xs text-slate-400">{f.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
