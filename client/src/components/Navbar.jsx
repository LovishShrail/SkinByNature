import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, User, Menu, X, Search } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onSearchOpen, onCartOpen }) {
  const { cartItems } = useCart();
  const { wishlist } = useWishlist();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const handleMobileNav = (path) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <nav className="glass-nav sticky top-0 left-0 w-full z-40 bg-brand-cream/80 backdrop-blur-md border-b border-brand-green/5 px-4 md:px-8 py-4 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Mobile Hamburger */}
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden text-brand-green p-1 hover:opacity-80 transition-opacity"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6 stroke-[1.5]" />
          </button>

          {/* Nav Links - Desktop Left */}
          <div className="hidden md:flex items-center space-x-6 text-sm tracking-widest uppercase font-medium">
            <Link to="/shop" className="hover:text-brand-gold transition-colors duration-300">Shop All</Link>
            <Link to="/shop?category=soaps" className="hover:text-brand-gold transition-colors duration-300">Soaps</Link>
            <Link to="/shop?category=serums" className="hover:text-brand-gold transition-colors duration-300">Serums</Link>
            <Link to="/shop?category=lip-care" className="hover:text-brand-gold transition-colors duration-300">Lip Balms</Link>
          </div>

          {/* Logo - Centered */}
          <Link to="/" className="flex items-center space-x-3 select-none ">
            <img src="/Logo.svg" alt="Skin by Nature Logo" className="w-10 h-10 md:w-12 md:h-12 object-contain" />
            <div className="flex flex-col text-left mr-18">
              <span className="font-serif text-lg md:text-2xl tracking-wider text-brand-green font-semibold leading-tight">SKIN BY NATURE</span>
              <span className="hidden md:inline text-[8px] tracking-[0.2em] uppercase text-brand-gold font-semibold">Natural Care. Healthy Glow.</span>
            </div>
          </Link>

          {/* Nav Actions - Right */}
          <div className="flex items-center space-x-3 md:space-x-6 text-brand-green">
            
            {/* Search */}
            <button 
              onClick={onSearchOpen}
              className="p-1 hover:text-brand-gold transition-colors duration-300 cursor-pointer"
              aria-label="Search products"
            >
              <Search className="w-5 h-5 stroke-[1.5]" />
            </button>

            {/* Profile */}
            <Link 
              to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'} 
              className="p-1 hover:text-brand-gold transition-colors duration-300"
              aria-label="User Account"
            >
              <User className="w-5 h-5 stroke-[1.5]" />
            </Link>

            {/* Wishlist */}
            <Link 
              to="/wishlist" 
              className="p-1 hover:text-brand-gold transition-colors duration-300 relative"
              aria-label="Favorites"
            >
              <Heart className="w-5 h-5 stroke-[1.5]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-gold text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-pulse-subtle">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Bag / Cart Toggle */}
            <button 
              onClick={onCartOpen}
              className="p-1 hover:text-brand-gold transition-colors duration-300 relative cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-green text-brand-cream text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

          </div>
        </div>
      </nav>

      {/* Mobile Drawer Navigation Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden animate-fade-in">
          {/* Blur background */}
          <div 
            onClick={() => setMobileMenuOpen(false)} 
            className="fixed inset-0 bg-brand-green/20 backdrop-blur-sm"
          />

          {/* Drawer panel */}
          <div className="relative w-4/5 max-w-sm bg-brand-cream h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-slide-up duration-300">
            
            <div className="flex items-center justify-between mb-8 border-b border-brand-green/10 pb-4">
              <div className="flex items-center space-x-2.5">
                <img src="/Logo.svg" alt="Skin by Nature Logo" className="w-8 h-8 object-contain" />
                <span className="font-serif text-lg tracking-wider text-brand-green font-semibold">SKIN BY NATURE</span>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)} 
                className="text-brand-green p-1 hover:opacity-80 transition-opacity"
              >
                <X className="w-6 h-6 stroke-[1.5]" />
              </button>
            </div>

            <div className="flex flex-col space-y-6 text-base tracking-widest uppercase font-medium text-brand-green mb-auto">
              <button onClick={() => handleMobileNav('/')} className="text-left py-2 border-b border-brand-green/5 hover:text-brand-gold transition-colors">Home</button>
              <button onClick={() => handleMobileNav('/shop')} className="text-left py-2 border-b border-brand-green/5 hover:text-brand-gold transition-colors">Shop All</button>
              <button onClick={() => handleMobileNav('/shop?category=soaps')} className="text-left py-2 border-b border-brand-green/5 hover:text-brand-gold transition-colors">Handmade Soaps</button>
              <button onClick={() => handleMobileNav('/shop?category=scrubs')} className="text-left py-2 border-b border-brand-green/5 hover:text-brand-gold transition-colors">Exfoliators & Scrubs</button>
              <button onClick={() => handleMobileNav('/shop?category=serums')} className="text-left py-2 border-b border-brand-green/5 hover:text-brand-gold transition-colors">Botanical Serums</button>
              <button onClick={() => handleMobileNav('/shop?category=lip-care')} className="text-left py-2 border-b border-brand-green/5 hover:text-brand-gold transition-colors">Lip Balms</button>
              <button onClick={() => handleMobileNav('/wishlist')} className="text-left py-2 border-b border-brand-green/5 hover:text-brand-gold transition-colors flex items-center justify-between">
                <span>My Wishlist</span>
                {wishlistCount > 0 && <span className="bg-brand-gold text-white text-[10px] px-2 py-0.5 rounded-full font-bold">{wishlistCount}</span>}
              </button>
            </div>

            {/* Bottom Admin / Account link in Drawer */}
            <div className="mt-8 border-t border-brand-green/10 pt-6">
              {user ? (
                <div className="flex flex-col space-y-3">
                  <div className="text-xs text-brand-green/70">Logged in as <strong className="text-brand-green font-medium">{user.name}</strong></div>
                  <button 
                    onClick={() => handleMobileNav(user.role === 'admin' ? '/admin' : '/dashboard')} 
                    className="btn-green text-center py-2.5 text-xs cursor-pointer"
                  >
                    Go to Dashboard
                  </button>
                  <button 
                    onClick={() => { setMobileMenuOpen(false); navigate('/'); setTimeout(() => { logout(); }, 50); }}
                    className="btn-outline text-center py-2.5 text-xs text-red-700 border-red-200 hover:bg-red-50 cursor-pointer"
                  >
                    Log Out
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => handleMobileNav('/login')} 
                  className="btn-green text-center py-2.5 text-xs w-full"
                >
                  Log In / Sign Up
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </>
  );
}
