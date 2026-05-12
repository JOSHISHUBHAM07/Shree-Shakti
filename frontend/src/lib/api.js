import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  async (config) => {
    // Try localStorage first (fastest path)
    let token = localStorage.getItem('ss_token');

    // If no token in localStorage, try to get a fresh one from Supabase session
    if (!token) {
      try {
        const supabaseModule = await import('./supabase');
        const supabase = supabaseModule.default;
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) {
            token = session.access_token;
            localStorage.setItem('ss_token', token);
          }
        }
      } catch (_) { /* supabase not available, continue without token */ }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 ─────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Try refreshing the session once before giving up
      try {
        const supabaseModule = await import('./supabase');
        const supabase = supabaseModule.default;
        if (supabase) {
          const { data: { session } } = await supabase.auth.refreshSession();
          if (session?.access_token) {
            localStorage.setItem('ss_token', session.access_token);
            // Retry original request with fresh token
            error.config.headers.Authorization = `Bearer ${session.access_token}`;
            return axios(error.config);
          }
        }
      } catch (_) {}

      // Truly expired — clean up and redirect
      const hadToken = !!localStorage.getItem('ss_token');
      localStorage.removeItem('ss_token');
      if (hadToken && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
