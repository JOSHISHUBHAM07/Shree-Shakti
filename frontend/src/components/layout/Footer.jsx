import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-secondary/30 pt-16 pb-8">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Info */}
          <div className="col-span-1 md:col-span-1">
            <h2 className="font-script text-4xl text-primary font-bold mb-4">Shree Shakti</h2>
            <p className="text-sm text-gray-500 mb-6 font-sans">
              Discover our signature collection of premium women's clothing, blending Indian cultural aesthetics with modern boutique luxury.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-text mb-4">Shop</h3>
            <ul className="space-y-3">
              <li><Link to="/category/sarees" className="text-gray-500 hover:text-primary transition-colors text-sm">Sarees</Link></li>
              <li><Link to="/category/kurtis" className="text-gray-500 hover:text-primary transition-colors text-sm">Kurtis</Link></li>
              <li><Link to="/category/western" className="text-gray-500 hover:text-primary transition-colors text-sm">Western Wear</Link></li>
              <li><Link to="/category/festive" className="text-gray-500 hover:text-primary transition-colors text-sm">Festive Collection</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-text mb-4">Help</h3>
            <ul className="space-y-3">
              <li><Link to="/contact" className="text-gray-500 hover:text-primary transition-colors text-sm">Contact Us</Link></li>
              <li><Link to="/shipping" className="text-gray-500 hover:text-primary transition-colors text-sm">Shipping Info</Link></li>
              <li><Link to="/returns" className="text-gray-500 hover:text-primary transition-colors text-sm">Returns & Exchanges</Link></li>
              <li><Link to="/faq" className="text-gray-500 hover:text-primary transition-colors text-sm">FAQ</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-text mb-4">Newsletter</h3>
            <p className="text-sm text-gray-500 mb-4">Subscribe for exclusive offers and new arrival alerts.</p>
            <form className="flex border-b border-gray-300 pb-2">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="bg-transparent border-none outline-none text-sm w-full text-text placeholder-gray-400"
              />
              <button type="submit" className="text-primary text-sm font-medium hover:text-secondary transition-colors uppercase tracking-wider">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-gray-100 text-xs text-gray-400">
          <p>&copy; {new Date().getFullYear()} Shree Shakti. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
