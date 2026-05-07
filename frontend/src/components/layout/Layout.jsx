import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from '../cart/CartDrawer';
import MobileNav from '../ui/MobileNav';
import ToastContainer from '../ui/Toast';
import useUIStore from '../../store/uiStore';

const Layout = () => {
  const { isCartOpen, closeCart } = useUIStore();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => lenis.destroy();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-text">
      <Navbar onMobileMenuOpen={() => setIsMobileNavOpen(true)} />
      <MobileNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
      <ToastContainer />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
