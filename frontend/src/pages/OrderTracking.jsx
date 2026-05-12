import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import { Package, CheckCircle2, Clock, Truck, Home, MapPin, ArrowLeft, Phone } from 'lucide-react';
import useOrderStore from '../store/orderStore';
import LotusMotif from '../components/ui/LotusMotif';

const STEPS = [
  { key: 'pending', label: 'Order Placed', icon: Package, desc: 'We have received your order' },
  { key: 'processing', label: 'Confirmed', icon: CheckCircle2, desc: 'Order confirmed and being prepared' },
  { key: 'shipped', label: 'Shipped', icon: Truck, desc: 'Your order is on the way' },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: MapPin, desc: 'Your package is nearby!' },
  { key: 'delivered', label: 'Delivered', icon: Home, desc: 'Package delivered successfully' },
];

const STATUS_ORDER = ['pending', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

export default function OrderTracking() {
  const { id } = useParams();
  const { orders, fetchMyOrders, isLoading } = useOrderStore();
  const order = orders.find(o => o.id === id);

  useEffect(() => { window.scrollTo(0, 0); if (!orders.length) fetchMyOrders(); }, []);

  const currentStepIndex = order ? STATUS_ORDER.indexOf(order.status) : 0;

  const getDeliveryDate = () => {
    if (!order?.created_at) return 'Calculating...';
    const d = new Date(order.created_at);
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  return (
    <div className="pt-28 pb-24 bg-background min-h-screen">
      <div className="max-w-3xl mx-auto px-6">
        <Link to="/dashboard" className="flex items-center gap-2 font-sans text-xs tracking-heritage uppercase text-text/40 hover:text-primary transition-colors mb-8">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
        </Link>

        {isLoading ? (
          <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="shimmer h-20" />)}</div>
        ) : !order ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <LotusMotif size={70} color="#C9A84C" opacity={0.25} />
            <p className="font-display italic text-text/30 text-2xl" style={{ fontWeight: 300 }}>Order not found</p>
            <Link to="/dashboard" className="font-sans text-xs text-primary tracking-heritage uppercase hover:text-gold">View My Orders →</Link>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-ivory p-7 shadow-card mb-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="font-sans text-[10px] tracking-royal uppercase text-gold mb-1">Order Tracking</p>
                  <h1 className="font-display text-2xl text-text" style={{ fontWeight: 400 }}>
                    #{id?.slice(0, 8)?.toUpperCase()}
                  </h1>
                  <p className="font-sans text-xs text-text/40 mt-1">
                    Placed on {order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-sans text-xs text-text/40 mb-1">Expected Delivery</p>
                  <p className="font-display text-lg text-text" style={{ fontWeight: 400 }}>{getDeliveryDate()}</p>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-ivory p-7 shadow-card mb-8">
              <h2 className="font-display text-xl text-text mb-8" style={{ fontWeight: 400 }}>Shipment Progress</h2>
              <div className="relative">
                {/* Progress line */}
                <div className="absolute left-5 top-5 bottom-5 w-px bg-sand" />
                <motion.div
                  className="absolute left-5 top-5 w-px bg-gradient-to-b from-gold to-primary"
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.min(currentStepIndex / (STEPS.length - 1) * 100, 100)}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                />

                <div className="space-y-8">
                  {STEPS.map((step, i) => {
                    const isComplete = i <= currentStepIndex;
                    const isCurrent = i === currentStepIndex;
                    const Icon = step.icon;
                    return (
                      <motion.div key={step.key} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 + 0.3 }}
                        className="flex items-start gap-6 relative">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-500 ${
                          isComplete ? 'bg-primary shadow-maroon' : 'bg-sand'
                        } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}>
                          <Icon className={`w-4 h-4 ${isComplete ? 'text-ivory' : 'text-text/30'}`} />
                        </div>
                        <div className={`flex-1 pb-2 ${!isComplete ? 'opacity-40' : ''}`}>
                          <div className="flex items-center gap-3">
                            <p className={`font-sans text-sm font-medium ${isCurrent ? 'text-primary' : isComplete ? 'text-text' : 'text-text/50'}`}>{step.label}</p>
                            {isCurrent && <span className="font-sans text-[9px] tracking-heritage uppercase bg-primary/10 text-primary px-2 py-0.5">Current</span>}
                          </div>
                          <p className="font-sans text-xs text-text/45 mt-0.5">{step.desc}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Items */}
            {order.items?.length > 0 && (
              <div className="bg-ivory p-7 shadow-card mb-8">
                <h2 className="font-display text-xl text-text mb-5" style={{ fontWeight: 400 }}>Items in this Order</h2>
                <div className="space-y-4">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-16 h-20 bg-sand overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="font-display text-base text-text" style={{ fontWeight: 400 }}>{item.name}</p>
                        <p className="font-sans text-xs text-text/40">Qty: {item.quantity} {item.size ? `· Size: ${item.size}` : ''}</p>
                        <p className="font-display text-sm text-primary mt-1">₹{(item.price * item.quantity)?.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 pt-5 border-t border-sand flex justify-between">
                  <span className="font-sans text-sm text-text/50">Order Total</span>
                  <span className="font-display text-xl text-text">₹{order.total?.toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* Support */}
            <div className="flex gap-4 flex-col sm:flex-row">
              <Link to="/contact" className="flex-1 py-3 flex items-center justify-center gap-2 border border-sand font-sans text-xs tracking-heritage uppercase text-text/60 hover:border-primary hover:text-primary transition-all">
                <Phone className="w-3.5 h-3.5" /> Need Help?
              </Link>
              <Link to="/shop" className="flex-1 py-3 flex items-center justify-center font-sans text-xs tracking-heritage uppercase text-ivory" style={{ background: '#6B1A1A' }}>
                Continue Shopping
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
