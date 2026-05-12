import React, { useState } from 'react';
import { X, Minus, Plus, ShoppingBag, Tag, ArrowRight, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import useCartStore from '../../store/cartStore';
import LotusMotif from '../ui/LotusMotif';
import { useToastStore } from '../ui/Toast';

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCartStore();
  const { addToast } = useToastStore();
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const total = getCartTotal();
  const discount = couponApplied ? Math.round(total * 0.1) : 0;
  const finalTotal = total - discount;

  const handleApplyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'HERITAGE10') {
      setCouponApplied(true);
      addToast({ type: 'success', title: '🎉 Coupon Applied!', message: '10% off applied to your order.' });
    } else {
      addToast({ type: 'error', title: 'Invalid Coupon', message: 'Try HERITAGE10 for 10% off.' });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-maroon-dark/50 backdrop-blur-sm z-[60]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-[420px] z-[70] flex flex-col"
            style={{ background: '#F5EFE6' }}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-sand/60 flex items-center justify-between flex-shrink-0"
              style={{ background: '#2A0808' }}>
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-gold" />
                <h2 className="font-display text-lg text-ivory" style={{ fontWeight: 400 }}>Your Cart</h2>
                {cartItems.length > 0 && (
                  <span className="font-sans text-xs text-gold/60">({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {cartItems.length > 0 && (
                  <button onClick={() => { clearCart?.(); addToast({ type: 'info', title: 'Cart cleared' }); }}
                    className="text-ivory/30 hover:text-ivory/70 transition-colors" title="Clear cart">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center text-ivory/50 hover:text-gold transition-colors rounded-full hover:bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 scrollbar-hide">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-5 text-center py-16">
                  <LotusMotif size={72} color="#C9A84C" opacity={0.25} />
                  <div>
                    <p className="font-display text-xl text-text/40 mb-2" style={{ fontWeight: 300 }}>
                      Your cart awaits something beautiful
                    </p>
                    <p className="font-sans text-xs text-text/30 tracking-heritage uppercase">
                      Discover our handcrafted collections
                    </p>
                  </div>
                  <Link to="/shop" onClick={onClose}
                    className="inline-flex items-center gap-2 px-7 py-3 font-sans text-xs tracking-heritage uppercase text-ivory hover:shadow-gold transition-all duration-500"
                    style={{ background: '#6B1A1A' }}>
                    Browse Collections <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cartItems.map((item) => (
                    <motion.div
                      key={item.cartItemId}
                      layout
                      initial={{ opacity: 0, x: 20, height: 0 }}
                      animate={{ opacity: 1, x: 0, height: 'auto' }}
                      exit={{ opacity: 0, x: 20, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex gap-4 overflow-hidden"
                    >
                      {/* Product image */}
                      <Link to={`/product/${item.id}`} onClick={onClose}
                        className="w-20 h-28 flex-shrink-0 bg-sand overflow-hidden rounded-sm">
                        <img
                          src={item.image || '/assets/placeholder.png'}
                          alt={item.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          onError={(e) => { e.target.src = '/assets/collection_bridal.png'; }}
                        />
                      </Link>

                      {/* Info */}
                      <div className="flex flex-col justify-between flex-1 py-1 min-w-0">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <div className="min-w-0">
                              <p className="font-sans text-[9px] tracking-heritage uppercase text-text/40 mb-0.5 truncate">{item.category}</p>
                              <Link to={`/product/${item.id}`} onClick={onClose}>
                                <h3 className="font-display text-sm text-text leading-tight hover:text-primary transition-colors line-clamp-2" style={{ fontWeight: 400 }}>
                                  {item.name}
                                </h3>
                              </Link>
                            </div>
                            <button onClick={() => removeFromCart(item.cartItemId)}
                              className="text-text/25 hover:text-red-500 transition-colors ml-1 flex-shrink-0 mt-0.5">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {item.size && (
                            <p className="font-sans text-[10px] text-text/40 mt-1">
                              Size: <span className="text-text/60">{item.size}</span>
                            </p>
                          )}
                          <p className="font-display text-sm text-primary mt-1">
                            ₹{(item.price * item.quantity).toLocaleString()}
                          </p>
                        </div>

                        {/* Quantity */}
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center border border-sand/80 rounded-sm overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center text-text/40 hover:text-primary hover:bg-sand transition-colors"
                            >
                              <Minus className="w-2.5 h-2.5" />
                            </button>
                            <span className="w-8 text-center font-sans text-sm text-text select-none">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center text-text/40 hover:text-primary hover:bg-sand transition-colors"
                            >
                              <Plus className="w-2.5 h-2.5" />
                            </button>
                          </div>
                          <span className="font-sans text-[10px] text-text/30">each ₹{item.price?.toLocaleString()}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="px-6 py-5 border-t border-sand/60 flex-shrink-0" style={{ background: '#FAF6F0' }}>
                {/* Coupon */}
                <div className="flex gap-2 mb-4">
                  <div className={`flex-1 flex items-center gap-2 border px-3 py-2 transition-colors ${couponApplied ? 'border-green-400 bg-green-50' : 'border-sand'}`}>
                    <Tag className={`w-3.5 h-3.5 flex-shrink-0 ${couponApplied ? 'text-green-500' : 'text-text/30'}`} />
                    <input
                      value={coupon} onChange={e => { setCoupon(e.target.value); setCouponApplied(false); }}
                      placeholder={couponApplied ? 'HERITAGE10 applied ✓' : 'Coupon code'}
                      className="bg-transparent flex-1 font-sans text-sm text-text placeholder-text/30 outline-none min-w-0"
                      disabled={couponApplied}
                    />
                  </div>
                  <button onClick={handleApplyCoupon} disabled={couponApplied || !coupon.trim()}
                    className="px-4 py-2 font-sans text-xs tracking-heritage uppercase disabled:opacity-40 transition-all hover:bg-primary hover:text-ivory"
                    style={{ background: couponApplied ? '#16a34a' : '#E8DDD0', color: couponApplied ? '#fff' : '#1C1C1C' }}>
                    {couponApplied ? '✓' : 'Apply'}
                  </button>
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent mb-4" />

                {/* Totals */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between">
                    <span className="font-sans text-xs text-text/50">Subtotal</span>
                    <span className="font-sans text-sm text-text">₹{total.toLocaleString()}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span className="font-sans text-xs">Coupon (HERITAGE10)</span>
                      <span className="font-sans text-sm">−₹{discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="font-sans text-xs text-text/50">Shipping</span>
                    <span className="font-sans text-xs text-green-600">{finalTotal >= 2000 ? 'Free' : '₹99'}</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-sand/60">
                    <span className="font-sans text-xs tracking-heritage uppercase text-text/60">Total</span>
                    <span className="font-display text-xl text-text" style={{ fontWeight: 400 }}>
                      ₹{(finalTotal + (finalTotal < 2000 ? 99 : 0)).toLocaleString()}
                    </span>
                  </div>
                </div>

                {finalTotal < 2000 && (
                  <p className="font-sans text-[10px] text-gold/80 mb-3 text-center">
                    Add ₹{(2000 - finalTotal).toLocaleString()} more for free shipping!
                  </p>
                )}

                <Link to="/checkout" onClick={onClose}
                  className="w-full flex items-center justify-center gap-2 py-4 font-sans text-xs tracking-royal uppercase transition-all duration-500 relative overflow-hidden group"
                  style={{ background: '#6B1A1A', color: '#F5EFE6' }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-gold-dark to-gold opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="relative z-10 group-hover:text-maroon-dark transition-colors duration-500">
                    Checkout
                  </span>
                  <ArrowRight className="relative z-10 w-4 h-4 group-hover:text-maroon-dark group-hover:translate-x-1 transition-all duration-500" />
                </Link>

                <Link to="/shop" onClick={onClose}
                  className="w-full mt-2 block text-center py-2.5 font-sans text-xs text-text/40 hover:text-primary transition-colors tracking-heritage uppercase">
                  Continue Shopping
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
