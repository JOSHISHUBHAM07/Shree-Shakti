import { create } from 'zustand';
import supabase from '../lib/supabase';
import api from '../lib/api';

// Fallback: if Supabase is not configured, use our own JWT auth
const USE_SUPABASE = !!supabase;

const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  isLoading: true, // true until we check session on mount
  error: null,

  // ── Initialize: Called once in App.jsx on mount ──────────────────────────────
  initialize: async () => {
    if (!USE_SUPABASE) {
      // Fallback to localStorage JWT
      const storedUser = localStorage.getItem('ss_user');
      const storedToken = localStorage.getItem('ss_token');
      set({
        user: storedUser ? JSON.parse(storedUser) : null,
        session: storedToken ? { access_token: storedToken } : null,
        isLoading: false,
      });
      return;
    }

    // Get current Supabase session
    const { data: { session } } = await supabase.auth.getSession();
    set({ session, user: session?.user ?? null, isLoading: false });

    // Listen for auth state changes (login, logout, token refresh)
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
    });
  },

  // ── Google OAuth ─────────────────────────────────────────────────────────────
  loginWithGoogle: async () => {
    if (!USE_SUPABASE) {
      set({ error: 'Supabase not configured. Use email/password login.' });
      return { success: false };
    }
    set({ error: null });
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (error) {
      set({ error: error.message });
      return { success: false, message: error.message };
    }
    return { success: true }; // browser will redirect
  },

  // ── Email / Password Login ────────────────────────────────────────────────────
  login: async ({ email, password }) => {
    set({ isLoading: true, error: null });
    try {
      if (USE_SUPABASE) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        set({ user: data.user, session: data.session, isLoading: false });
        return { success: true };
      }

      // Fallback JWT
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('ss_token', data.token);
      localStorage.setItem('ss_user', JSON.stringify(data.user));
      set({ user: data.user, session: { access_token: data.token }, isLoading: false });
      return { success: true };
    } catch (err) {
      const message = err.message || err.response?.data?.message || 'Login failed.';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  // ── Email / Password Signup ───────────────────────────────────────────────────
  signup: async ({ name, email, password }) => {
    set({ isLoading: true, error: null });
    try {
      if (USE_SUPABASE) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
        set({ isLoading: false });
        return { success: true, needsConfirmation: !data.session };
      }

      // Fallback JWT
      const { data } = await api.post('/auth/signup', { name, email, password });
      localStorage.setItem('ss_token', data.token);
      localStorage.setItem('ss_user', JSON.stringify(data.user));
      set({ user: data.user, session: { access_token: data.token }, isLoading: false });
      return { success: true };
    } catch (err) {
      const message = err.message || err.response?.data?.message || 'Signup failed.';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  // ── Logout ───────────────────────────────────────────────────────────────────
  logout: async () => {
    if (USE_SUPABASE) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem('ss_token');
      localStorage.removeItem('ss_user');
    }
    set({ user: null, session: null, error: null });
  },

  // ── Helpers ───────────────────────────────────────────────────────────────────
  clearError: () => set({ error: null }),
  isLoggedIn: () => !!get().session,
  isAdmin: () => {
    const u = get().user;
    // Supabase custom claim OR role field
    return u?.app_metadata?.role === 'admin' || u?.role === 'admin' || u?.user_metadata?.role === 'admin';
  },
  getToken: () => get().session?.access_token || null,
  getDisplayName: () => {
    const u = get().user;
    return u?.user_metadata?.full_name || u?.user_metadata?.name || u?.name || u?.email || 'User';
  },
  getAvatar: () => {
    const u = get().user;
    return u?.user_metadata?.avatar_url || u?.user_metadata?.picture || null;
  },
}));

export default useAuthStore;
