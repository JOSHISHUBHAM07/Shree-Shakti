import { create } from 'zustand';
import supabase from '../lib/supabase';

const useAuthStore = create((set, get) => ({
  user: null,       // Supabase auth user
  profile: null,    // public.users row (has real role from DB)
  session: null,
  isLoading: true,      // initial auth check
  isSubmitting: false,  // login / signup in-flight
  error: null,

  // ── Fetch backend profile (real role from users table) ────────────────────────
  _fetchProfile: async () => {
    try {
      const api = (await import('../lib/api')).default;
      const { data } = await api.get('/auth/me');
      if (data) set({ profile: data });
    } catch (_) {
      // /api/auth/me failed (no Supabase row yet) — profile stays null, isAdmin uses fallbacks
    }
  },

  // ── Initialize: Called once in App.jsx on mount ──────────────────────────────
  initialize: async () => {
    if (!supabase) {
      set({ error: 'Supabase not configured.', isLoading: false });
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      set({ session, user: session?.user ?? null, isLoading: false });

      if (session?.access_token) {
        localStorage.setItem('ss_token', session.access_token);
        // Fetch real role from backend
        await get()._fetchProfile();
      }
    } catch {
      set({ isLoading: false });
    }

    // Listen for auth state changes
    supabase.auth.onAuthStateChange(async (_event, session) => {
      set({ session, user: session?.user ?? null });
      if (session?.access_token) {
        localStorage.setItem('ss_token', session.access_token);
        await get()._fetchProfile();
      } else {
        localStorage.removeItem('ss_token');
        set({ profile: null });
      }
    });
  },

  // ── Google OAuth ─────────────────────────────────────────────────────────────
  loginWithGoogle: async () => {
    if (!supabase) return { success: false, message: 'Supabase not configured.' };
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
    return { success: true };
  },

  // ── Email / Password Login ────────────────────────────────────────────────────
  login: async ({ email, password }) => {
    if (!supabase) return { success: false, message: 'Supabase not configured.' };
    set({ isSubmitting: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      if (data.session?.access_token) {
        localStorage.setItem('ss_token', data.session.access_token);
      }
      set({ user: data.user, session: data.session, isSubmitting: false });

      // Fetch real role from backend immediately after login
      await get()._fetchProfile();

      return { success: true };
    } catch (err) {
      const message = err.message || 'Login failed.';
      set({ error: message, isSubmitting: false });
      return { success: false, message };
    }
  },

  // ── Email / Password Signup ───────────────────────────────────────────────────
  signup: async ({ name, email, password }) => {
    if (!supabase) return { success: false, message: 'Supabase not configured.' };
    set({ isSubmitting: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) {
        // Friendly messages for common Supabase errors
        let message = error.message;
        if (error.status === 429) {
          message = 'Too many signup attempts. Please wait a few minutes and try again.';
        } else if (message.includes('already registered')) {
          message = 'This email is already registered. Try signing in instead.';
        } else if (message.includes('Password should')) {
          message = 'Password must be at least 6 characters.';
        }
        throw new Error(message);
      }

      if (data.session?.access_token) {
        localStorage.setItem('ss_token', data.session.access_token);
      }
      set({ isSubmitting: false });
      return { success: true, needsConfirmation: !data.session };
    } catch (err) {
      const message = err.message || 'Signup failed.';
      set({ error: message, isSubmitting: false });
      return { success: false, message };
    }
  },

  // ── Logout ───────────────────────────────────────────────────────────────────
  logout: async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('ss_token');
    set({ user: null, session: null, profile: null, error: null });
  },

  // ── Helpers ───────────────────────────────────────────────────────────────────
  clearError: () => set({ error: null }),
  isLoggedIn: () => !!get().session,

  isAdmin: () => {
    const profile = get().profile;
    const u = get().user;
    // Check backend profile role first (most reliable), then Supabase metadata
    return profile?.role === 'admin'
      || u?.app_metadata?.role === 'admin'
      || u?.user_metadata?.role === 'admin';
  },

  getToken: () => get().session?.access_token || localStorage.getItem('ss_token') || null,

  getDisplayName: () => {
    const profile = get().profile;
    const u = get().user;
    return profile?.name
      || u?.user_metadata?.full_name
      || u?.user_metadata?.name
      || u?.email
      || 'User';
  },

  getAvatar: () => {
    const u = get().user;
    return u?.user_metadata?.avatar_url || u?.user_metadata?.picture || null;
  },
}));

export default useAuthStore;
