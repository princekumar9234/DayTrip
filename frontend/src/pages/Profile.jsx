import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  ArrowLeft, Phone, LogOut, Edit2, Check, X, Camera,
  ChevronRight, Shield, Heart, HelpCircle, Star, MapPin,
  Calendar, Moon, Sun, Bell, BellOff, User, Mail,
  Lock, Trash2, Eye, EyeOff, Loader2, Settings,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/* ── Settings Panel ─────────────────────────── */
const Toggle = ({ enabled, onToggle, color = '#6366f1' }) => (
  <button
    onClick={onToggle}
    className="relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0"
    style={{ background: enabled ? color : 'rgba(255,255,255,0.12)' }}
  >
    <span
      className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-300"
      style={{ left: enabled ? '26px' : '4px' }}
    />
  </button>
);

/* ── Main Component ─────────────────────────── */
const Profile = () => {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const { darkMode, setDarkMode } = useTheme();

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: user?.name || '', phone: user?.phone || '' });

  // Active settings panel
  const [activePanel, setActivePanel] = useState(null); // 'appearance' | 'notifications' | 'account'

  // Notification prefs
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('dt_notif') || '{}'); } catch { return {}; }
  });
  const defaultNotif = { bookingUpdates: true, newGuides: false, promotions: false, emergencyAlerts: true };
  const notif = { ...defaultNotif, ...notifPrefs };

  // Account form
  const [accountForm, setAccountForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [changePw, setChangePw] = useState({ current: '', next: '', show: false });
  const [accountSaving, setAccountSaving] = useState(false);
  const [accountMsg, setAccountMsg] = useState('');


  // Save notif prefs
  const setNotif = (key, val) => {
    const updated = { ...notif, [key]: val };
    setNotifPrefs(updated);
    localStorage.setItem('dt_notif', JSON.stringify(updated));
  };

  const handleSaveProfile = async () => {
    await updateProfile(formData);
    setIsEditing(false);
  };

  const handleSaveAccount = async () => {
    setAccountSaving(true);
    const result = await updateProfile({ name: accountForm.name, phone: accountForm.phone });
    setAccountSaving(false);
    setAccountMsg(result.success ? '✓ Changes saved' : '✗ Failed to save');
    setTimeout(() => setAccountMsg(''), 3000);
  };

  const stats = [
    { label: 'Trips',   value: '0', icon: MapPin,  color: '#6366f1' },
    { label: 'Saved',   value: '0', icon: Heart,   color: '#ec4899' },
    { label: 'Reviews', value: '0', icon: Star,    color: '#f59e0b' },
  ];

  const initials = user?.name?.charAt(0).toUpperCase() || 'U';

  /* ── Appearance Panel ── */
  const renderAppearance = () => (
    <div className="space-y-3 animate-slide-up">
      <button onClick={() => setActivePanel(null)} className="flex items-center gap-2 text-white/50 text-sm mb-2 hover:text-white/80 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <h2 className="text-lg font-bold text-main mb-4">Appearance</h2>

      <div className="glass-card p-5 space-y-4">
        {/* Dark Mode */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}>
              {darkMode ? <Moon className="w-5 h-5 text-primary-400" /> : <Sun className="w-5 h-5 text-amber-400" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-main">Dark Mode</p>
              <p className="text-xs text-dim">{darkMode ? 'Currently dark' : 'Currently light'}</p>
            </div>
          </div>
          <Toggle enabled={darkMode} onToggle={() => setDarkMode(d => !d)} />
        </div>

        {/* Theme preview cards */}
        <div className="border-t border-adaptive pt-4">
          <p className="text-xs text-dim uppercase font-semibold tracking-wider mb-3">Theme Preview</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Dark', bg: '#0a0a0f', border: darkMode ? '#6366f1' : 'rgba(255,255,255,0.1)' },
              { label: 'Purple', bg: 'linear-gradient(135deg,#1e1b4b,#312e81)', border: !darkMode ? '#6366f1' : 'rgba(255,255,255,0.1)' },
            ].map(t => (
              <button key={t.label}
                className="rounded-xl p-4 text-left transition-all"
                style={{ background: t.bg, border: `1.5px solid ${t.border}` }}
                onClick={() => setDarkMode(t.label === 'Dark')}
              >
                <div className="w-full h-4 rounded mb-2" style={{ background: 'rgba(99,102,241,0.4)' }} />
                <div className="w-3/4 h-2 rounded" style={{ background: 'rgba(255,255,255,0.1)' }} />
                <p className="text-main/60 text-xs mt-2">{t.label}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  /* ── Notifications Panel ── */
  const renderNotifications = () => (
    <div className="space-y-3 animate-slide-up">
      <button onClick={() => setActivePanel(null)} className="flex items-center gap-2 text-white/50 text-sm mb-2 hover:text-white/80 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <h2 className="text-lg font-bold text-white mb-4">Notifications</h2>

      <div className="glass-card overflow-hidden" style={{ padding: 0 }}>
        {[
          { key: 'bookingUpdates', icon: Calendar, label: 'Booking Updates', desc: 'Confirmations & reminders', color: '#6366f1' },
          { key: 'newGuides',      icon: User,     label: 'New Guides',      desc: 'New guides in your area',   color: '#10b981' },
          { key: 'promotions',     icon: Star,     label: 'Promotions',      desc: 'Deals and offers',          color: '#f59e0b' },
          { key: 'emergencyAlerts',icon: Shield,   label: 'Safety Alerts',   desc: 'Emergency notifications',   color: '#ef4444' },
        ].map(({ key, icon: Icon, label, desc, color }, i, arr) => (
          <div key={key}
            className="flex items-center gap-4 px-5 py-4"
            style={i < arr.length - 1 ? { borderBottom: '1px solid rgba(255,255,255,0.05)' } : {}}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">{label}</p>
              <p className="text-xs text-white/35">{desc}</p>
            </div>
            <Toggle enabled={notif[key]} onToggle={() => setNotif(key, !notif[key])} color={color} />
          </div>
        ))}
      </div>

      <div className="glass-card p-4 flex items-center gap-3 mt-2">
        {Object.values(notif).every(v => !v)
          ? <BellOff className="w-5 h-5 text-white/30" />
          : <Bell className="w-5 h-5 text-primary-400" />}
        <p className="text-sm text-white/50">
          {Object.values(notif).filter(Boolean).length} notification type{Object.values(notif).filter(Boolean).length !== 1 ? 's' : ''} enabled
        </p>
      </div>
    </div>
  );

  /* ── Account Settings Panel ── */
  const renderAccount = () => (
    <div className="space-y-4 animate-slide-up">
      <button onClick={() => setActivePanel(null)} className="flex items-center gap-2 text-white/50 text-sm mb-2 hover:text-white/80 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <h2 className="text-lg font-bold text-white mb-4">Account Settings</h2>

      {/* Edit Info */}
      <div className="glass-card p-5 space-y-4">
        <p className="text-xs text-white/40 uppercase font-semibold tracking-wider">Personal Information</p>
        {[
          { icon: User,  label: 'Full Name',     key: 'name',  type: 'text',  placeholder: 'Your name' },
          { icon: Mail,  label: 'Email',         key: 'email', type: 'email', placeholder: 'your@email.com', readOnly: true },
          { icon: Phone, label: 'Phone Number',  key: 'phone', type: 'tel',   placeholder: '+91 9876543210' },
        ].map(({ icon: Icon, label, key, type, placeholder, readOnly }) => (
          <div key={key}>
            <label className="block text-xs text-white/40 mb-1.5">{label}</label>
            <div className="relative">
              <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
              <input
                type={type}
                value={accountForm[key] || ''}
                onChange={e => !readOnly && setAccountForm(p => ({ ...p, [key]: e.target.value }))}
                readOnly={readOnly}
                placeholder={placeholder}
                className="input-premium pl-11 text-sm"
                style={readOnly ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
              />
            </div>
          </div>
        ))}

        {accountMsg && (
          <p className="text-sm font-medium" style={{ color: accountMsg.startsWith('✓') ? '#4ade80' : '#f87171' }}>{accountMsg}</p>
        )}

        <button onClick={handleSaveAccount}
          disabled={accountSaving}
          className="btn-primary flex items-center justify-center gap-2"
          style={{ borderRadius: '12px', padding: '12px', width: '100%' }}
        >
          {accountSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> Save Changes</>}
        </button>
      </div>

      {/* Change Password */}
      <div className="glass-card p-5 space-y-4">
        <p className="text-xs text-white/40 uppercase font-semibold tracking-wider">Change Password</p>
        {[
          { label: 'Current Password', key: 'current' },
          { label: 'New Password',     key: 'next' },
        ].map(({ label, key }) => (
          <div key={key}>
            <label className="block text-xs text-white/40 mb-1.5">{label}</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
              <input
                type={changePw.show ? 'text' : 'password'}
                value={changePw[key]}
                onChange={e => setChangePw(p => ({ ...p, [key]: e.target.value }))}
                placeholder="••••••••"
                className="input-premium pl-11 pr-11 text-sm"
              />
              {key === 'next' && (
                <button onClick={() => setChangePw(p => ({ ...p, show: !p.show }))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                  {changePw.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        ))}
        <button className="w-full py-3 rounded-xl text-sm font-semibold transition-all"
          style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', color: '#a5b4fc' }}>
          Update Password
        </button>
      </div>

      {/* Danger Zone */}
      <div className="glass-card p-5 space-y-3">
        <p className="text-xs text-white/40 uppercase font-semibold tracking-wider">Danger Zone</p>
        <button className="w-full flex items-center gap-3 py-3 rounded-xl text-sm font-medium transition-all"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', color: '#f87171' }}>
          <Trash2 className="w-4 h-4 ml-3" /> Delete Account
        </button>
      </div>
    </div>
  );

  /* ── Default Profile View ── */
  const renderProfile = () => (
    <div className="space-y-4">
      {/* Avatar Card */}
      <div className="glass-card p-6">
        <div className="flex items-start gap-4">
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-bold"
              style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', boxShadow: '0 8px 24px rgba(99,102,241,0.45)' }}>
              {initials}
            </div>
            <button className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', boxShadow: '0 4px 12px rgba(99,102,241,0.5)' }}>
              <Camera className="w-3.5 h-3.5 text-white" />
            </button>
          </div>

          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-2">
                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input-premium text-sm py-2.5" placeholder="Full Name" />
                <input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="input-premium text-sm py-2.5" placeholder="Phone Number" />
                <div className="flex gap-2">
                  <button onClick={handleSaveProfile} className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-white rounded-xl"
                    style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                    <Check className="w-4 h-4" /> Save
                  </button>
                  <button onClick={() => setIsEditing(false)} className="flex items-center gap-1 px-4 py-2 text-sm font-semibold rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.6)' }}>
                    <X className="w-4 h-4" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-bold text-main truncate">{user?.name || 'Traveler'}</h2>
                <p className="text-dim text-sm truncate">{user?.email}</p>
                {user?.phone && <p className="text-dim/60 text-xs flex items-center gap-1 mt-1"><Phone className="w-3 h-3" />{user.phone}</p>}
              </div>
            )}
          </div>

          {!isEditing && (
              <button onClick={() => setIsEditing(true)}
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors"
                style={{ background: 'rgba(99, 102, 241, 0.06)', border: '1px solid var(--input-border)' }}>
                <Edit2 className="w-4 h-4 text-dim" />
              </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-4 text-center">
            <div className="w-9 h-9 rounded-xl mx-auto mb-2 flex items-center justify-center"
              style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
            <p className="text-xl font-bold text-main">{value}</p>
            <p className="text-xs text-dim mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Settings Menu */}
      <div className="glass-card overflow-hidden" style={{ padding: 0 }}>
        <p className="text-xs text-dim uppercase font-semibold tracking-wider px-5 pt-4 pb-2">Settings</p>
        {[
          { icon: Moon,  label: 'Appearance',    sub: darkMode ? 'Dark mode on' : 'Light mode on',             panel: 'appearance',    color: '#818cf8' },
          { icon: Bell,  label: 'Notifications', sub: `${Object.values(notif).filter(Boolean).length} enabled`, panel: 'notifications', color: '#34d399' },
          { icon: Settings, label: 'Account Settings', sub: 'Password, email, security',                       panel: 'account',       color: '#f59e0b' },
        ].map(({ icon: Icon, label, sub, panel, color }, i, arr) => (
          <button key={panel} onClick={() => setActivePanel(panel)}
            className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/5 transition-colors"
            style={i < arr.length - 1 ? { borderBottom: '1px solid rgba(255,255,255,0.05)' } : {}}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-main">{label}</p>
              <p className="text-xs text-dim">{sub}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20" />
          </button>
        ))}

        {/* More items */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {[
            { icon: Heart,      label: 'Saved Places',  action: () => {} },
            { icon: Calendar,   label: 'My Bookings',   action: () => navigate('/my-bookings') },
            { icon: HelpCircle, label: 'Help & Support', action: () => {} },
          ].map(({ icon: Icon, label, action }, i, arr) => (
            <button key={label} onClick={action}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/5 transition-colors"
              style={i < arr.length - 1 ? { borderBottom: '1px solid rgba(255,255,255,0.05)' } : {}}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.18)' }}>
                <Icon className="w-5 h-5 text-primary-400" />
              </div>
              <span className="flex-1 text-sm font-medium text-white/80 text-left">{label}</span>
              <ChevronRight className="w-4 h-4 text-white/20" />
            </button>
          ))}
        </div>
      </div>

      {/* Logout */}
      <button onClick={logout}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-semibold transition-all hover:opacity-80"
        style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
        <LogOut className="w-4 h-4" /> Log Out
      </button>

      <p className="text-center text-xs text-dim/30">DayTrip v1.0.0</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-mesh pb-28 lg:pb-20">
      {/* Header */}
      <div className="sticky top-0 lg:top-16 z-20 glass border-b border-white/5">
        <div className="flex items-center gap-3 px-5 py-4">
          <button onClick={() => activePanel ? setActivePanel(null) : navigate('/')}
            className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.07)' }}>
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-lg font-bold text-main">{activePanel ? activePanel.charAt(0).toUpperCase() + activePanel.slice(1) : 'Profile'}</h1>
        </div>
      </div>

      <div className="px-5 py-6 max-w-2xl mx-auto">
        {!activePanel && renderProfile()}
        {activePanel === 'appearance'    && renderAppearance()}
        {activePanel === 'notifications' && renderNotifications()}
        {activePanel === 'account'       && renderAccount()}
      </div>
    </div>
  );
};

export default Profile;
