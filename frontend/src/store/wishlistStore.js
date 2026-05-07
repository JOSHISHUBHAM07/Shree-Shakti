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
    const isWishlisted = get().items.some(p => p.id === productId);
    // Optimistic update
    set((state) => ({
      items: isWishlisted
        ? state.items.filter(p => p.id !== productId)
        : [...state.items, { id: productId }],
    }));
    try {
      await api.post('/users/wishlist', { productId });
    } catch {
      // Revert on error
      set((state) => ({
        items: isWishlisted
          ? [...state.items, { id: productId }]
          : state.items.filter(p => p.id !== productId),
      }));
    }
  },

  isWishlisted: (productId) => get().items.some(p => p.id === productId),
}));

export default useWishlistStore;
