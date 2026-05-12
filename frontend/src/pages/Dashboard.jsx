import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Package, Heart, User, Clock } from 'lucide-react';
import useAuthStore from '../store/authStore';
import useOrderStore from '../store/orderStore';
import LotusMotif from '../components/ui/LotusMotif';

const STATUS_COLOR = {
  pending: 'text-amber-600 bg-amber-50',
  processing: 'text-blue-600 bg-blue-50',
  shipped: 'text-indigo-600 bg-indigo-50',
  out_for_delivery: 'text-purple-600 bg-purple-50',
  delivered: 'text-green-600 bg-green-50',
  cancelled: 'text-red-500 bg-red-50',
  returned: 'text-orange-600 bg-orange-50',
};

export default function Dashboard() {
  const { user, getDisplayName, getAvatar } = useAuthStore();
  const { orders, fetchMyOrders, isLoading } = useOrderStore();
  const displayName = getDisplayName?.() || 'Patron';
  const avatar = getAvatar?.();

  useEffect(() => { window.scrollTo(0, 0); fetchMyOrders(); }, []);

  return (
    <div className="pt-28 pb-24 bg-background min-h-screen">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <p className="font-sans text-[10px] tracking-royal uppercase text-gold mb-2">My Account</p>
            <h1 className="font-display font-light text-text" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
              Welcome, <span className="italic">{displayName}</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 p-5 bg-ivory shadow-card">
            {avatar
              ? <img src={avatar} alt={displayName} className="w-14 h-14 rounded-full object-cover ring-2 ring-gold/30" />
              : <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: '#6B1A1A' }}>
                  <span className="font-script text-2xl text-gold">{displayName[0]}</span>
                </div>
            }
            <div>
              <p className="font-display text-lg text-text">{displayName}</p>
              <p className="font-sans text-xs text-text/40">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {[
            { icon: Package, label: 'My Orders', count: orders.length, to: '#orders' },
            { icon: Heart, label: 'Wishlist', count: null, to: '/wishlist' },
            { icon: User, label: 'Profile', count: null, to: '/profile' },
            { icon: Clock, label: 'Track Order', count: null, to: orders[0] ? `/orders/${orders[0].id}` : '#orders' },
          ].map(({ icon: Icon, label, count, to }) => (
            <Link key={label} to={to}
              className="p-6 bg-ivory shadow-card hover:shadow-card-hover transition-all duration-500 group flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-sand group-hover:bg-primary/10 transition-colors">
                <Icon className="w-5 h-5 text-primary/60 group-hover:text-primary transition-colors" />
              </div>
              <span className="font-sans text-xs tracking-heritage uppercase text-text/60 group-hover:text-text transition-colors">{label}</span>
              {count !== null && <span className="font-display text-xl text-primary">{count}</span>}
            </Link>
          ))}
        </div>

        {/* Orders */}
        <div id="orders">
          <div className="flex items-center gap-4 mb-8">
            <h2 className="font-display text-2xl text-text" style={{ fontWeight: 400 }}>Order History</h2>
            <div className="flex-1 h-px bg-gradient-to-r from-gold/30 to-transparent" />
          </div>

          {isLoading && (
            <div className="space-y-4">
              {[1,2,3].map(i => <div key={i} className="shimmer h-24 w-full" />)}
            </div>
          )}

          {!isLoading && orders.length === 0 && (
            <div className="flex flex-col items-center py-20 gap-6 bg-ivory shadow-card">
              <LotusMotif size={70} color="#C9A84C" opacity={0.25} />
              <p className="font-display italic text-text/30 text-2xl" style={{ fontWeight: 300 }}>No orders yet</p>
              <Link to="/shop" className="font-sans text-xs tracking-heritage uppercase text-primary hover:text-gold transition-colors">
                Start Shopping →
              </Link>
            </div>
          )}

          {!isLoading && orders.length > 0 && (
            <div className="space-y-4">
              {orders.map((order, i) => (
                <motion.div key={order.id}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className="bg-ivory p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-card-hover transition-all duration-500 group">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-sans text-xs tracking-heritage uppercase text-text/40">Order #{order.id?.slice(0, 8)?.toUpperCase()}</p>
                      <span className={`font-sans text-[10px] px-2 py-0.5 rounded-full capitalize ${STATUS_COLOR[order.status] || 'text-text/50 bg-sand'}`}>
                        {order.status?.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="font-display text-lg text-text" style={{ fontWeight: 400 }}>
                      {order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
                    </p>
                    <p className="font-sans text-xs text-text/40 mt-1">
                      {order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="text-right">
                      <p className="font-display text-2xl text-primary">₹{Number(order.total_amount || 0).toLocaleString()}</p>
                      <p className="font-sans text-xs text-text/40 mt-1">via {order.payment_method || 'Razorpay'}</p>
                    </div>
                    <Link to={`/orders/${order.id}`}
                      className="px-4 py-2 border border-sand font-sans text-xs tracking-heritage uppercase text-text/60 hover:border-primary hover:text-primary transition-all whitespace-nowrap">
                      Track →
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
