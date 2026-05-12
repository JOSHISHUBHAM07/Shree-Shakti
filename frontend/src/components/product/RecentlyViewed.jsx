import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';

const STORAGE_KEY = 'ss_recently_viewed';

export const addToRecentlyViewed = (product) => {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const filtered = existing.filter(p => p.id !== product.id);
    const updated = [{ id: product.id, name: product.name, price: product.price, image: product.image, category: product.category }, ...filtered].slice(0, 10);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {}
};

const RecentlyViewed = ({ currentId }) => {
  const [items, setItems] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setItems(stored.filter(p => p.id !== currentId).slice(0, 8));
    } catch {}
  }, [currentId]);

  const scroll = (dir) => scrollRef.current?.scrollBy({ left: dir * 240, behavior: 'smooth' });

  if (items.length === 0) return null;

  return (
    <div className="mt-16 pt-10 border-t border-sand">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Clock className="w-4 h-4 text-gold" />
          <h2 className="font-display text-2xl text-text" style={{ fontWeight: 400 }}>Recently Viewed</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={() => scroll(-1)} className="w-8 h-8 border border-sand flex items-center justify-center hover:border-primary hover:text-primary transition-all">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => scroll(1)} className="w-8 h-8 border border-sand flex items-center justify-center hover:border-primary hover:text-primary transition-all">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-3" style={{ scrollbarWidth: 'none' }}>
        {items.map((p, i) => (
          <Link key={p.id} to={`/product/${p.id}`}
            className="flex-shrink-0 w-44 group">
            <div className="aspect-[3/4] overflow-hidden bg-sand mb-3">
              <img src={p.image} alt={p.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <p className="font-sans text-[9px] tracking-royal uppercase text-text/35 mb-0.5">{p.category}</p>
            <p className="font-display text-sm text-text group-hover:text-primary transition-colors line-clamp-1" style={{ fontWeight: 400 }}>{p.name}</p>
            <p className="font-display text-sm text-primary">₹{p.price?.toLocaleString()}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default RecentlyViewed;
