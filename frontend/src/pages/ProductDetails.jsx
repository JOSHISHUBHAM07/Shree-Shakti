import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Star, Heart, Truck, RefreshCw, Shield, Share2, AlertTriangle, Tag } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import useProductStore from '../store/productStore';
import useCartStore from '../store/cartStore';
import useUIStore from '../store/uiStore';
import useWishlistStore from '../store/wishlistStore';
import LotusMotif from '../components/ui/LotusMotif';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import ProductReviews from '../components/product/ProductReviews';
import PincodeChecker from '../components/product/PincodeChecker';
import SizeGuideModal from '../components/product/SizeGuideModal';
import RelatedProducts from '../components/product/RelatedProducts';
import RecentlyViewed, { addToRecentlyViewed } from '../components/product/RecentlyViewed';
import StickyAddToCart from '../components/product/StickyAddToCart';

const OFFERS = [
  { icon: Tag, text: '5% off on UPI payments' },
  { icon: RefreshCw, text: '15-day hassle-free returns' },
  { icon: Shield, text: 'Authentic artisan guarantee' },
];

export default function ProductDetails() {
  const { id } = useParams();
  const { currentProduct: product, fetchProductById, isLoading } = useProductStore();
  const { addToCart } = useCartStore();
  const { openCart } = useUIStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState(0);
  const [expandedSection, setExpandedSection] = useState('Fabric Details');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const [copied, setCopied] = useState(false);
  const ctaRef = useRef(null);

  useEffect(() => { window.scrollTo(0, 0); fetchProductById(id); setActiveImage(0); }, [id]);
  useEffect(() => { if (product?.sizes?.length) setSelectedSize(product.sizes[0]); }, [product]);

  useEffect(() => {
    if (product) addToRecentlyViewed(product);
  }, [product]);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => setShowSticky(!entry.isIntersecting), { threshold: 0 });
    if (ctaRef.current) obs.observe(ctaRef.current);
    return () => obs.disconnect();
  }, [product]);

  const handleAddToCart = () => { addToCart(product, selectedSize, product?.colors?.[selectedColor] || null); openCart(); };
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => { setCopied(false); setShowShare(false); }, 2000);
  };

  const wishlisted = isWishlisted(product?.id);

  if (isLoading || !product) return (
    <div className="pt-32 min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
      <LotusMotif size={70} color="#C9A84C" opacity={0.3} />
      <p className="font-display italic text-text/30 text-2xl" style={{ fontWeight: 300 }}>Loading luxury...</p>
    </div>
  );

  const images = product.images || [product.image, product.image, product.image];
  const details = product.details || {
    'Fabric Details': 'Pure handwoven silk with natural dyes, finished with antique gold zari border.',
    'Artisan Story': 'Crafted by third-generation Bandhani artisans from Jamnagar with 32+ years of expertise.',
    'Cultural Heritage': 'Drawing from 400-year-old Gujarati textile traditions with authentic resist-dyeing techniques.',
    'Care Instructions': 'Dry clean only. Store in muslin cloth. Avoid direct sunlight. Steam, do not iron directly.',
  };

  return (
    <>
      {showSizeGuide && <SizeGuideModal onClose={() => setShowSizeGuide(false)} />}
      <StickyAddToCart product={product} selectedSize={selectedSize} selectedColor={product?.colors?.[selectedColor]} show={showSticky} />

      <div className="pt-24 pb-24 bg-ivory min-h-screen">
        <div className="max-w-7xl mx-auto px-6 mb-6">
          <Breadcrumbs items={[{ label: 'Shop', to: '/shop' }, { label: product.category, to: `/shop?category=${product.category}` }, { label: product.name }]} />
        </div>

        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
            {/* Image gallery */}
            <div className="lg:w-[55%] flex flex-col gap-4">
              {/* Main image */}
              <div className="w-full aspect-[3/4] overflow-hidden bg-sand relative group cursor-zoom-in">
                <AnimatePresence mode="wait">
                  <motion.img key={activeImage} src={images[activeImage]} alt={product.name}
                    initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-125" />
                </AnimatePresence>
                <LotusMotif className="absolute bottom-4 right-4" size={40} color="#C9A84C" opacity={0.2} animate={false} />
                {product.stock <= 5 && product.stock > 0 && (
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span className="font-sans text-[10px] tracking-heritage uppercase text-amber-700">Only {product.stock} left!</span>
                  </div>
                )}
              </div>
              {/* Thumbnails — horizontal scroll on mobile */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
                  {images.map((img, idx) => (
                    <button key={idx} onClick={() => setActiveImage(idx)}
                      className={`w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0 overflow-hidden border-2 transition-all duration-300 ${activeImage === idx ? 'border-primary opacity-100' : 'border-transparent opacity-40 hover:opacity-70'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product info */}
            <div className="lg:w-[45%] flex flex-col">
              <p className="font-sans text-[10px] tracking-royal uppercase text-text/40 mb-2">{product.category}</p>
              <h1 className="font-display font-light text-text leading-tight mb-3" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
                {product.name}
              </h1>

              <div className="flex items-center gap-4 mb-4">
                <span className="font-display text-3xl text-primary">₹{product.price?.toLocaleString()}</span>
                {product.mrp && product.mrp > product.price && (
                  <span className="font-sans text-sm text-text/40 line-through">₹{product.mrp?.toLocaleString()}</span>
                )}
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(s => <Star key={s} className={`w-3.5 h-3.5 ${s <= 4 ? 'fill-gold text-gold' : 'text-sand'}`} />)}
                  <span className="font-sans text-xs text-text/40 ml-1">(127)</span>
                </div>
              </div>

              {/* Offers */}
              <div className="flex flex-wrap gap-2 mb-5">
                {OFFERS.map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-1.5 px-3 py-1.5 bg-gold/8 border border-gold/20">
                    <Icon className="w-3 h-3 text-gold" />
                    <span className="font-sans text-[10px] text-text/60">{text}</span>
                  </div>
                ))}
              </div>

              <p className="font-sans text-sm text-text/60 leading-relaxed mb-6">{product.description}</p>

              {/* Colors */}
              {product.colors?.length > 0 && (
                <div className="mb-5">
                  <p className="font-sans text-[10px] tracking-heritage uppercase text-text/50 mb-3">Colour</p>
                  <div className="flex gap-3">
                    {product.colors.map((c, idx) => (
                      <button key={idx} onClick={() => setSelectedColor(idx)}
                        className={`w-8 h-8 rounded-full border-2 transition-all duration-300 ${selectedColor === idx ? 'border-primary scale-110' : 'border-transparent hover:border-sand'}`}
                        style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {product.sizes?.length > 0 && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <p className="font-sans text-[10px] tracking-heritage uppercase text-text/50">Size</p>
                    <button onClick={() => setShowSizeGuide(true)} className="font-sans text-[10px] underline text-text/40 hover:text-primary transition-colors flex items-center gap-1">
                      Size Guide
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map(s => (
                      <button key={s} onClick={() => setSelectedSize(s)}
                        className={`px-5 py-2.5 border font-sans text-sm transition-all duration-300 ${
                          selectedSize === s ? 'border-primary bg-primary text-ivory' : 'border-sand text-text/60 hover:border-primary hover:text-primary'
                        }`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* CTAs */}
              <div ref={ctaRef} className="flex flex-col sm:flex-row gap-3 mb-6">
                <button onClick={handleAddToCart}
                  className="flex-1 py-4 font-sans text-xs tracking-royal uppercase transition-all duration-500 hover:shadow-gold relative overflow-hidden group"
                  style={{ background: '#6B1A1A', color: '#F5EFE6' }}>
                  <span className="relative z-10">Add to Cart</span>
                  <div className="absolute inset-0 bg-gradient-gold opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </button>
                <div className="flex gap-3 sm:flex-none">
                  <button onClick={() => toggleWishlist(product.id)}
                    className={`flex-1 sm:flex-none px-5 border transition-all duration-300 flex items-center justify-center py-4 sm:py-0 ${
                      wishlisted ? 'border-primary bg-primary/10 text-primary' : 'border-sand text-text/40 hover:border-primary hover:text-primary'
                    }`}>
                    <Heart className={`w-5 h-5 ${wishlisted ? 'fill-primary' : ''}`} />
                  </button>
                  {/* Share */}
                  <div className="relative flex-1 sm:flex-none">
                    <button onClick={() => setShowShare(p => !p)}
                      className="w-full h-full px-5 py-4 sm:py-0 border border-sand text-text/40 hover:border-primary hover:text-primary transition-all flex items-center justify-center">
                      <Share2 className="w-5 h-5" />
                    </button>
                    <AnimatePresence>
                      {showShare && (
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}
                          className="absolute right-0 bottom-full mb-2 bg-ivory border border-sand shadow-luxury p-4 w-52 z-20">
                          <p className="font-sans text-[10px] tracking-heritage uppercase text-text/40 mb-3">Share this piece</p>
                          <button onClick={handleShare} className="w-full py-2.5 border border-sand font-sans text-xs text-text/60 hover:border-primary hover:text-primary transition-colors">
                            {copied ? '✓ Link Copied!' : 'Copy Link'}
                          </button>
                          <a href={`https://wa.me/?text=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer"
                            className="mt-2 flex items-center justify-center w-full py-2.5 bg-green-600 text-white font-sans text-xs">
                            Share on WhatsApp
                          </a>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Pincode */}
              <PincodeChecker />

              {/* Trust badges */}
              <div className="flex flex-wrap gap-4 my-5">
                {[{ icon: Truck, text: 'Free shipping above ₹2,000' }, { icon: Shield, text: 'Artisan authenticity certificate' }].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5 text-gold" />
                    <span className="font-sans text-[11px] text-text/50">{text}</span>
                  </div>
                ))}
              </div>

              {/* Accordion */}
              <div className="border-t border-sand">
                {Object.entries(details).map(([key, value]) => (
                  <div key={key} className="border-b border-sand">
                    <button onClick={() => setExpandedSection(expandedSection === key ? null : key)}
                      className="w-full py-4 flex justify-between items-center text-left group">
                      <span className="font-display text-base text-text group-hover:text-primary transition-colors">{key}</span>
                      {expandedSection === key ? <ChevronUp className="w-4 h-4 text-text/40" /> : <ChevronDown className="w-4 h-4 text-text/40" />}
                    </button>
                    <AnimatePresence initial={false}>
                      {expandedSection === key && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                          <p className="pb-5 font-sans text-sm text-text/55 leading-relaxed">{value}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Reviews, Related, Recently Viewed */}
          <ProductReviews productId={id} />
          <RelatedProducts currentId={id} category={product.category} />
          <RecentlyViewed currentId={id} />
        </div>
      </div>
    </>
  );
}
