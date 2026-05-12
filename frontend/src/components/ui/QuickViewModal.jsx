import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Star, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import useCartStore from '../../store/cartStore';
import useUIStore from '../../store/uiStore';
import useWishlistStore from '../../store/wishlistStore';
import ProductBadge from '../ui/ProductBadge';

const QuickViewModal = ({ product, onClose }) => {
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || 'Standard');
  const [selectedColor, setSelectedColor] = useState(0);
  const [activeImage, setActiveImage] = useState(0);
  const { addToCart } = useCartStore();
  const { openCart } = useUIStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product?.id);

  if (!product) return null;
  const images = product.images || [product.image];

  const handleAddToCart = () => {
    addToCart(product, selectedSize, product?.colors?.[selectedColor] || null);
    openCart();
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[90] flex items-center justify-center p-4"
        style={{ background: 'rgba(42,8,8,0.7)', backdropFilter: 'blur(12px)' }}
        onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          onClick={e => e.stopPropagation()}
          className="bg-ivory w-full max-w-3xl max-h-[90vh] overflow-y-auto relative shadow-luxury flex flex-col md:flex-row"
        >
          {/* Close */}
          <button onClick={onClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 bg-white/90 flex items-center justify-center hover:bg-primary hover:text-ivory transition-all duration-300 shadow-sm">
            <X className="w-4 h-4" />
          </button>

          {/* Image */}
          <div className="md:w-1/2 bg-sand relative">
            <div className="aspect-[3/4] overflow-hidden">
              <img src={images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                {images.map((_, i) => (
                  <button key={i} onClick={() => setActiveImage(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeImage ? 'bg-primary w-4' : 'bg-white/60'}`} />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="md:w-1/2 p-7 flex flex-col">
            <p className="font-sans text-[9px] tracking-royal uppercase text-text/40 mb-2">{product.category}</p>
            <h2 className="font-display text-2xl text-text mb-2 leading-tight" style={{ fontWeight: 400 }}>{product.name}</h2>

            <div className="flex items-center gap-3 mb-4">
              <span className="font-display text-2xl text-primary">₹{product.price?.toLocaleString()}</span>
              <div className="flex">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} className={`w-3 h-3 ${s <= 4 ? 'fill-gold text-gold' : 'text-sand'}`} />
                ))}
              </div>
            </div>

            <p className="font-sans text-sm text-text/55 leading-relaxed mb-6 line-clamp-3">{product.description}</p>

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mb-4">
                <p className="font-sans text-[9px] tracking-heritage uppercase text-text/45 mb-2">Colour</p>
                <div className="flex gap-2">
                  {product.colors.map((c, i) => (
                    <button key={i} onClick={() => setSelectedColor(i)}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${selectedColor === i ? 'border-primary scale-110' : 'border-transparent'}`}
                      style={{ background: c }} />
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <p className="font-sans text-[9px] tracking-heritage uppercase text-text/45 mb-2">Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(s => (
                    <button key={s} onClick={() => setSelectedSize(s)}
                      className={`px-4 py-1.5 border font-sans text-xs transition-all ${
                        selectedSize === s ? 'border-primary bg-primary text-ivory' : 'border-sand text-text/60 hover:border-primary'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-auto">
              <button onClick={handleAddToCart}
                className="flex-1 py-3.5 font-sans text-xs tracking-heritage uppercase text-ivory hover:shadow-gold transition-all duration-500 relative overflow-hidden group"
                style={{ background: '#6B1A1A' }}>
                <div className="absolute inset-0 bg-gradient-gold opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="relative z-10">Add to Cart</span>
              </button>
              <button onClick={() => toggleWishlist(product.id)}
                className={`px-4 border transition-all duration-300 ${wishlisted ? 'border-primary bg-primary/10 text-primary' : 'border-sand text-text/40 hover:border-primary hover:text-primary'}`}>
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-primary' : ''}`} />
              </button>
            </div>

            <Link to={`/product/${product.id}`} onClick={onClose}
              className="mt-4 flex items-center justify-center gap-2 font-sans text-[11px] tracking-heritage uppercase text-text/40 hover:text-primary transition-colors">
              View Full Details <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default QuickViewModal;
