import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import supabase from '../lib/supabase';

const AuthCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkSession = async () => {
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          // Persist token for backend API calls
          if (session.access_token) {
            localStorage.setItem('ss_token', session.access_token);
          }
          navigate('/', { replace: true });
        } else {
          navigate('/login', { replace: true });
        }
      } else {
        navigate('/', { replace: true });
      }
    };

    // Give Supabase a moment to process the callback URL
    const timer = setTimeout(checkSession, 800);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <h1 className="font-script text-5xl text-primary mb-6">Shree Shakti</h1>
        <div className="flex gap-2 justify-center">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-primary rounded-full"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }}
            />
          ))}
        </div>
        <p className="text-gray-400 font-sans text-sm mt-6 tracking-widest uppercase">Signing you in...</p>
      </motion.div>
    </div>
  );
};

export default AuthCallback;
