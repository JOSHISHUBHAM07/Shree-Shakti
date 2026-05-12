import { create } from 'zustand';
import api from '../lib/api';

const useCouponStore = create((set, get) => ({
  coupon: null,
  discount: 0,
  isValidating: false,
  error: null,

  validateCoupon: async (code, cartTotal) => {
    if (!code) {
      set({ error: 'Please enter a coupon code.' });
      return false;
    }
    
    set({ isValidating: true, error: null });
    try {
      const { data } = await api.post('/coupons/validate', { code, cartTotal });
      set({ coupon: data.code, discount: data.discount, isValidating: false });
      return true;
    } catch (err) {
      set({ 
        error: err.response?.data?.message || 'Invalid coupon code.', 
        isValidating: false,
        coupon: null,
        discount: 0
      });
      return false;
    }
  },

  clearCoupon: () => set({ coupon: null, discount: 0, error: null }),
  
  // Need to call this whenever cart changes to ensure min_order is still met
  revalidateCoupon: async (cartTotal) => {
    const { coupon } = get();
    if (coupon) {
      await get().validateCoupon(coupon, cartTotal);
    }
  }
}));

export default useCouponStore;
