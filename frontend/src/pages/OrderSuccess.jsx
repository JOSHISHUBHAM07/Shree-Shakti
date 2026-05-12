import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, Truck, MapPin, Share2 } from 'lucide-react';
import LotusMotif from '../components/ui/LotusMotif';
import useOrderStore from '../store/orderStore';

const getDeliveryDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

export default function OrderSuccess() {
  const { id } = useParams();
  const { currentOrder, orders } = useOrderStore();
  const order = currentOrder || orders.find(o => o.id === id);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="pt-24 pb-24 min-h-screen bg-ivory flex items-center justify-center px-6">
      <div className="w-full max-w-2xl">
        {/* Success animation */}
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.2 }}
          className="flex justify-center mb-8">
          <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: 'rgba(201,168,76,0.15)' }}>
            <CheckCircle2 className="w-12 h-12 text-gold" />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="text-center mb-10">
          <p className="font-sans text-[10px] tracking-royal uppercase text-gold mb-3">Order Confirmed</p>
          <h1 className="font-display font-light text-text mb-3" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
            Thank You for Your Order!
          </h1>
          <p className="font-sans text-sm text-text/50">
            Your order has been placed successfully. You will receive a confirmation email shortly.
          </p>
          {(id || order?.id) && (
            <p className="font-sans text-xs text-text/40 mt-2">
              Order ID: <span className="font-medium text-text/60">#{(id || order?.id)?.slice(0, 8)?.toUpperCase()}</span>
            </p>
          )}
        </motion.div>

        {/* Delivery info */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="bg-white border border-sand p-6 mb-6">
          <div className="flex items-center gap-3 mb-5 pb-5 border-b border-sand">
            <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
              <Truck className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-sans text-xs tracking-heritage uppercase text-text/40">Estimated Delivery</p>
              <p className="font-display text-lg text-text" style={{ fontWeight: 400 }}>{getDeliveryDate()}</p>
            </div>
          </div>

          {/* Order items (if available) */}
          {order?.items?.length > 0 && (
            <div className="space-y-4">
              {order.items.map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-14 h-16 bg-sand overflow-hidden flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-display text-sm text-text" style={{ fontWeight: 400 }}>{item.name}</p>
                    <p className="font-sans text-xs text-text/40">Qty: {item.quantity} {item.size ? `· Size: ${item.size}` : ''}</p>
                    <p className="font-display text-sm text-primary mt-0.5">₹{(item.price * item.quantity)?.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {order?.total && (
            <div className="mt-5 pt-5 border-t border-sand flex justify-between">
              <span className="font-sans text-sm text-text/50">Total Paid</span>
              <span className="font-display text-xl text-text">₹{order.total?.toLocaleString()}</span>
            </div>
          )}
        </motion.div>

        {/* Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-4">
          <Link to={`/orders/${id || order?.id}`}
            className="flex-1 py-3.5 flex items-center justify-center gap-2 font-sans text-xs tracking-heritage uppercase border border-primary text-primary hover:bg-primary hover:text-ivory transition-all duration-300">
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <Link to="/shop"
            className="flex-1 py-3.5 flex items-center justify-center gap-2 font-sans text-xs tracking-heritage uppercase text-ivory transition-all duration-300"
            style={{ background: '#6B1A1A' }}>
            Continue Shopping
          </Link>
        </motion.div>

        {/* Cultural quote */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="text-center mt-12">
          <LotusMotif size={36} color="#C9A84C" opacity={0.3} className="mx-auto mb-3" animate={false} />
          <p className="font-display italic text-text/25 text-base" style={{ fontWeight: 300 }}>
            "Every purchase supports an artisan family. Thank you for wearing heritage."
          </p>
        </motion.div>
      </div>
    </div>
  );
}
