import React, { useState } from 'react';
import useCartStore from '../store/cartStore';
import useOrderStore from '../store/orderStore';
import useAuthStore from '../store/authStore';
import { useToastStore } from '../components/ui/Toast';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCartStore();
  const { initiateRazorpayPayment, isLoading } = useOrderStore();
  const { user, getDisplayName, getToken } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const total = getCartTotal();

  const [form, setForm] = useState({
    firstName: '', lastName: '', address: '',
    city: '', state: '', pincode: '', phone: ''
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cartItems.length) {
      addToast({ type: 'error', title: 'Empty Cart', message: 'Add items before checking out.' });
      return;
    }
    const shippingAddress = { name: `${form.firstName} ${form.lastName}`, ...form };
    const items = cartItems.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }));
    const userDetails = { name: getDisplayName(), email: user?.email };

    const result = await initiateRazorpayPayment({ items, shippingAddress, userDetails });
    if (result.success) {
      clearCart();
      addToast({ type: 'success', title: 'Order Placed! 🎉', message: 'Your order has been confirmed.' });
      navigate('/dashboard');
    } else if (result.message !== 'Payment cancelled.') {
      addToast({ type: 'error', title: 'Payment Failed', message: result.message });
    }
  };

  const inputClass = "w-full border-b border-gray-300 py-2.5 bg-transparent outline-none focus:border-primary transition-colors text-sm text-text";
  const labelClass = "block text-xs text-gray-400 uppercase tracking-wider mb-1";

  return (
    <div className="pt-32 pb-24 bg-background min-h-screen">
      <div className="container mx-auto px-6 max-w-6xl">
        <h1 className="font-serif text-4xl text-text mb-12">Secure Checkout</h1>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* ── Form ─────────────────────────────────────────────── */}
          <div className="lg:w-2/3">
            <div className="bg-white p-8 shadow-sm">
              <h2 className="font-serif text-2xl mb-8">Shipping Address</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className={labelClass}>First Name</label>
                    <input name="firstName" value={form.firstName} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Last Name</label>
                    <input name="lastName" value={form.lastName} onChange={handleChange} required className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Street Address</label>
                  <input name="address" value={form.address} onChange={handleChange} required className={inputClass} />
                </div>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <label className={labelClass}>City</label>
                    <input name="city" value={form.city} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>State</label>
                    <input name="state" value={form.state} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>PIN Code</label>
                    <input name="pincode" value={form.pincode} onChange={handleChange} required className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Phone</label>
                  <input name="phone" type="tel" value={form.phone} onChange={handleChange} required className={inputClass} />
                </div>

                {/* ── Razorpay CTA ────────────────────────────────── */}
                <div className="pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-5">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span>Payments secured by Razorpay · UPI · Cards · NetBanking</span>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading || !cartItems.length}
                    className="w-full py-4 bg-primary text-white font-sans text-sm tracking-[0.15em] uppercase hover:bg-secondary hover:text-primary transition-all duration-500 shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                  >
                    {isLoading ? (
                      <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
                    ) : (
                      <>Pay ₹{total.toLocaleString()} with Razorpay</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* ── Order Summary ─────────────────────────────────────── */}
          <div className="lg:w-1/3">
            <div className="bg-white p-8 shadow-sm sticky top-32">
              <h2 className="font-serif text-2xl mb-6">Order Summary</h2>
              <div className="space-y-4 mb-6">
                {cartItems.map(item => (
                  <div key={item.cartItemId} className="flex gap-4">
                    <div className="w-14 h-18 bg-background overflow-hidden relative flex-shrink-0">
                      <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                      <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{item.quantity}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-sm text-text truncate">{item.name}</h3>
                      {item.size && <p className="text-xs text-gray-400 mt-0.5">Size: {item.size}</p>}
                      <p className="text-sm font-medium mt-1">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-5 space-y-2">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span><span>₹{total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Shipping</span><span className="text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-base font-serif text-text pt-3 border-t border-gray-100">
                  <span>Total</span><span>₹{total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
