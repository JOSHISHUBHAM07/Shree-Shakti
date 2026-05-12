import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 200);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setQuery('');
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
      onClose();
    }
  };

  const suggestions = ['Bandhani Saree', 'Bridal Lehenga', 'Navratri Collection', 'Handloom Silk', 'Festive Wear'];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex flex-col"
          style={{ background: 'rgba(245,239,230,0.97)', backdropFilter: 'blur(20px)' }}
        >
          <button onClick={onClose} className="absolute top-6 right-6 p-2 text-text/60 hover:text-primary transition-colors">
            <X className="w-6 h-6" />
          </button>

          <div className="flex flex-col items-center justify-center flex-1 px-6">
            {/* Logo */}
            <p className="font-script text-3xl text-primary mb-12 opacity-60">Shree Shakti</p>

            {/* Search form */}
            <form onSubmit={handleSearch} className="w-full max-w-2xl">
              <div className="relative flex items-center border-b-2 border-primary/30 focus-within:border-primary transition-colors duration-300 pb-3">
                <Search className="w-6 h-6 text-text/30 mr-4 flex-shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sarees, lehengas, artisans..."
                  className="flex-1 bg-transparent font-display text-3xl md:text-4xl text-text placeholder-text/25 outline-none"
                  style={{ fontWeight: 300 }}
                />
                {query && (
                  <button type="submit" className="ml-4 p-2 text-primary hover:text-gold transition-colors">
                    <ArrowRight className="w-6 h-6" />
                  </button>
                )}
              </div>
            </form>

            {/* Suggestions */}
            <div className="w-full max-w-2xl mt-10">
              <p className="font-sans text-xs tracking-heritage uppercase text-text/40 mb-5">Popular Searches</p>
              <div className="flex flex-wrap gap-3">
                {suggestions.map((s) => (
                  <Link
                    key={s}
                    to={`/shop?search=${encodeURIComponent(s)}`}
                    onClick={onClose}
                    className="px-5 py-2.5 border border-primary/20 font-sans text-sm text-text/70 hover:border-gold hover:text-gold transition-all duration-300"
                  >
                    {s}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom cultural quote */}
          <p className="text-center font-display italic text-text/25 text-lg pb-8" style={{ fontWeight: 300 }}>
            "Discover the art woven into every thread"
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
