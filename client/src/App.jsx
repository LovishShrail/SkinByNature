import { useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

// Providers
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Wishlist from './pages/Wishlist';
import TrackOrder from './pages/TrackOrder';

// Custom inline Instagram SVG Icon for absolute compatibility
const InstagramIcon = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

// Overlays
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SearchOverlay from './components/SearchOverlay';
import CartDrawer from './components/CartDrawer';
import QuickViewModal from './components/QuickViewModal';

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Stack of Toast notifications
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove toast after 3.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Router>
            <div className="min-h-screen flex flex-col justify-between bg-brand-cream relative">
              
              {/* Sticky Header */}
              <Navbar 
                onSearchOpen={() => setSearchOpen(true)}
                onCartOpen={() => setCartOpen(true)}
              />

              {/* Central Routes */}
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home onQuickView={setQuickViewProduct} addToast={addToast} />} />
                  <Route path="/shop" element={<Shop onQuickView={setQuickViewProduct} addToast={addToast} />} />
                  <Route path="/product/:id" element={<ProductDetail onQuickView={setQuickViewProduct} addToast={addToast} />} />
                  <Route path="/cart" element={<Cart addToast={addToast} />} />
                  <Route path="/checkout" element={<Checkout addToast={addToast} />} />
                  <Route path="/login" element={<Auth addToast={addToast} />} />
                  <Route path="/dashboard" element={<Dashboard addToast={addToast} />} />
                  <Route path="/admin" element={<AdminDashboard addToast={addToast} />} />
                  <Route path="/wishlist" element={<Wishlist addToast={addToast} />} />
                  <Route path="/track-order" element={<TrackOrder addToast={addToast} />} />
                  
                  {/* Premium 404 Layout Fallback */}
                  <Route path="*" element={
                    <div className="text-center py-24 select-none text-brand-green">
                      <span className="text-4xl">🌱</span>
                      <h2 className="font-serif text-2xl font-semibold mt-4">Page Not Found</h2>
                      <p className="text-xs text-brand-dark/60 font-light mt-2">The botanical skincare section you requested does not exist.</p>
                      <Link to="/" className="btn-green text-xs font-semibold mt-6 inline-block">Return Home</Link>
                    </div>
                  } />
                </Routes>
              </main>

              {/* Footer */}
              <Footer addToast={addToast} />

              {/* Overlays Mounts */}
              <SearchOverlay 
                isOpen={searchOpen} 
                onClose={() => setSearchOpen(false)} 
              />

              <CartDrawer 
                isOpen={cartOpen} 
                onClose={() => setCartOpen(false)}
                addToast={addToast}
              />

              {quickViewProduct && (
                <QuickViewModal 
                  product={quickViewProduct} 
                  onClose={() => setQuickViewProduct(null)}
                  addToast={addToast}
                />
              )}

              {/* Global Toast Stack */}
              <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3.5 max-w-sm w-full pointer-events-none px-4 md:px-0">
                {toasts.map((toast) => (
                  <div
                    key={toast.id}
                    onClick={() => removeToast(toast.id)}
                    className="pointer-events-auto bg-brand-green text-brand-cream border border-brand-cream/15 rounded-2xl py-3.5 px-4 shadow-xl text-xs font-medium tracking-wide flex items-center justify-between gap-4 cursor-pointer hover:opacity-90 select-none animate-slide-up"
                  >
                    <span>{toast.message}</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider opacity-50 shrink-0 font-sans hover:underline">Dismiss</span>
                  </div>
                ))}
              </div>

              {/* Floating Help DM Widget */}
              <a
                href="https://www.instagram.com/skinbynature.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="fixed bottom-6 left-6 md:left-auto md:right-6 z-40 bg-brand-green text-brand-cream hover:text-brand-cream border border-brand-cream/10 p-3 md:py-3 md:px-5 rounded-full shadow-2xl flex items-center space-x-2 cursor-pointer transition-all duration-300 hover:shadow-premium hover:-translate-y-1 active:scale-95 group select-none"
                title="Message us on Instagram"
              >
                <InstagramIcon className="w-4.5 h-4.5 text-brand-gold stroke-[1.5] animate-pulse-subtle" />
                <span className="hidden md:inline text-[11px] uppercase tracking-wider font-semibold font-sans">
                  Chat on Instagram
                </span>
              </a>

            </div>
          </Router>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
