import React, { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const SUGGESTIONS = [
  'Bandhani Saree',
  'Bridal Lehenga',
  'Navratri Collection',
  'Handloom Silk',
  'Festive Wear',
];

const SearchBar = ({ iconClass }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80);
    else setQuery('');
  }, [open]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  };

  const handleSuggestion = (s) => {
    navigate(`/shop?search=${encodeURIComponent(s)}`);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative flex items-center">
      {/* Toggle icon */}
      <button
        onClick={() => setOpen((p) => !p)}
        aria-label="Search"
        className="block"
      >
        {open
          ? <X className={`w-[18px] h-[18px] transition-colors ${iconClass}`} />
          : <Search className={`w-[18px] h-[18px] transition-colors ${iconClass}`} />
        }
      </button>

      {/* Compact input + dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, width: 0, x: 10 }}
            animate={{ opacity: 1, width: 220, x: 0 }}
            exit={{ opacity: 0, width: 0, x: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-8 top-1/2 -translate-y-1/2 overflow-hidden"
            style={{ zIndex: 200 }}
          >
            <form onSubmit={handleSubmit} className="flex items-center bg-ivory border border-sand/80 shadow-luxury px-3 py-1.5 gap-2" style={{ minWidth: 220 }}>
              <Search className="w-3.5 h-3.5 text-text/30 flex-shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sarees, lehengas…"
                className="flex-1 bg-transparent font-sans text-xs text-text outline-none placeholder-text/30"
                style={{ minWidth: 0 }}
              />
            </form>

            {/* Suggestions dropdown */}
            <AnimatePresence>
              {!query && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="bg-ivory border border-t-0 border-sand/80 shadow-luxury"
                  style={{ minWidth: 220 }}
                >
                  <p className="px-3 pt-2 pb-1 font-sans text-[9px] uppercase tracking-widest text-text/30">Popular</p>
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSuggestion(s)}
                      className="w-full text-left px-3 py-2 font-sans text-xs text-text/70 hover:text-primary hover:bg-sand/40 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </motion.div>
              )}
              {query && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="bg-ivory border border-t-0 border-sand/80 shadow-luxury"
                  style={{ minWidth: 220 }}
                >
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="w-full text-left px-3 py-2.5 font-sans text-xs text-primary hover:bg-sand/40 transition-colors flex items-center gap-2"
                  >
                    <Search className="w-3 h-3" />
                    Search for "<span className="font-medium">{query}</span>"
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
