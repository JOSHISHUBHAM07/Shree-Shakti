import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LotusMotif from './LotusMotif';

const LoadingScreen = ({ isLoading }) => {
  const progressRef = useRef(null);

  useEffect(() => {
    if (isLoading && progressRef.current) {
      progressRef.current.style.width = '0%';
      const timer = setTimeout(() => {
        if (progressRef.current) progressRef.current.style.width = '85%';
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
          style={{ background: '#2A0808' }}
        >
          {/* Ambient background texture */}
          <div className="absolute inset-0 bandhani-pattern opacity-10" />

          {/* Floating lotus motifs */}
          <LotusMotif className="absolute top-16 left-16" size={60} color="#C9A84C" opacity={0.12} />
          <LotusMotif className="absolute bottom-16 right-16" size={80} color="#C9A84C" opacity={0.1} />
          <LotusMotif className="absolute top-1/3 right-1/4" size={40} color="#C9A84C" opacity={0.08} />

          {/* Main content */}
          <div className="relative z-10 flex flex-col items-center gap-8">
            {/* Large animated lotus */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <LotusMotif size={90} color="#C9A84C" opacity={0.85} animate={false} />
            </motion.div>

            {/* Brand name */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-center"
            >
              <h1 className="font-script text-5xl md:text-6xl text-gold mb-2">Shree Shakti</h1>
              <p className="font-sans text-[10px] tracking-royal uppercase text-gold/50">
                Woven in Heritage · Draped in Grace
              </p>
            </motion.div>

            {/* Progress bar */}
            <div className="w-48 h-px bg-white/10 relative overflow-hidden">
              <div
                ref={progressRef}
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-gold-dark to-gold-light transition-all duration-[1400ms] ease-out"
                style={{ width: '0%' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;
