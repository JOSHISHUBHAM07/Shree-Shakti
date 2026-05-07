import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart } from 'lucide-react';

const wishlistItems = [
  { id: 1, name: 'Gold Fusion Dress', price: 8999, category: 'Western', image: '/assets/western_model_1778095780004.png' },
  { id: 2, name: 'Blush Rose Kurti', price: 4999, category: 'Kurtis', image: '/assets/kurti_model_1778095763402.png' },
  { id: 3, name: 'Regal Festive Lehenga', price: 24999, category: 'Festive', image: '/assets/festive_model_1778095801416.png' },
];

const Wishlist = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="pt-32 pb-24 bg-background min-h-screen">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="font-serif text-5xl text-text mb-4 flex items-center justify-center gap-4">
            <Heart className="w-10 h-10 text-primary fill-current" />
            My Wishlist
          </h1>
          <p className="text-gray-500 font-sans">{wishlistItems.length} items saved</p>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="text-center py-24">
            <Heart className="w-16 h-16 text-gray-200 mx-auto mb-6" />
            <h2 className="font-serif text-2xl text-gray-400 mb-4">Your wishlist is empty</h2>
            <Link to="/shop" className="inline-block px-8 py-3 bg-primary text-white font-sans text-sm tracking-widest uppercase hover:bg-secondary hover:text-primary transition-all duration-500">
              Discover Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {wishlistItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group"
              >
                <div className="relative overflow-hidden aspect-[3/4] mb-4 bg-white shadow-sm">
                  <Link to={`/product/${item.id}`}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                  </Link>
                  {/* Remove from wishlist */}
                  <button className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-primary hover:text-white transition-all">
                    <Heart className="w-4 h-4 fill-current text-primary" />
                  </button>
                  {/* Quick Add */}
                  <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-2 group-hover:translate-y-0">
                    <button className="w-full py-3 bg-white text-primary text-xs uppercase tracking-widest font-medium hover:bg-primary hover:text-white transition-colors flex items-center justify-center gap-2 shadow-lg">
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </button>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">{item.category}</p>
                  <Link to={`/product/${item.id}`}>
                    <h3 className="font-serif text-lg text-text hover:text-primary transition-colors">{item.name}</h3>
                  </Link>
                  <p className="text-sm text-gray-600 mt-1">₹{item.price.toLocaleString()}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
