import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import LoadingScreen from './components/ui/LoadingScreen';
import ProtectedRoute from './components/ui/ProtectedRoute';
import useAuthStore from './store/authStore';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AuthCallback from './pages/AuthCallback';
import Wishlist from './pages/Wishlist';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';
import SearchResults from './pages/SearchResults';
import OrderSuccess from './pages/OrderSuccess';
import OrderTracking from './pages/OrderTracking';
import Profile from './pages/Profile';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import Artisans from './pages/Artisans';

function App() {
  const [appLoading, setAppLoading] = useState(true);
  const { initialize, isLoading: authLoading } = useAuthStore();

  useEffect(() => {
    initialize().finally(() => {
      setTimeout(() => setAppLoading(false), 1800);
    });
  }, []);

  const isLoading = appLoading || authLoading;

  return (
    <>
      <LoadingScreen isLoading={isLoading} />
      {!isLoading && (
        <Router>
          <Routes>
            {/* Auth pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* Main layout */}
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="product/:id" element={<ProductDetails />} />
              <Route path="search" element={<SearchResults />} />
              <Route path="faq" element={<FAQ />} />
              <Route path="contact" element={<Contact />} />
              <Route path="artisans" element={<Artisans />} />

              {/* Dashboard removed — redirect to profile */}
              <Route path="dashboard" element={<Navigate to="/profile" replace />} />

              {/* Protected */}
              <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
              <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="order-success/:id" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
              <Route path="order-success" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
              <Route path="orders/:id" element={<ProtectedRoute><OrderTracking /></ProtectedRoute>} />

              {/* Admin only */}
              <Route path="admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Router>
      )}
    </>
  );
}

export default App;
