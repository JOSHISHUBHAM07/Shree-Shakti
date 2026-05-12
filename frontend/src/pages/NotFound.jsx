import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import LotusMotif from '../components/ui/LotusMotif';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ivory px-6 text-center">
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}
        className="flex flex-col items-center gap-6 max-w-lg">
        <LotusMotif size={100} color="#C9A84C" opacity={0.4} />
        <p className="font-sans text-[10px] tracking-royal uppercase text-gold">404 — Not Found</p>
        <h1 className="font-display font-light text-text leading-none"
          style={{ fontSize: 'clamp(4rem, 15vw, 10rem)', color: 'rgba(107,26,26,0.08)' }}>
          404
        </h1>
        <div style={{ marginTop: '-3rem' }}>
          <h2 className="font-display italic text-text text-3xl mb-4" style={{ fontWeight: 300 }}>
            This thread is lost
          </h2>
          <p className="font-sans text-sm text-text/45 leading-relaxed mb-8">
            The page you're looking for has wandered off like a dupatta in the wind. Let us guide you back to our collection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/" className="px-8 py-3.5 font-sans text-xs tracking-royal uppercase hover:shadow-gold transition-all duration-500"
              style={{ background: '#6B1A1A', color: '#F5EFE6' }}>
              Return Home
            </Link>
            <Link to="/shop" className="px-8 py-3.5 border border-gold text-gold font-sans text-xs tracking-royal uppercase hover:bg-gold hover:text-maroon-dark transition-all duration-500">
              Shop Collections
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
