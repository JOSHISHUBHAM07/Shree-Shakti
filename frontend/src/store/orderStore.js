import { create } from 'zustand';
import api from '../lib/api';

// Dynamically load the Razorpay script
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) return resolve(true);
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const useOrderStore = create((set, get) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,

  // ── Razorpay Payment Flow ─────────────────────────────────────────────────────
  // 1. Create Razorpay order on backend → 2. Open Razorpay modal → 3. Verify signature
  initiateRazorpayPayment: async ({ items, shippingAddress, userDetails }) => {
    set({ isLoading: true, error: null });
    try {
      // Step 1: Load Razorpay script
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        set({ isLoading: false, error: 'Razorpay SDK failed to load.' });
        return { success: false, message: 'Razorpay SDK failed to load.' };
      }

      // Step 2: Create Razorpay order via backend
      const { data: orderData } = await api.post('/orders/create-razorpay-order', { items });

      // Step 3: Open Razorpay modal
      return new Promise((resolve) => {
        const options = {
          key: orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: orderData.amount,
          currency: orderData.currency || 'INR',
          name: 'Shree Shakti',
          description: 'Premium Indian Fashion',
          image: '/favicon.ico',
          order_id: orderData.razorpayOrderId,
          prefill: {
            name: userDetails?.name || '',
            email: userDetails?.email || '',
            contact: shippingAddress?.phone || '',
          },
          theme: { color: '#B11226' },
          modal: { ondismiss: () => resolve({ success: false, message: 'Payment cancelled.' }) },
          handler: async (response) => {
            // Step 4: Verify payment on backend
            try {
              const verifyRes = await api.post('/orders/verify-payment', {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                items,
                shippingAddress,
              });
              const order = verifyRes.data.order;
              set((state) => ({ orders: [order, ...state.orders], currentOrder: order, isLoading: false }));
              resolve({ success: true, order });
            } catch (err) {
              set({ isLoading: false, error: 'Payment verification failed.' });
              resolve({ success: false, message: 'Payment verification failed.' });
            }
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (response) => {
          set({ isLoading: false, error: response.error.description });
          resolve({ success: false, message: response.error.description });
        });
        rzp.open();
        set({ isLoading: false });
      });
    } catch (err) {
      const message = err.response?.data?.message || 'Payment setup failed.';
      set({ isLoading: false, error: message });
      return { success: false, message };
    }
  },

  // ── Fetch user's orders ───────────────────────────────────────────────────────
  fetchMyOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get('/orders/my');
      set({ orders: data, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch orders.', isLoading: false });
    }
  },

  // ── Admin: Fetch all orders ───────────────────────────────────────────────────
  fetchAllOrders: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/orders');
      // Response is { orders: [], total, page, totalPages }
      const orders = Array.isArray(data) ? data : (data?.orders || []);
      set({ orders, isLoading: false });
    } catch {
      set({ orders: [], isLoading: false });
    }
  },

  // ── Admin: Update order status ────────────────────────────────────────────────
  updateOrderStatus: async (id, status) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      set((state) => ({
        orders: state.orders.map(o => o.id === id ? { ...o, status: data.status } : o),
      }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to update status.' };
    }
  },
}));

export default useOrderStore;
