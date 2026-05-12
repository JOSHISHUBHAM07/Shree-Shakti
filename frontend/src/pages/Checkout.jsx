import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CreditCard, Smartphone, Building2, Package, Tag } from 'lucide-react';
import useCartStore from '../store/cartStore';
import useOrderStore from '../store/orderStore';
import useAuthStore from '../store/authStore';
import useCouponStore from '../store/couponStore';
import { useToastStore } from '../components/ui/Toast';
import { useNavigate } from 'react-router-dom';
import LotusMotif from '../components/ui/LotusMotif';
import api from '../lib/api';

const inputCls = 'w-full border-b border-sand py-3 bg-transparent outline-none focus:border-primary transition-colors font-sans text-sm text-text placeholder-text/30';
const labelCls = 'block font-sans text-[10px] tracking-heritage uppercase text-text/45 mb-1';

export default function Checkout() {
  const { cartItems, getCartTotal, clearCart } = useCartStore();
  const { initiateRazorpayPayment, isLoading } = useOrderStore();
  const { user, getDisplayName } = useAuthStore();
  const { addToast } = useToastStore();
  const { coupon, discount, validateCoupon, clearCoupon, isValidating, error: couponError } = useCouponStore();
  const navigate = useNavigate();
  
  const subtotal = getCartTotal();
  const total = Math.max(0, subtotal - discount);

  const [form, setForm] = useState({
    firstName: '', lastName: '', address: '', city: '', state: '', pincode: '', phone: ''
  });
  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD'); // Default to COD

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleApplyCoupon = async () => {
    if (await validateCoupon(couponCode, subtotal)) {
      addToast({ type: 'success', title: 'Coupon Applied', message: 'Discount has been applied to your total.' });
    } else {
      addToast({ type: 'error', title: 'Invalid Coupon', message: useCouponStore.getState().error });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cartItems.length) {
      addToast({ type: 'error', title: 'Empty Cart', message: 'Add items before checking out.' });
      return;
    }
    const shippingAddress = { name: `${form.firstName} ${form.lastName}`, ...form };
    const items = cartItems.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }));
    
    if (paymentMethod === 'Razorpay') {
      const result = await initiateRazorpayPayment({ items, shippingAddress, userDetails: { name: getDisplayName(), email: user?.email } });
      if (result.success) {
        clearCart();
        clearCoupon();
        addToast({ type: 'success', title: 'Order Placed! 🎉', message: 'Your order has been confirmed.' });
        navigate('/dashboard');
      } else if (result.message !== 'Payment cancelled.') {
        addToast({ type: 'error', title: 'Payment Failed', message: result.message });
      }
    } else {
      // COD Flow
      try {
        await api.post('/orders/cod', { items, shippingAddress, couponCode: coupon });
        clearCart();
        clearCoupon();
        addToast({ type: 'success', title: 'Order Placed! 🎉', message: 'Your COD order has been confirmed.' });
        navigate('/dashboard');
      } catch (err) {
        addToast({ type: 'error', title: 'Order Failed', message: err.response?.data?.message || 'Failed to place order.' });
      }
    }
  };

  return (
    <div className="pt-28 pb-24 bg-background min-h-screen">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-12">
          <p className="font-sans text-[10px] tracking-royal uppercase text-gold mb-2">Secure Checkout</p>
          <h1 className="font-display font-light text-text" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>Complete Your Order</h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Form */}
          <div className="lg:w-3/5">
            <div className="bg-ivory p-8 md:p-10 shadow-card">
              <h2 className="font-display text-2xl text-text mb-8" style={{ fontWeight: 400 }}>Shipping Address</h2>
              <form onSubmit={handleSubmit} className="space-y-7">
                <div className="grid grid-cols-2 gap-6">
                  <div><label className={labelCls}>First Name</label><input name="firstName" value={form.firstName} onChange={handleChange} required className={inputCls} /></div>
                  <div><label className={labelCls}>Last Name</label><input name="lastName" value={form.lastName} onChange={handleChange} required className={inputCls} /></div>
                </div>
                <div><label className={labelCls}>Street Address</label><input name="address" value={form.address} onChange={handleChange} required className={inputCls} /></div>
                <div className="grid grid-cols-3 gap-6">
                  <div><label className={labelCls}>City</label><input name="city" value={form.city} onChange={handleChange} required className={inputCls} /></div>
                  <div><label className={labelCls}>State</label><input name="state" value={form.state} onChange={handleChange} required className={inputCls} /></div>
                  <div><label className={labelCls}>PIN Code</label><input name="pincode" value={form.pincode} onChange={handleChange} required className={inputCls} /></div>
                </div>
                <div><label className={labelCls}>Phone</label><input name="phone" type="tel" value={form.phone} onChange={handleChange} required className={inputCls} /></div>

                {/* Payment methods */}
                <div className="pt-4">
                  <p className="font-sans text-[10px] tracking-heritage uppercase text-text/45 mb-4">Payment Method</p>
                  <div className="flex gap-4 mb-6">
                    <label className={`flex-1 flex items-center gap-3 p-4 border cursor-pointer transition-colors ${paymentMethod === 'COD' ? 'border-primary bg-primary/5' : 'border-sand hover:border-primary/50'}`}>
                      <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} className="accent-primary" />
                      <Package className="w-5 h-5 text-text/60" />
                      <div>
                        <p className="font-display text-sm text-text">Cash on Delivery</p>
                        <p className="font-sans text-[10px] text-text/50">Pay when order arrives</p>
                      </div>
                    </label>
                    <label className={`flex-1 flex items-center gap-3 p-4 border cursor-pointer transition-colors ${paymentMethod === 'Razorpay' ? 'border-primary bg-primary/5' : 'border-sand hover:border-primary/50'}`}>
                      <input type="radio" name="paymentMethod" value="Razorpay" checked={paymentMethod === 'Razorpay'} onChange={() => setPaymentMethod('Razorpay')} className="accent-primary" />
                      <CreditCard className="w-5 h-5 text-text/60" />
                      <div>
                        <p className="font-display text-sm text-text">Pay Online</p>
                        <p className="font-sans text-[10px] text-text/50">UPI, Cards, Net Banking</p>
                      </div>
                    </label>
                  </div>
                  
                  {paymentMethod === 'Razorpay' && (
                    <div className="flex items-center gap-2 text-xs text-text/40 mb-6">
                      <ShieldCheck className="w-4 h-4 text-green-500" />
                      <span>All transactions are encrypted & secured by Razorpay</span>
                    </div>
                  )}
                  
                  <div className="h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent mb-6" />
                  <button type="submit" disabled={isLoading || !cartItems.length}
                    className="w-full py-4 font-sans text-sm tracking-royal uppercase transition-all duration-500 hover:shadow-gold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 relative overflow-hidden group"
                    style={{ background: '#6B1A1A', color: '#F5EFE6' }}>
                    <div className="absolute inset-0 bg-gradient-gold opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <span className="relative z-10">
                      {isLoading ? 'Processing...' : paymentMethod === 'COD' ? `Place Order (COD)` : `Pay ₹${total.toLocaleString()}`}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:w-2/5">
            <div className="bg-ivory p-8 shadow-card sticky top-28">
              <h2 className="font-display text-xl text-text mb-6" style={{ fontWeight: 400 }}>Order Summary</h2>
              <div className="space-y-5 mb-6">
                {cartItems.map((item) => (
                  <div key={item.cartItemId} className="flex gap-4">
                    <div className="w-16 h-20 bg-sand overflow-hidden flex-shrink-0 relative">
                      <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                      <span className="absolute -top-1.5 -right-1.5 bg-primary text-ivory text-[9px] rounded-full w-5 h-5 flex items-center justify-center">{item.quantity}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-[9px] tracking-heritage uppercase text-text/35">{item.category}</p>
                      <h3 className="font-display text-sm text-text leading-tight mt-0.5">{item.name}</h3>
                      {item.size && <p className="font-sans text-xs text-text/40 mt-0.5">Size: {item.size}</p>}
                      <p className="font-display text-sm text-primary mt-1">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-sand pt-5 space-y-4">
                {/* Coupon Code Section */}
                <div>
                  <label className={labelCls}>Have a coupon?</label>
                  <div className="flex gap-2">
                    <input 
                      value={couponCode} 
                      onChange={(e) => setCouponCode(e.target.value)} 
                      placeholder="Enter code" 
                      className="flex-1 border-b border-sand py-2 bg-transparent outline-none focus:border-primary font-sans text-sm"
                      disabled={!!coupon}
                    />
                    {coupon ? (
                      <button type="button" onClick={clearCoupon} className="text-primary text-xs font-sans tracking-widest uppercase">Remove</button>
                    ) : (
                      <button type="button" onClick={handleApplyCoupon} disabled={isValidating || !couponCode} className="text-text/60 hover:text-primary transition-colors text-xs font-sans tracking-widest uppercase disabled:opacity-50">Apply</button>
                    )}
                  </div>
                  {couponError && <p className="text-red-500 text-[10px] mt-1 font-sans">{couponError}</p>}
                </div>

                <div className="flex justify-between font-sans text-sm text-text/50">
                  <span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between font-sans text-sm text-green-600">
                    <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> Discount ({coupon})</span>
                    <span>-₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between font-sans text-sm text-text/50">
                  <span>Shipping</span><span className="text-green-600">Free</span>
                </div>
                <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
                <div className="flex justify-between items-baseline">
                  <span className="font-display text-base text-text">Total</span>
                  <span className="font-display text-2xl text-text">₹{total.toLocaleString()}</span>
                </div>
              </div>
              <div className="mt-6 flex flex-col items-center gap-2">
                <LotusMotif size={28} color="#C9A84C" opacity={0.3} animate={false} />
                <p className="font-display italic text-text/25 text-sm text-center" style={{ fontWeight: 300 }}>
                  "Crafted by tradition. Delivered with love."
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
