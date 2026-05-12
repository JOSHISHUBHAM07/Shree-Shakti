import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X, ShoppingBag } from 'lucide-react';
import useWishlistStore from '../store/wishlistStore';
import useCartStore from '../store/cartStore';
import useUIStore from '../store/uiStore';
import LotusMotif from '../components/ui/LotusMotif';
import SectionHeader from '../components/ui/SectionHeader';

export default function Wishlist() {
  const { items: wishlist, fetchWishlist, toggleWishlist, isLoading } = useWishlistStore();
  const { addToCart } = useCartStore();
  const { openCart } = useUIStore();

  useEffect(() => { window.scrollTo(0, 0); fetchWishlist(); }, []);

  const handleMoveToCart = (item) => {
    addToCart(item, 'Standard', null);
    toggleWishlist(item.id);
    openCart();
  };

  return (
    <div className="pt-28 pb-24 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeader tag="My Wishlist" title="Saved with" titleLine2="Love"
          subtitle={`${wishlist.length} piece${wishlist.length !== 1 ? 's' : ''} saved for later`}
          className="mb-16" />

        {isLoading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {[1,2,3,4].map(i => <div key={i}><div className="aspect-[3/4] shimmer mb-4" /><div className="shimmer h-4 mb-2" /><div className="shimmer h-3 w-1/2" /></div>)}
          </div>
        )}

        {!isLoading && wishlist.length === 0 && (
          <div className="flex flex-col items-center py-24 gap-6">
            <LotusMotif size={90} color="#C9A84C" opacity={0.25} />
            <p className="font-display italic text-text/30 text-2xl" style={{ fontWeight: 300 }}>Save what moves your soul</p>
            <p className="font-sans text-xs text-text/25 text-center max-w-xs">Browse our collections and heart the pieces that speak to you</p>
            <Link to="/shop" className="px-8 py-3 font-sans text-xs tracking-heritage uppercase transition-all hover:shadow-gold"
              style={{ background: '#6B1A1A', color: '#F5EFE6' }}>
              Explore Collections
            </Link>
          </div>
        )}

        {!isLoading && wishlist.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
            {wishlist.map((item, i) => (
              <motion.div key={item.id}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="group relative">
                <div className="relative aspect-[3/4] overflow-hidden bg-sand mb-4">
                  <img src={item.image} alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                  <button onClick={() => toggleWishlist(item.id)}
                    className="absolute top-3 right-3 w-8 h-8 bg-ivory/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-ivory text-text/50">
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                    <button onClick={() => handleMoveToCart(item)}
                      className="w-full py-3 flex items-center justify-center gap-2 font-sans text-[10px] tracking-heritage uppercase"
                      style={{ background: '#6B1A1A', color: '#F5EFE6' }}>
                      <ShoppingBag className="w-3.5 h-3.5" /> Move to Cart
                    </button>
                  </div>
                </div>
                <p className="font-sans text-[9px] tracking-royal uppercase text-text/35 mb-1">{item.category}</p>
                <Link to={`/product/${item.id}`}>
                  <h3 className="font-display text-base text-text hover:text-primary transition-colors leading-tight mb-1" style={{ fontWeight: 400 }}>{item.name}</h3>
                </Link>
                <p className="font-display text-sm text-primary">₹{item.price?.toLocaleString()}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
