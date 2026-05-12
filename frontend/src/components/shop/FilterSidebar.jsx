import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown, ChevronUp, Star, RotateCcw } from 'lucide-react';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', 'Standard'];
const COLORS = [
  { name: 'Maroon', value: '#6B1A1A' }, { name: 'Crimson', value: '#DC143C' },
  { name: 'Gold', value: '#C9A84C' }, { name: 'Ivory', value: '#F5EFE6' },
  { name: 'Teal', value: '#008080' }, { name: 'Navy', value: '#1B2A4A' },
  { name: 'Pink', value: '#D4A5A5' }, { name: 'Black', value: '#1C1C1C' },
  { name: 'White', value: '#FFFFFF' }, { name: 'Olive', value: '#6B6B3A' },
];
const FABRICS = ['Pure Silk', 'Georgette', 'Cotton', 'Chiffon', 'Organza', 'Velvet', 'Linen', 'Banarasi'];
const RATINGS = [4, 3, 2, 1];

const Section = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-sand pb-5 mb-5">
      <button onClick={() => setOpen(p => !p)} className="flex items-center justify-between w-full mb-4">
        <span className="font-sans text-xs tracking-heritage uppercase text-text/70 font-medium">{title}</span>
        {open ? <ChevronUp className="w-3.5 h-3.5 text-text/40" /> : <ChevronDown className="w-3.5 h-3.5 text-text/40" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FilterSidebar = ({ filters, onChange, onReset, categories = [], isMobile = false, onClose }) => {
  const toggleArr = useCallback((key, val) => {
    const arr = filters[key] || [];
    onChange({ [key]: arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val] });
  }, [filters, onChange]);

  const activeCount = Object.values(filters).flat().filter(Boolean).length +
    (filters.priceMin > 0 || filters.priceMax < 50000 ? 1 : 0);

  const body = (
    <div className="p-5 overflow-y-auto flex-1">
      {/* Categories */}
      {categories.length > 1 && (
        <Section title="Category">
          <div className="flex flex-col gap-2.5">
            {categories.filter(c => c !== 'All').map(cat => (
              <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                <div onClick={() => toggleArr('categories', cat)}
                  className={`w-4 h-4 border flex-shrink-0 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    filters.categories?.includes(cat) ? 'bg-primary border-primary' : 'border-sand group-hover:border-primary'
                  }`}>
                  {filters.categories?.includes(cat) && <X className="w-2.5 h-2.5 text-ivory" />}
                </div>
                <span className="font-sans text-sm text-text/60 group-hover:text-text transition-colors">{cat}</span>
              </label>
            ))}
          </div>
        </Section>
      )}

      {/* Price Range */}
      <Section title="Price Range">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="font-sans text-[9px] tracking-heritage uppercase text-text/40 mb-1 block">Min</label>
              <input type="number" min={0} max={filters.priceMax || 50000}
                value={filters.priceMin || 0}
                onChange={e => onChange({ priceMin: Number(e.target.value) })}
                className="w-full border border-sand px-3 py-2 font-sans text-sm text-text bg-ivory outline-none focus:border-primary transition-colors" />
            </div>
            <span className="text-text/30 mt-5">—</span>
            <div className="flex-1">
              <label className="font-sans text-[9px] tracking-heritage uppercase text-text/40 mb-1 block">Max</label>
              <input type="number" min={filters.priceMin || 0} max={50000}
                value={filters.priceMax || 50000}
                onChange={e => onChange({ priceMax: Number(e.target.value) })}
                className="w-full border border-sand px-3 py-2 font-sans text-sm text-text bg-ivory outline-none focus:border-primary transition-colors" />
            </div>
          </div>
          <div className="flex justify-between font-sans text-xs text-text/40">
            <span>₹0</span><span>₹50,000</span>
          </div>
        </div>
      </Section>

      {/* Sizes */}
      <Section title="Size">
        <div className="flex flex-wrap gap-2">
          {SIZES.map(s => (
            <button key={s} onClick={() => toggleArr('sizes', s)}
              className={`px-3 py-1.5 border font-sans text-xs transition-all duration-200 ${
                filters.sizes?.includes(s)
                  ? 'border-primary bg-primary/10 text-primary font-medium'
                  : 'border-sand text-text/50 hover:border-primary hover:text-primary'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </Section>

      {/* Colors */}
      <Section title="Colour">
        <div className="flex flex-wrap gap-3">
          {COLORS.map(c => (
            <button key={c.name} onClick={() => toggleArr('colors', c.name)}
              title={c.name}
              className={`w-7 h-7 rounded-full transition-all duration-200 ${
                filters.colors?.includes(c.name) ? 'ring-2 ring-primary ring-offset-2 scale-110' : 'hover:scale-110'
              }`}
              style={{ background: c.value, border: c.value === '#FFFFFF' ? '1px solid #E8DDD0' : 'none' }} />
          ))}
        </div>
      </Section>

      {/* Rating */}
      <Section title="Customer Rating">
        <div className="flex flex-col gap-2.5">
          {RATINGS.map(r => (
            <label key={r} className="flex items-center gap-3 cursor-pointer group">
              <div onClick={() => toggleArr('ratings', r)}
                className={`w-4 h-4 border flex-shrink-0 flex items-center justify-center transition-all cursor-pointer ${
                  filters.ratings?.includes(r) ? 'bg-primary border-primary' : 'border-sand group-hover:border-primary'
                }`}>
                {filters.ratings?.includes(r) && <X className="w-2.5 h-2.5 text-ivory" />}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-3 h-3 ${i < r ? 'fill-gold text-gold' : 'text-sand'}`} />
                  ))}
                </div>
                <span className="font-sans text-sm text-text/60">& above</span>
              </div>
            </label>
          ))}
        </div>
      </Section>

      {/* Fabric */}
      <Section title="Fabric">
        <div className="flex flex-col gap-2.5">
          {FABRICS.map(f => (
            <label key={f} className="flex items-center gap-3 cursor-pointer group">
              <div onClick={() => toggleArr('fabrics', f)}
                className={`w-4 h-4 border flex-shrink-0 flex items-center justify-center transition-all cursor-pointer ${
                  filters.fabrics?.includes(f) ? 'bg-primary border-primary' : 'border-sand group-hover:border-primary'
                }`}>
                {filters.fabrics?.includes(f) && <X className="w-2.5 h-2.5 text-ivory" />}
              </div>
              <span className="font-sans text-sm text-text/60 group-hover:text-text transition-colors">{f}</span>
            </label>
          ))}
        </div>
      </Section>
    </div>
  );

  if (isMobile) {
    return (
      <AnimatePresence>
        <motion.div className="fixed inset-0 z-[80] flex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 200 }}
            className="relative w-80 bg-ivory flex flex-col h-full shadow-luxury">
            <div className="flex items-center justify-between p-5 border-b border-sand">
              <h3 className="font-display text-xl text-text" style={{ fontWeight: 400 }}>Filters {activeCount > 0 && <span className="text-primary text-sm ml-1">({activeCount})</span>}</h3>
              <button onClick={onClose}><X className="w-5 h-5 text-text/40" /></button>
            </div>
            {body}
            <div className="p-4 border-t border-sand flex gap-3">
              <button onClick={onReset} className="flex-1 py-3 border border-sand font-sans text-xs tracking-heritage uppercase text-text/60 hover:border-primary hover:text-primary flex items-center justify-center gap-2 transition-all">
                <RotateCcw className="w-3.5 h-3.5" /> Clear All
              </button>
              <button onClick={onClose} className="flex-1 py-3 font-sans text-xs tracking-heritage uppercase text-ivory transition-all" style={{ background: '#6B1A1A' }}>
                Apply Filters
              </button>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="w-60 flex-shrink-0">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-sans text-xs tracking-royal uppercase text-text/50">
          Filters {activeCount > 0 && <span className="text-primary ml-1">({activeCount})</span>}
        </h3>
        {activeCount > 0 && (
          <button onClick={onReset} className="font-sans text-[10px] text-text/40 hover:text-primary flex items-center gap-1 transition-colors">
            <RotateCcw className="w-3 h-3" /> Clear
          </button>
        )}
      </div>
      {body}
    </div>
  );
};

export default FilterSidebar;
