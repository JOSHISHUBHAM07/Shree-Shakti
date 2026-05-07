import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { useToastStore } from '../components/ui/Toast';

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const { signup, isLoading, error, clearError } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();

  const handleChange = (e) => { clearError(); setForm({ ...form, [e.target.id]: e.target.value }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await signup(form);
    if (result.success) {
      addToast({ type: 'success', title: 'Welcome!', message: 'Your account has been created.' });
      navigate('/dashboard');
    }
  };

  const fields = [
    { id: 'name', label: 'Full Name', type: 'text' },
    { id: 'email', label: 'Email Address', type: 'email' },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <Link to="/" className="block mb-12">
            <h1 className="font-script text-5xl text-primary">Shree Shakti</h1>
          </Link>

          <h2 className="font-serif text-3xl text-text mb-2">Create account</h2>
          <p className="text-gray-500 font-sans mb-10">Join the Shree Shakti family</p>

          {/* Google OAuth */}
          <button className="w-full flex items-center justify-center gap-3 border border-gray-200 py-3 mb-8 hover:bg-gray-50 transition-colors rounded-sm">
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
            <span className="font-sans text-sm text-gray-600">Continue with Google</span>
          </button>

          <div className="flex items-center mb-8">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="px-4 text-xs text-gray-400 uppercase tracking-widest">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {fields.map(({ id, label, type }) => (
              <div key={id} className="relative">
                <input
                  id={id}
                  type={type}
                  value={form[id]}
                  onChange={handleChange}
                  className="peer w-full border-b border-gray-300 bg-transparent py-3 text-text outline-none placeholder-transparent focus:border-primary transition-colors"
                  placeholder={label}
                  required
                />
                <label
                  htmlFor={id}
                  className="absolute left-0 -top-4 text-xs text-gray-400 uppercase tracking-wider transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:tracking-normal peer-focus:-top-4 peer-focus:text-xs peer-focus:text-primary peer-focus:tracking-wider"
                >
                  {label}
                </label>
              </div>
            ))}

            {/* Password */}
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                className="peer w-full border-b border-gray-300 bg-transparent py-3 text-text outline-none placeholder-transparent focus:border-primary transition-colors pr-10"
                placeholder="Password"
                required
              />
              <label
                htmlFor="password"
                className="absolute left-0 -top-4 text-xs text-gray-400 uppercase tracking-wider transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:tracking-normal peer-focus:-top-4 peer-focus:text-xs peer-focus:text-primary peer-focus:tracking-wider"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-3 text-gray-400 hover:text-primary transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <p className="text-xs text-gray-400">
              By creating an account, you agree to our{' '}
              <Link to="/terms" className="text-primary underline">Terms of Service</Link> and{' '}
              <Link to="/privacy" className="text-primary underline">Privacy Policy</Link>.
            </p>

            <button
              type="submit"
              className="w-full py-4 bg-primary text-white font-sans text-sm tracking-widest uppercase hover:bg-secondary hover:text-primary transition-all duration-500 shadow-md"
            >
              Create Account
            </button>
          </form>

          <p className="text-center text-gray-500 mt-8 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:text-secondary transition-colors font-medium">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Right: Image panel */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img
          src="/assets/festive_model_1778095801416.png"
          alt="Shree Shakti Fashion"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-primary/30 to-transparent" />
        <div className="absolute bottom-16 right-12 text-right">
          <h2 className="font-script text-6xl text-white drop-shadow-lg">Welcome</h2>
          <p className="font-serif text-white/80 text-lg mt-2 tracking-widest">Begin your journey</p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
