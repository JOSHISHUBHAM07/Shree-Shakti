import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { useToastStore } from '../components/ui/Toast';
import LotusMotif from '../components/ui/LotusMotif';

const inputCls = 'w-full border-b border-sand py-3 bg-transparent outline-none focus:border-primary transition-colors font-sans text-sm text-text placeholder-text/30';
const labelCls = 'block font-sans text-[10px] tracking-heritage uppercase text-text/50 mb-1';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const { signup, loginWithGoogle, isSubmitting } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await signup({ name: form.name, email: form.email, password: form.password });
    if (result.success) {
      addToast({ type: 'success', title: 'Account Created', message: 'Welcome to Shree Shakti.' });
      navigate('/');
    } else addToast({ type: 'error', title: 'Signup failed', message: result.message });
  };

  const handleGoogle = async () => {
    const result = await loginWithGoogle();
    if (!result.success) addToast({ type: 'error', title: 'Google sign-in failed', message: result.message });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left: editorial */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden" style={{ background: '#1A0505' }}>
        <img src="/assets/collection_bridal.png" alt="Bridal Heritage" className="w-full h-full object-cover opacity-60 animate-subtle-zoom" />
        <div className="absolute inset-0 bg-gradient-to-r from-maroon-dark/70 to-maroon-dark/20" />
        <div className="absolute inset-0 bandhani-pattern opacity-15" />
        <LotusMotif className="absolute top-12 right-12" size={90} color="#C9A84C" opacity={0.12} />
        <div className="absolute bottom-16 left-12 right-16">
          <h2 className="font-display font-light text-ivory text-4xl mb-3" style={{ lineHeight: 1.2 }}>
            Begin Your<br /><span className="italic text-gold">Heritage Journey.</span>
          </h2>
          <p className="font-sans text-ivory/40 text-sm">Join thousands of women who celebrate Indian artistry every day.</p>
        </div>
      </div>

      {/* Right: form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-8 py-16 bg-ivory">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
          className="w-full max-w-md">
          <Link to="/" className="block text-center mb-10">
            <span className="font-script text-5xl text-primary">Shree Shakti</span>
          </Link>

          <h1 className="font-display text-3xl text-text mb-2" style={{ fontWeight: 400 }}>Create Account</h1>
          <p className="font-sans text-sm text-text/45 mb-10">Join our community of heritage fashion patrons</p>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div><label className={labelCls}>Full Name</label><input name="name" value={form.name} onChange={handleChange} required className={inputCls} placeholder="Your full name" /></div>
            <div><label className={labelCls}>Email Address</label><input name="email" type="email" value={form.email} onChange={handleChange} required className={inputCls} placeholder="your@email.com" /></div>
            <div>
              <label className={labelCls}>Password</label>
              <div className="relative">
                <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={handleChange} required minLength={6} className={inputCls} placeholder="At least 6 characters" />
                <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-0 bottom-3 text-text/30 hover:text-primary transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
            <button type="submit" disabled={isSubmitting}
              className="w-full py-4 font-sans text-xs tracking-royal uppercase transition-all duration-500 hover:shadow-gold disabled:opacity-50 relative overflow-hidden group"
              style={{ background: '#6B1A1A', color: '#F5EFE6' }}>
              <div className="absolute inset-0 bg-gradient-gold opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <span className="relative z-10">{isSubmitting ? 'Creating account...' : 'Create Account'}</span>
            </button>
          </form>

          <div className="flex items-center gap-4 my-8">
            <div className="flex-1 h-px bg-sand" /><span className="font-sans text-xs text-text/30 uppercase tracking-wider">or</span><div className="flex-1 h-px bg-sand" />
          </div>

          <button onClick={handleGoogle}
            className="w-full py-3.5 border border-sand flex items-center justify-center gap-3 font-sans text-sm text-text/60 hover:border-primary hover:text-primary transition-all duration-300">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center font-sans text-sm text-text/45 mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:text-gold transition-colors">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
