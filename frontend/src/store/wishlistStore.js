import { create } from 'zustand';
import api from '../lib/api';

const useWishlistStore = create((set, get) => ({
  items: [],
  isLoading: false,

  // ── Fetch wishlist (called on login / dashboard load) ────────────────────────
  fetchWishlist: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/users/wishlist');
      set({ items: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  // ── Toggle product in wishlist ───────────────────────────────────────────────
  toggleWishlist: async (productId) => {
    try {
      await api.post('/users/wishlist', { productId });
      // Fetch fresh wishlist to get full product data
      const { data } = await api.get('/users/wishlist');
      set({ items: data });
    } catch {
      // ignore
    }
  },

  isWishlisted: (productId) => get().items.some(p => p.id === productId),
}));

export default useWishlistStore;
