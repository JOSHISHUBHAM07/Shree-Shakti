import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
      >
        <h1 className="font-script text-[10rem] leading-none text-primary/10 select-none">404</h1>
        <h2 className="font-serif text-4xl text-text -mt-6 mb-4">Page Not Found</h2>
        <p className="text-gray-500 font-sans mb-10 max-w-md mx-auto">
          The page you are looking for doesn't exist or has been moved. Let's take you back to something beautiful.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            to="/"
            className="px-8 py-4 bg-primary text-white font-sans text-sm tracking-widest uppercase hover:bg-secondary hover:text-primary transition-all duration-500"
          >
            Go Home
          </Link>
          <Link
            to="/shop"
            className="px-8 py-4 border border-gray-300 text-text font-sans text-sm tracking-widest uppercase hover:border-primary hover:text-primary transition-all duration-500"
          >
            Shop Now
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
