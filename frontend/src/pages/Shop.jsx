import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import useProductStore from '../store/productStore';

const Shop = () => {
  const { products, categories, fetchProducts, fetchCategories, isLoading } = useProductStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'All';

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts({ category: activeCategory });
  }, [activeCategory]);

  return (
    <div className="pt-32 pb-24 bg-background min-h-screen">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="font-serif text-5xl text-text mb-4">Shop Collection</h1>
          <p className="text-gray-500 max-w-2xl mx-auto font-sans">
            Explore our meticulously curated selection of premium Indian and fusion wear.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-16">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSearchParams(cat === 'All' ? {} : { category: cat })}
              className={`px-6 py-2 rounded-full text-sm tracking-wider uppercase transition-all duration-300 ${
                activeCategory === cat
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-white text-gray-500 hover:bg-secondary hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading && <div className="text-center text-primary py-10 font-serif">Loading elegant collections...</div>}

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-16 gap-x-8">
          {products.map((product, index) => (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              key={product.id}
            >
              <Link to={`/product/${product.id}`} className="group cursor-pointer flex flex-col block">
                <div className="relative overflow-hidden aspect-[3/4] mb-4 bg-white shadow-sm">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                  {/* Hover Quick Add */}
                  <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform translate-y-4 group-hover:translate-y-0">
                    <button onClick={(e) => { e.preventDefault(); /* open cart here */ }} className="w-full py-3 bg-white text-primary text-sm uppercase tracking-widest font-medium hover:bg-primary hover:text-white transition-colors shadow-lg">
                      Add to Cart
                    </button>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">{product.category}</p>
                  <h3 className="font-serif text-xl text-text mb-2 group-hover:text-primary transition-colors">{product.name}</h3>
                  <p className="font-sans text-sm text-gray-600 font-medium">₹{product.price.toLocaleString()}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Shop;
