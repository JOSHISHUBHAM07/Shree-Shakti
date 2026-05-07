import { create } from 'zustand';
import api from '../lib/api';

const useProductStore = create((set) => ({
  products: [],
  categories: [],
  currentProduct: null,
  isLoading: false,
  error: null,
  pagination: { total: 0, page: 1, totalPages: 1 },

  // ── Fetch products with optional filters ────────────────────────────────────
  fetchProducts: async ({ category, search, page = 1, limit = 12, sort } = {}) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.set('category', category);
      if (search) params.set('search', search);
      if (sort) params.set('sort', sort);
      params.set('page', page);
      params.set('limit', limit);

      const { data } = await api.get(`/products?${params.toString()}`);
      set({
        products: data.products,
        pagination: { total: data.total, page: data.page, totalPages: data.totalPages },
        isLoading: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch products.', isLoading: false });
    }
  },

  // ── Fetch single product ────────────────────────────────────────────────────
  fetchProductById: async (id) => {
    set({ isLoading: true, error: null, currentProduct: null });
    try {
      const { data } = await api.get(`/products/${id}`);
      set({ currentProduct: data, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Product not found.', isLoading: false });
    }
  },

  // ── Fetch categories ────────────────────────────────────────────────────────
  fetchCategories: async () => {
    try {
      const { data } = await api.get('/products/categories/all');
      // Normalize: Supabase returns objects, mock returns strings
      const cats = Array.isArray(data) && typeof data[0] === 'object'
        ? ['All', ...data.map(c => c.name)]
        : data;
      set({ categories: cats });
    } catch {
      set({ categories: ['All', 'Sarees', 'Kurtis', 'Western', 'Festive'] });
    }
  },

  // ── Admin: create product ────────────────────────────────────────────────────
  createProduct: async (productData) => {
    try {
      const { data } = await api.post('/products', productData);
      set((state) => ({ products: [data, ...state.products] }));
      return { success: true, data };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to create product.' };
    }
  },

  // ── Admin: update product ────────────────────────────────────────────────────
  updateProduct: async (id, updates) => {
    try {
      const { data } = await api.put(`/products/${id}`, updates);
      set((state) => ({
        products: state.products.map(p => p.id === id ? data : p),
        currentProduct: state.currentProduct?.id === id ? data : state.currentProduct,
      }));
      return { success: true, data };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to update product.' };
    }
  },

  // ── Admin: delete product ────────────────────────────────────────────────────
  deleteProduct: async (id) => {
    try {
      await api.delete(`/products/${id}`);
      set((state) => ({ products: state.products.filter(p => p.id !== id) }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to delete product.' };
    }
  },
}));

export default useProductStore;
