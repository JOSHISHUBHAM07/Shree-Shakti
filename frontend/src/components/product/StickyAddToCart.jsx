import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Heart, Share2, Check } from 'lucide-react';
import useCartStore from '../../store/cartStore';
import useUIStore from '../../store/uiStore';
import useWishlistStore from '../../store/wishlistStore';

const StickyAddToCart = ({ product, selectedSize, selectedColor, show }) => {
  const { addToCart } = useCartStore();
  const { openCart } = useUIStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product, selectedSize, selectedColor);
    setAdded(true);
    setTimeout(() => { setAdded(false); openCart(); }, 800);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-40 shadow-luxury"
          style={{ background: '#F5EFE6', borderTop: '1px solid #E8DDD0' }}
        >
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
            {/* Product mini info */}
            <div className="hidden md:flex items-center gap-3 flex-1 min-w-0">
              <div className="w-12 h-14 bg-sand overflow-hidden flex-shrink-0">
                <img src={product?.image} alt={product?.name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-base text-text truncate" style={{ fontWeight: 400 }}>{product?.name}</p>
                <p className="font-display text-sm text-primary">₹{product?.price?.toLocaleString()}</p>
              </div>
            </div>

            {/* Size indicator */}
            {selectedSize && (
              <div className="hidden lg:flex items-center gap-2 px-4 py-2 border border-sand flex-shrink-0">
                <span className="font-sans text-[10px] tracking-heritage uppercase text-text/40">Size:</span>
                <span className="font-sans text-sm text-text font-medium">{selectedSize}</span>
              </div>
            )}

            {/* Mobile price */}
            <div className="md:hidden">
              <p className="font-display text-lg text-primary">₹{product?.price?.toLocaleString()}</p>
            </div>

            {/* CTAs */}
            <div className="flex gap-3 ml-auto flex-shrink-0">
              <button onClick={() => toggleWishlist(product?.id)}
                className={`w-11 h-11 border flex items-center justify-center transition-all duration-300 ${
                  isWishlisted(product?.id) ? 'border-primary bg-primary/10 text-primary' : 'border-sand text-text/40 hover:border-primary hover:text-primary'
                }`}>
                <Heart className={`w-4 h-4 ${isWishlisted(product?.id) ? 'fill-primary' : ''}`} />
              </button>
              <motion.button
                onClick={handleAdd}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 px-6 py-3 font-sans text-sm tracking-heritage uppercase text-ivory transition-all duration-300"
                style={{ background: added ? '#2D7A4F' : '#6B1A1A', minWidth: '160px' }}>
                {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                {added ? 'Added!' : 'Add to Cart'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StickyAddToCart;
