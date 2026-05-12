import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, User, Menu, X, LogOut, LayoutDashboard, Shield, ChevronDown, Package, Settings } from 'lucide-react';
import useUIStore from '../../store/uiStore';
import useCartStore from '../../store/cartStore';
import useAuthStore from '../../store/authStore';
import SearchBar from '../ui/SearchBar';
import AnnouncementBar from '../ui/AnnouncementBar';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Collections', to: '/shop' },
  { label: 'Sarees', to: '/shop?category=Sarees' },
  { label: 'Lehengas', to: '/shop?category=Lehengas' },
  { label: 'Handloom', to: '/shop?category=Handloom' },
  { label: 'Artisans', to: '/artisans' },
];

const Navbar = ({ onMobileMenuOpen }) => {
  const [showBar, setShowBar] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  const { openCart } = useUIStore();
  const { cartItems } = useCartStore();
  const { user, session, logout, isAdmin, getDisplayName, getAvatar } = useAuthStore();
  const navigate = useNavigate();
  const loggedIn = !!session;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const avatar = getAvatar?.();
  const displayName = getDisplayName?.() || '';
  const isHeroPage = location.pathname === '/';

  const navTextClass = isScrolled || !isHeroPage
    ? 'text-text/70 hover:text-primary'
    : 'text-ivory/80 hover:text-ivory';
  const iconClass = isScrolled || !isHeroPage
    ? 'text-text/70 hover:text-primary'
    : 'text-ivory/80 hover:text-ivory';

  return (
    <>
      {showBar && <AnnouncementBar onClose={() => setShowBar(false)} />}

      <header className={`fixed left-0 right-0 z-50 transition-all duration-500 ${showBar && !isScrolled ? 'top-[36px]' : 'top-0'} ${
        isScrolled ? 'py-3 bg-ivory/95 backdrop-blur-md shadow-luxury border-b border-sand/60'
        : isHeroPage ? 'py-5 bg-transparent'
        : 'py-4 bg-ivory/90 backdrop-blur-sm border-b border-sand/40'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Left Nav - desktop */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.slice(0, 3).map(({ label, to }) => (
              <Link key={label} to={to}
                className={`relative font-sans text-[11px] tracking-heritage uppercase transition-colors duration-300 group ${navTextClass}`}>
                {label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-gold transition-all duration-500 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <button onClick={() => setMobileOpen(true)} className="lg:hidden" aria-label="Open menu">
            <Menu className={`w-5 h-5 ${isScrolled || !isHeroPage ? 'text-text' : 'text-ivory'}`} />
          </button>

          {/* Center Logo */}
          <Link to="/" className="absolute left-1/2 -translate-x-1/2">
            <span className={`font-script transition-all duration-500 ${
              isScrolled ? 'text-3xl text-primary'
              : isHeroPage ? 'text-4xl text-ivory'
              : 'text-3xl text-primary'
            }`}>Shree Shakti</span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-5 ml-auto">
            <nav className="hidden lg:flex items-center gap-8 mr-4">
              {NAV_LINKS.slice(3).map(({ label, to }) => (
                <Link key={label} to={to}
                  className={`relative font-sans text-[11px] tracking-heritage uppercase transition-colors duration-300 group ${navTextClass}`}>
                  {label}
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-gold transition-all duration-500 group-hover:w-full" />
                </Link>
              ))}
            </nav>

            {/* ── Inline Search (desktop) ── */}
            <div className="hidden sm:block">
              <SearchBar iconClass={iconClass} />
            </div>

            <Link to="/wishlist" aria-label="Wishlist" className="hidden sm:block">
              <Heart className={`w-[18px] h-[18px] transition-colors ${iconClass}`} />
            </Link>

            {/* User */}
            {loggedIn ? (
              <div className="relative hidden lg:block" ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(p => !p)} className="flex items-center gap-1.5">
                  {avatar
                    ? <img src={avatar} alt={displayName} className="w-8 h-8 rounded-full object-cover ring-2 ring-gold/40" />
                    : <div className="w-8 h-8 bg-maroon rounded-full flex items-center justify-center">
                        <span className="font-script text-gold text-sm">{displayName[0]}</span>
                      </div>
                  }
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''} ${iconClass}`} />
                </button>
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }}
                      className="absolute right-0 top-full mt-3 w-56 bg-ivory shadow-luxury border border-sand z-50"
                    >
                      <div className="px-4 py-3 border-b border-sand">
                        <p className="font-display text-sm text-text font-medium">{displayName}</p>
                        <p className="text-xs text-text/40 mt-0.5">{user?.email}</p>
                      </div>
                      <Link to="/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-text/70 hover:text-primary hover:bg-sand/50 transition-colors">
                        <LayoutDashboard className="w-4 h-4" /> My Account
                      </Link>
                      <Link to="/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-text/70 hover:text-primary hover:bg-sand/50 transition-colors">
                        <Settings className="w-4 h-4" /> Settings
                      </Link>
                      <Link to="/wishlist" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-text/70 hover:text-primary hover:bg-sand/50 transition-colors">
                        <Heart className="w-4 h-4" /> Wishlist
                      </Link>
                      {isAdmin?.() && (
                        <Link to="/admin" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gold font-medium hover:bg-gold/10 transition-colors">
                          <Shield className="w-4 h-4" /> Admin Panel
                        </Link>
                      )}
                      <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600/70 hover:bg-red-50 transition-colors border-t border-sand">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" aria-label="Login" className="hidden lg:block">
                <User className={`w-5 h-5 transition-colors ${iconClass}`} />
              </Link>
            )}

            {/* Cart */}
            <button onClick={openCart} className="relative group" aria-label="Cart">
              <ShoppingBag className={`w-5 h-5 transition-colors group-hover:text-gold ${iconClass}`} />
              {cartItems.length > 0 && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 bg-gold text-maroon-dark text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-sans font-semibold">
                  {cartItems.length}
                </motion.span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-maroon-dark/80 backdrop-blur-sm z-[60]" />
            <motion.div
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-80 z-[70] flex flex-col"
              style={{ background: '#2A0808' }}
            >
              <div className="absolute inset-0 bandhani-pattern opacity-10 pointer-events-none" />
              <div className="relative z-10 flex flex-col h-full p-8">
                <div className="flex items-center justify-between mb-8">
                  <span className="font-script text-3xl text-gold">Shree Shakti</span>
                  <button onClick={() => setMobileOpen(false)}><X className="w-5 h-5 text-ivory/60" /></button>
                </div>

                {/* Mobile inline search */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const q = e.target.elements.mobileSearch.value.trim();
                    if (q) { navigate(`/shop?search=${encodeURIComponent(q)}`); setMobileOpen(false); }
                  }}
                  className="flex items-center bg-white/10 border border-white/20 px-3 py-2 gap-2 mb-6"
                >
                  <svg className="w-3.5 h-3.5 text-ivory/40" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  <input
                    name="mobileSearch"
                    placeholder="Search products…"
                    className="flex-1 bg-transparent font-sans text-sm text-ivory/80 outline-none placeholder-ivory/30"
                  />
                </form>

                <nav className="flex flex-col gap-1 flex-1">
                  {NAV_LINKS.map(({ label, to }, i) => (
                    <motion.div key={label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 + 0.1 }}>
                      <Link to={to} className="block py-4 font-display text-2xl text-ivory/80 hover:text-gold transition-colors border-b border-white/5" style={{ fontWeight: 300 }}>
                        {label}
                      </Link>
                    </motion.div>
                  ))}
                </nav>
                <div className="mt-auto pt-8 border-t border-white/10">
                  {loggedIn ? (
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-maroon rounded-full flex items-center justify-center">
                        <span className="font-script text-gold">{displayName[0]}</span>
                      </div>
                      <div>
                        <p className="font-sans text-xs text-ivory/80">{displayName}</p>
                        <Link to="/profile" className="font-sans text-[10px] text-gold/70 hover:text-gold">My Account →</Link>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <Link to="/login" className="flex-1 text-center py-3 border border-gold/40 text-gold font-sans text-xs tracking-heritage uppercase hover:bg-gold hover:text-maroon-dark transition-all">Login</Link>
                      <Link to="/signup" className="flex-1 text-center py-3 bg-gold text-maroon-dark font-sans text-xs tracking-heritage uppercase hover:bg-gold-light transition-all">Sign Up</Link>
                    </div>
                  )}
                  <p className="font-display italic text-ivory/20 text-sm mt-6" style={{ fontWeight: 300 }}>"Woven in Heritage, Draped in Grace"</p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
