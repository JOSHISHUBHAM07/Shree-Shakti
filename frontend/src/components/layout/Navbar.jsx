import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, User, Menu, Heart, LogOut, LayoutDashboard, Shield } from 'lucide-react';
import useUIStore from '../../store/uiStore';
import useCartStore from '../../store/cartStore';
import useAuthStore from '../../store/authStore';

const Navbar = ({ onMobileMenuOpen }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { openCart } = useUIStore();
  const { cartItems } = useCartStore();
  const { user, session, logout, isAdmin, getDisplayName, getAvatar } = useAuthStore();
  const navigate = useNavigate();
  const loggedIn = !!session;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const avatar = getAvatar?.();
  const displayName = getDisplayName?.() || '';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      isScrolled ? 'bg-background/95 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'
    }`}>
      <div className="container mx-auto px-6 flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-4">
          <button onClick={onMobileMenuOpen} className="lg:hidden">
            <Menu className="w-6 h-6 text-text" />
          </button>
          <nav className="hidden lg:flex items-center gap-8">
            {[['Shop', '/shop'], ['Sarees', '/shop?category=Sarees'], ['Festive', '/shop?category=Festive'], ['Western', '/shop?category=Western']].map(([label, to]) => (
              <Link key={label} to={to} className="font-sans text-xs uppercase tracking-widest text-text hover:text-primary transition-colors">{label}</Link>
            ))}
          </nav>
        </div>

        {/* Center Logo */}
        <Link to="/" className="font-script text-4xl text-primary absolute left-1/2 -translate-x-1/2">
          Shree Shakti
        </Link>

        {/* Right */}
        <div className="flex items-center gap-5">
          <button className="hidden lg:block"><Search className="w-5 h-5 text-text hover:text-primary transition-colors" /></button>
          <Link to="/wishlist" className="hidden lg:block"><Heart className="w-5 h-5 text-text hover:text-primary transition-colors" /></Link>

          {/* User */}
          {loggedIn ? (
            <div className="relative hidden lg:block" ref={dropdownRef}>
              <button onClick={() => setDropdownOpen(p => !p)} className="flex items-center gap-2">
                {avatar ? (
                  <img src={avatar} alt={displayName} className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/30" />
                ) : (
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                    <span className="font-script text-primary text-sm">{displayName[0]}</span>
                  </div>
                )}
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-3 w-56 bg-white shadow-xl border border-gray-100 z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-serif text-sm text-text truncate">{displayName}</p>
                    <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  </div>
                  <Link to="/dashboard" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-text hover:bg-gray-50 hover:text-primary transition-colors">
                    <LayoutDashboard className="w-4 h-4" /> My Account
                  </Link>
                  <Link to="/wishlist" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-text hover:bg-gray-50 hover:text-primary transition-colors">
                    <Heart className="w-4 h-4" /> Wishlist
                  </Link>
                  {isAdmin?.() && (
                    <Link to="/admin" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-primary font-medium hover:bg-primary/5 transition-colors">
                      <Shield className="w-4 h-4" /> Admin Panel
                    </Link>
                  )}
                  <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors border-t border-gray-100">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="hidden lg:block">
              <User className="w-5 h-5 text-text hover:text-primary transition-colors" />
            </Link>
          )}

          {/* Cart */}
          <button onClick={openCart} className="relative group">
            <ShoppingCart className="w-5 h-5 text-text group-hover:text-primary transition-colors" />
            {cartItems.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-sans">
                {cartItems.length}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
