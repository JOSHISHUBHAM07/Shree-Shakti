import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Star, Heart } from 'lucide-react';
import { useParams } from 'react-router-dom';
import useUIStore from '../store/uiStore';
import useProductStore from '../store/productStore';
import useCartStore from '../store/cartStore';

const ProductDetails = () => {
  const { id } = useParams();
  const { currentProduct: product, fetchProductById, isLoading } = useProductStore();
  const { addToCart } = useCartStore();
  
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [selectedColor, setSelectedColor] = useState(0);
  const [expandedSection, setExpandedSection] = useState('Fabric');
  const { openCart } = useUIStore();

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchProductById(id);
  }, [id]);

  if (isLoading || !product) {
    return <div className="pt-32 pb-24 text-center font-serif text-primary text-xl min-h-screen">Loading luxury...</div>;
  }

  // Adding mock details just for the layout if not provided by backend
  const displayImages = product.images || [product.image, product.image, product.image];
  const displayDetails = product.details || {
    'Fabric': 'Pure Silk Blend',
    'Care': 'Dry Clean Only',
    'Delivery': 'Ships within 3-5 business days',
  };

  const handleAddToCart = () => {
    addToCart(product, selectedSize, product.colors[selectedColor]);
    openCart();
  };

  return (
    <div className="pt-32 pb-24 bg-white min-h-screen">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* Left: Image Gallery */}
          <div className="lg:w-1/2 flex gap-4">
            <div className="flex flex-col gap-4 w-24">
              {displayImages.map((img, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-[3/4] overflow-hidden border-2 transition-all duration-300 ${activeImage === idx ? 'border-primary' : 'border-transparent opacity-50 hover:opacity-100'}`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="flex-1 aspect-[3/4] bg-background overflow-hidden relative group cursor-crosshair"
            >
              <img src={displayImages[activeImage]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-125" />
            </motion.div>
          </div>

          {/* Right: Product Info */}
          <div className="lg:w-1/2 flex flex-col pt-8">
            <p className="text-sm text-gray-500 tracking-widest uppercase mb-2">{product.category}</p>
            <h1 className="font-serif text-4xl md:text-5xl text-text mb-4">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <span className="font-sans text-2xl text-text font-medium">₹{product.price.toLocaleString()}</span>
              <div className="flex text-accent">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4" />
                <span className="text-gray-400 text-sm ml-2 font-sans">(12 Reviews)</span>
              </div>
            </div>

            <p className="text-gray-600 font-sans leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Colors */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-text uppercase tracking-wider mb-3">Color</h3>
              <div className="flex gap-3">
                {product.colors.map((color, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setSelectedColor(idx)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === idx ? 'border-text scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${idx}`}
                  />
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-text uppercase tracking-wider">Size</h3>
                <button className="text-sm text-gray-400 underline hover:text-primary transition-colors">Size Guide</button>
              </div>
              <div className="flex gap-4">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`flex-1 py-3 border border-gray-300 font-sans text-sm transition-all duration-300 ${selectedSize === size ? 'bg-text text-white border-text' : 'bg-white text-text hover:border-text'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Add to Cart */}
            <div className="flex gap-4 mb-12">
              <button 
                onClick={handleAddToCart}
                className="flex-1 bg-primary text-white py-4 font-sans text-sm tracking-widest uppercase hover:bg-secondary hover:text-primary transition-all duration-500 shadow-md"
              >
                Add to Cart
              </button>
              <button className="px-5 border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors">
                <Heart className="w-6 h-6 text-gray-400 hover:text-primary transition-colors" />
              </button>
            </div>

            {/* Accordion Details */}
            <div className="border-t border-gray-200">
              {Object.entries(displayDetails).map(([key, value]) => (
                <div key={key} className="border-b border-gray-200">
                  <button 
                    onClick={() => setExpandedSection(expandedSection === key ? null : key)}
                    className="w-full py-4 flex justify-between items-center text-left hover:text-primary transition-colors"
                  >
                    <span className="font-serif text-lg">{key}</span>
                    {expandedSection === key ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                  <motion.div 
                    initial={false}
                    animate={{ height: expandedSection === key ? 'auto' : 0, opacity: expandedSection === key ? 1 : 0 }}
                    className="overflow-hidden"
                  >
                    <p className="pb-4 text-gray-500 font-sans text-sm">{value}</p>
                  </motion.div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
