import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { useToastStore } from '../components/ui/Toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, loginWithGoogle, isLoading, error, clearError, isLoggedIn } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  // Already logged in → redirect
  useEffect(() => {
    if (isLoggedIn()) navigate(from, { replace: true });
  }, []);

  const handleGoogle = async () => {
    const result = await loginWithGoogle();
    // Browser will redirect — if error show toast
    if (result && !result.success) {
      addToast({ type: 'error', title: 'Google Auth Error', message: result.message });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login({ email, password });
    if (result.success) {
      addToast({ type: 'success', title: 'Welcome back!', message: 'Signed in successfully.' });
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left: Image */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img src="/assets/saree_model_1778095748088.png" alt="Shree Shakti" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute bottom-16 left-12">
          <h2 className="font-script text-7xl text-white drop-shadow-2xl">Shree Shakti</h2>
          <p className="font-serif text-white/80 text-lg mt-2 tracking-[0.3em]">ELEGANCE REDEFINED</p>
        </div>
      </div>

      {/* Right: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <Link to="/" className="block mb-10">
            <h1 className="font-script text-5xl text-primary">Shree Shakti</h1>
          </Link>

          <h2 className="font-serif text-3xl text-text mb-1">Welcome back</h2>
          <p className="text-gray-400 font-sans text-sm mb-10 tracking-wide">Sign in to continue your journey</p>

          {/* ── Google OAuth ─────────────────────────────────────── */}
          <button
            onClick={handleGoogle}
            className="w-full flex items-center justify-center gap-3 border border-gray-200 bg-white py-3.5 mb-6 hover:shadow-md hover:border-gray-300 transition-all duration-300 group"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="font-sans text-sm text-gray-600 group-hover:text-gray-800 transition-colors">Continue with Google</span>
          </button>

          <div className="flex items-center mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="px-4 text-xs text-gray-400 uppercase tracking-widest">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* ── Error ─────────────────────────────────────────────── */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 bg-red-50 border border-red-200 px-4 py-3 mb-6 text-sm text-red-600"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* ── Form ──────────────────────────────────────────────── */}
          <form onSubmit={handleSubmit} className="space-y-7">
            <div className="relative">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearError(); }}
                className="peer w-full border-b border-gray-300 bg-transparent py-3 text-text outline-none placeholder-transparent focus:border-primary transition-colors text-sm"
                placeholder="Email"
                required
                autoComplete="email"
              />
              <label htmlFor="email" className="absolute left-0 -top-4 text-xs text-gray-400 uppercase tracking-wider transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-placeholder-shown:tracking-normal peer-focus:-top-4 peer-focus:text-xs peer-focus:text-primary peer-focus:tracking-wider">
                Email Address
              </label>
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearError(); }}
                className="peer w-full border-b border-gray-300 bg-transparent py-3 text-text outline-none placeholder-transparent focus:border-primary transition-colors pr-10 text-sm"
                placeholder="Password"
                required
                autoComplete="current-password"
              />
              <label htmlFor="password" className="absolute left-0 -top-4 text-xs text-gray-400 uppercase tracking-wider transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400 peer-placeholder-shown:tracking-normal peer-focus:-top-4 peer-focus:text-xs peer-focus:text-primary peer-focus:tracking-wider">
                Password
              </label>
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-0 top-3 text-gray-400 hover:text-primary transition-colors">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-gray-400 hover:text-primary transition-colors uppercase tracking-wider">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-primary text-white font-sans text-xs tracking-[0.2em] uppercase hover:bg-secondary hover:text-primary transition-all duration-500 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-gray-400 mt-8 text-sm">
            New to Shree Shakti?{' '}
            <Link to="/signup" className="text-primary hover:text-accent transition-colors font-medium">
              Create account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
