import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import useProductStore from '../../store/productStore';
import useCartStore from '../../store/cartStore';
import useUIStore from '../../store/uiStore';
import useWishlistStore from '../../store/wishlistStore';

const FALLBACK = [
  { id: 'r1', name: 'Bridal Lehenga', category: 'Lehengas', price: 34999, image: '/assets/product_lehenga_bridal.png' },
  { id: 'r2', name: 'Navratri Chaniya Choli', category: 'Festive Wear', price: 8999, image: '/assets/collection_navratri.png' },
  { id: 'r3', name: 'Terracotta Handloom', category: 'Handloom', price: 8900, image: '/assets/product_handloom_saree.png' },
  { id: 'r4', name: 'Festive Teal Anarkali', category: 'Festive Wear', price: 12500, image: '/assets/product_festive_suit.png' },
  { id: 'r5', name: 'Royal Maroon Saree', category: 'Sarees', price: 18500, image: '/assets/product_saree_royal.png' },
];

const RelatedProducts = ({ currentId, category }) => {
  const { products } = useProductStore();
  const { addToCart } = useCartStore();
  const { openCart } = useUIStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const scrollRef = useRef(null);

  const items = products.length > 0
    ? products.filter(p => p.id !== currentId && p.category === category).slice(0, 8)
    : FALLBACK.filter(p => p.id !== currentId);

  const scroll = (dir) => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <div className="mt-20 pt-12 border-t border-sand">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-sans text-[10px] tracking-royal uppercase text-gold mb-1">Complete the Look</p>
          <h2 className="font-display text-3xl text-text" style={{ fontWeight: 400 }}>You May Also Like</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={() => scroll(-1)} className="w-9 h-9 border border-sand flex items-center justify-center hover:border-primary hover:text-primary transition-all">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => scroll(1)} className="w-9 h-9 border border-sand flex items-center justify-center hover:border-primary hover:text-primary transition-all">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex gap-5 overflow-x-auto scrollbar-hide pb-4" style={{ scrollbarWidth: 'none' }}>
        {items.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.07 }}
            className="flex-shrink-0 w-52 group">
            <div className="relative aspect-[3/4] overflow-hidden bg-sand mb-3">
              <img src={p.image} alt={p.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <button onClick={() => toggleWishlist(p.id)}
                className="absolute top-2 right-2 w-7 h-7 bg-ivory/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-ivory">
                <Heart className={`w-3.5 h-3.5 ${isWishlisted(p.id) ? 'fill-primary text-primary' : ''}`} />
              </button>
              <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 p-2">
                <button onClick={() => { addToCart(p, 'Standard', null); openCart(); }}
                  className="w-full py-2 font-sans text-[10px] tracking-heritage uppercase text-ivory"
                  style={{ background: '#6B1A1A' }}>
                  Add to Cart
                </button>
              </div>
            </div>
            <p className="font-sans text-[9px] tracking-royal uppercase text-text/35 mb-0.5">{p.category}</p>
            <Link to={`/product/${p.id}`}>
              <h3 className="font-display text-sm text-text hover:text-primary transition-colors leading-tight mb-1 line-clamp-1" style={{ fontWeight: 400 }}>{p.name}</h3>
            </Link>
            <p className="font-display text-sm text-primary">₹{p.price?.toLocaleString()}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RelatedProducts;
