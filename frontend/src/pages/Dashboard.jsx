import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, User, Heart, MapPin, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useOrderStore from '../store/orderStore';
import useWishlistStore from '../store/wishlistStore';
import { useToastStore } from '../components/ui/Toast';
import api from '../lib/api';

const statusColors = {
  delivered: 'bg-green-100 text-green-700',
  shipped: 'bg-blue-100 text-blue-700',
  processing: 'bg-yellow-100 text-yellow-700',
  cancelled: 'bg-red-100 text-red-600',
};

const tabs = [
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
];

// ── Orders Tab ────────────────────────────────────────────────────────────────
const OrdersTab = () => {
  const { orders, fetchMyOrders, isLoading } = useOrderStore();

  useEffect(() => { fetchMyOrders(); }, []);

  if (isLoading) return <div className="text-center font-serif text-primary py-10">Loading orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="text-center py-16">
        <Package className="w-12 h-12 text-gray-200 mx-auto mb-4" />
        <p className="font-serif text-xl text-gray-400">No orders yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map(order => (
        <div key={order.id} className="bg-white border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="font-sans text-sm text-primary font-medium">{order.id}</span>
            <span className={`text-xs font-sans px-3 py-1 rounded-full ${statusColors[order.status] || 'bg-gray-100 text-gray-500'}`}>
              {order.status}
            </span>
          </div>
          <p className="text-xs text-gray-400 font-sans mb-2">
            {new Date(order.created_at || order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <p className="font-sans font-medium text-text">₹{(order.total_amount || order.totalAmount || 0).toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
};

// ── Profile Tab ───────────────────────────────────────────────────────────────
const ProfileTab = () => {
  const { user, refreshUser } = useAuthStore();
  const { addToast } = useToastStore();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put('/users/profile', form);
      await refreshUser();
      addToast({ type: 'success', title: 'Saved!', message: 'Profile updated successfully.' });
    } catch {
      addToast({ type: 'error', title: 'Error', message: 'Failed to update profile.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white p-8 border border-gray-100 max-w-lg">
      <h3 className="font-serif text-2xl mb-8">Personal Information</h3>
      <div className="space-y-8">
        {[{ key: 'name', label: 'Full Name' }, { key: 'phone', label: 'Phone Number' }].map(({ key, label }) => (
          <div key={key} className="relative">
            <input
              type="text"
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className="peer w-full border-b border-gray-300 bg-transparent py-3 text-text outline-none focus:border-primary transition-colors"
              placeholder=" "
            />
            <label className="absolute left-0 -top-4 text-xs text-gray-400 uppercase tracking-wider">
              {label}
            </label>
          </div>
        ))}
        <div className="relative">
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full border-b border-gray-200 bg-transparent py-3 text-gray-400 outline-none cursor-not-allowed"
          />
          <label className="absolute left-0 -top-4 text-xs text-gray-400 uppercase tracking-wider">
            Email (read-only)
          </label>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-8 py-3 bg-primary text-white font-sans text-sm tracking-widest uppercase hover:bg-secondary hover:text-primary transition-all duration-500 disabled:opacity-60"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

// ── Wishlist Tab ──────────────────────────────────────────────────────────────
const WishlistTab = () => {
  const { items, fetchWishlist, isLoading } = useWishlistStore();

  useEffect(() => { fetchWishlist(); }, []);

  if (isLoading) return <div className="text-center font-serif text-primary py-10">Loading wishlist...</div>;

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <Heart className="w-12 h-12 text-gray-200 mx-auto mb-4" />
        <p className="font-serif text-xl text-gray-400">Your wishlist is empty.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {items.map(item => (
        <div key={item.id} className="group cursor-pointer">
          <div className="aspect-[3/4] overflow-hidden bg-white mb-3 relative">
            <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          </div>
          <h4 className="font-serif text-sm text-text">{item.name}</h4>
          <p className="text-xs text-gray-500">₹{item.price?.toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
};

// ── Addresses Tab ─────────────────────────────────────────────────────────────
const AddressesTab = () => {
  const [addresses, setAddresses] = useState([]);

  useEffect(() => {
    api.get('/users/addresses').then(r => setAddresses(r.data)).catch(() => {});
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {addresses.map(addr => (
        <div key={addr.id} className={`bg-white p-6 border-2 ${addr.is_default ? 'border-primary' : 'border-gray-100'}`}>
          {addr.is_default && <span className="text-xs bg-primary text-white px-2 py-0.5 uppercase tracking-wider mb-3 inline-block">Default</span>}
          <p className="font-serif text-lg text-text mb-1">{addr.name}</p>
          <p className="text-sm text-gray-500 font-sans">{addr.line1}</p>
          <p className="text-sm text-gray-500 font-sans">{addr.city}, {addr.state} — {addr.pincode}</p>
          <p className="text-sm text-gray-500 font-sans mt-1">{addr.phone}</p>
        </div>
      ))}
      <button className="border-2 border-dashed border-gray-300 p-6 flex flex-col items-center justify-center gap-2 hover:border-primary hover:text-primary transition-colors text-gray-400">
        <MapPin className="w-8 h-8" />
        <span className="font-sans text-sm uppercase tracking-wider">Add New Address</span>
      </button>
    </div>
  );
};

// ── Main Dashboard Component ──────────────────────────────────────────────────
const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabContent = {
    orders: <OrdersTab />,
    profile: <ProfileTab />,
    wishlist: <WishlistTab />,
    addresses: <AddressesTab />,
  };

  return (
    <div className="pt-32 pb-24 bg-background min-h-screen">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-white p-6 mb-6 flex items-center gap-4 shadow-sm">
              <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center">
                <span className="font-script text-3xl text-primary">{user?.name?.[0] || 'U'}</span>
              </div>
              <div>
                <p className="font-serif text-lg text-text">{user?.name || 'Guest'}</p>
                <p className="text-xs text-gray-400 font-sans capitalize">{user?.role || 'member'}</p>
              </div>
            </div>

            <nav className="bg-white shadow-sm">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-6 py-4 text-sm font-sans uppercase tracking-wider transition-all border-l-2 ${
                    activeTab === id
                      ? 'border-primary text-primary bg-primary/5'
                      : 'border-transparent text-gray-500 hover:text-primary hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-6 py-4 text-sm font-sans uppercase tracking-wider text-gray-400 hover:text-red-500 transition-colors border-l-2 border-transparent"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1">
            <h1 className="font-serif text-4xl text-text mb-8 capitalize">{activeTab}</h1>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              >
                {tabContent[activeTab]}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
