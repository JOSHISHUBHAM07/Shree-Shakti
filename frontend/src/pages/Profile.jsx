import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Bell, Camera, Save, LogOut, Shield } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { useToastStore } from '../components/ui/Toast';
import { useNavigate } from 'react-router-dom';

const inputCls = 'w-full border-b border-sand py-3 bg-transparent outline-none focus:border-primary transition-colors font-sans text-sm text-text placeholder-text/30';
const labelCls = 'block font-sans text-[10px] tracking-heritage uppercase text-text/50 mb-1';

const TAB = [
  { key: 'profile', icon: User, label: 'Profile' },
  { key: 'security', icon: Lock, label: 'Security' },
  { key: 'notifications', icon: Bell, label: 'Notifications' },
];

export default function Profile() {
  const { user, getDisplayName, getAvatar, logout } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: getDisplayName() || '', phone: '', gender: '', dob: '' });
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [notifPrefs, setNotifPrefs] = useState({ orders: true, offers: true, wishlist: false, newsletter: true });
  const [isUpgrading, setIsUpgrading] = useState(false);
  const { isAdmin } = useAuthStore();

  const handleSaveProfile = (e) => {
    e.preventDefault();
    addToast({ type: 'success', title: 'Profile Updated', message: 'Your changes have been saved.' });
  };

  const handleChangePw = (e) => {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) {
      addToast({ type: 'error', title: 'Mismatch', message: 'New passwords do not match.' });
      return;
    }
    addToast({ type: 'success', title: 'Password Changed', message: 'Your password has been updated.' });
    setPwForm({ current: '', newPw: '', confirm: '' });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleMakeAdmin = async () => {
    setIsUpgrading(true);
    try {
      // Need to import api at the top, or just use fetch, actually we will import api.
      const api = (await import('../lib/api')).default;
      const { data } = await api.post('/users/make-me-admin');
      if (data.success) {
        addToast({ type: 'success', title: 'Admin Access Granted', message: 'Please sign out and sign back in to refresh your role.' });
      }
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: 'Could not upgrade.' });
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-background min-h-screen">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-10">
          <p className="font-sans text-[10px] tracking-royal uppercase text-gold mb-2">My Account</p>
          <h1 className="font-display font-light text-text" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>Account Settings</h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            {/* Avatar */}
            <div className="bg-ivory shadow-card p-6 flex flex-col items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full overflow-hidden ring-2 ring-gold/20">
                  {getAvatar()
                    ? <img src={getAvatar()} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center" style={{ background: '#6B1A1A' }}>
                        <span className="font-script text-3xl text-gold">{getDisplayName()?.[0] || 'U'}</span>
                      </div>
                  }
                </div>
                <button className="absolute bottom-0 right-0 w-6 h-6 bg-primary text-ivory rounded-full flex items-center justify-center hover:bg-gold transition-colors">
                  <Camera className="w-3 h-3" />
                </button>
              </div>
              <div className="text-center">
                <p className="font-display text-base text-text flex items-center justify-center gap-2">
                  {getDisplayName()}
                  {isAdmin?.() && <Shield className="w-3.5 h-3.5 text-gold" />}
                </p>
                <p className="font-sans text-xs text-text/40">{user?.email}</p>
                {!isAdmin?.() && (
                  <button onClick={handleMakeAdmin} disabled={isUpgrading} className="mt-3 text-[10px] font-sans tracking-heritage uppercase text-primary border border-primary/20 px-3 py-1 rounded-full hover:bg-primary hover:text-white transition-colors">
                    {isUpgrading ? 'Upgrading...' : 'Upgrade to Admin'}
                  </button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-ivory shadow-card overflow-hidden">
              {TAB.map(({ key, icon: Icon, label }) => (
                <button key={key} onClick={() => setActiveTab(key)}
                  className={`w-full flex items-center gap-3 px-5 py-4 font-sans text-sm text-left transition-all border-l-2 ${
                    activeTab === key ? 'border-primary bg-primary/5 text-primary' : 'border-transparent text-text/60 hover:text-primary hover:bg-sand/50'
                  }`}>
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-5 py-4 font-sans text-sm text-left text-red-500 hover:bg-red-50 transition-colors border-l-2 border-transparent hover:border-red-300">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 bg-ivory shadow-card p-8">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="font-display text-2xl text-text mb-8" style={{ fontWeight: 400 }}>Personal Information</h2>
                <form onSubmit={handleSaveProfile} className="space-y-7">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                    <div>
                      <label className={labelCls}>Full Name</label>
                      <input value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="Your full name" />
                    </div>
                    <div>
                      <label className={labelCls}>Email Address</label>
                      <input value={user?.email || ''} disabled className={inputCls + ' opacity-40 cursor-not-allowed'} />
                    </div>
                    <div>
                      <label className={labelCls}>Phone Number</label>
                      <input value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} className={inputCls} placeholder="+91 XXXXX XXXXX" />
                    </div>
                    <div>
                      <label className={labelCls}>Date of Birth</label>
                      <input type="date" value={profileForm.dob} onChange={e => setProfileForm(p => ({ ...p, dob: e.target.value }))} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Gender</label>
                    <div className="flex flex-wrap gap-3 mt-2">
                      {['Female', 'Male', 'Other', 'Prefer not to say'].map(g => (
                        <label key={g} className="flex items-center gap-2 cursor-pointer">
                          <div onClick={() => setProfileForm(p => ({ ...p, gender: g }))}
                            className={`w-4 h-4 rounded-full border-2 transition-all flex-shrink-0 ${profileForm.gender === g ? 'border-primary bg-primary' : 'border-sand hover:border-primary'}`} />
                          <span className="font-sans text-sm text-text/60 whitespace-nowrap">{g}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
                  <button type="submit" className="flex items-center gap-2 px-8 py-3.5 font-sans text-xs tracking-heritage uppercase text-ivory hover:shadow-gold transition-all duration-500"
                    style={{ background: '#6B1A1A' }}>
                    <Save className="w-4 h-4" /> Save Changes
                  </button>
                </form>
              </motion.div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="font-display text-2xl text-text mb-8" style={{ fontWeight: 400 }}>Change Password</h2>
                <form onSubmit={handleChangePw} className="space-y-7 max-w-md">
                  <div><label className={labelCls}>Current Password</label><input type="password" value={pwForm.current} onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))} required className={inputCls} /></div>
                  <div><label className={labelCls}>New Password</label><input type="password" value={pwForm.newPw} onChange={e => setPwForm(p => ({ ...p, newPw: e.target.value }))} required minLength={6} className={inputCls} /></div>
                  <div><label className={labelCls}>Confirm New Password</label><input type="password" value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} required className={inputCls} /></div>
                  <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
                  <button type="submit" className="flex items-center gap-2 px-8 py-3.5 font-sans text-xs tracking-heritage uppercase text-ivory" style={{ background: '#6B1A1A' }}>
                    <Lock className="w-4 h-4" /> Update Password
                  </button>
                </form>
              </motion.div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="font-display text-2xl text-text mb-8" style={{ fontWeight: 400 }}>Notification Preferences</h2>
                <div className="space-y-5">
                  {[
                    { key: 'orders', label: 'Order Updates', desc: 'Shipping, delivery, and order status notifications' },
                    { key: 'offers', label: 'Offers & Promotions', desc: 'Sale alerts, discount codes, and special promotions' },
                    { key: 'wishlist', label: 'Wishlist Alerts', desc: 'Price drops on your wishlisted items' },
                    { key: 'newsletter', label: 'Newsletter', desc: 'Heritage stories, artisan features, and new collections' },
                  ].map(({ key, label, desc }) => (
                    <div key={key} className="flex items-start justify-between py-4 border-b border-sand last:border-0">
                      <div>
                        <p className="font-sans text-sm text-text font-medium">{label}</p>
                        <p className="font-sans text-xs text-text/40 mt-0.5">{desc}</p>
                      </div>
                      <button onClick={() => setNotifPrefs(p => ({ ...p, [key]: !p[key] }))}
                        className={`relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0 ml-6 ${notifPrefs[key] ? 'bg-primary' : 'bg-sand'}`}>
                        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-300 ${notifPrefs[key] ? 'left-5.5 translate-x-0.5' : 'left-0.5'}`} />
                      </button>
                    </div>
                  ))}
                </div>
                <button onClick={() => addToast({ type: 'success', title: 'Preferences Saved' })}
                  className="mt-6 flex items-center gap-2 px-8 py-3.5 font-sans text-xs tracking-heritage uppercase text-ivory"
                  style={{ background: '#6B1A1A' }}>
                  <Save className="w-4 h-4" /> Save Preferences
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
