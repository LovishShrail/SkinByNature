import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, ShieldCheck, Sparkles, Award } from 'lucide-react';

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

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function Footer({ addToast }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Subscription failed');
      }

      if (addToast) addToast(data.message || 'Successfully joined the Glow Club! 🌿', 'success');
      setEmail('');
    } catch (err) {
      if (addToast) addToast(err.message || 'Failed to subscribe. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-brand-green text-brand-cream mt-16 border-t border-brand-green/20">
      
      {/* Trust Badges Bar */}
      <div className="border-b border-brand-cream/15 py-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-xs md:text-sm tracking-wider uppercase font-serif">
          <div className="flex flex-col items-center justify-center space-y-2">
            <Sparkles className="w-5 h-5 text-brand-gold stroke-[1.5]" />
            <span>100% Handmade Products</span>
          </div>
          <div className="flex flex-col items-center justify-center space-y-2">
            <Award className="w-5 h-5 text-brand-gold stroke-[1.5]" />
            <span>Pure Natural Ingredients</span>
          </div>
          <div className="flex flex-col items-center justify-center space-y-2">
            <ShieldCheck className="w-5 h-5 text-brand-gold stroke-[1.5]" />
            <span>100% Secure Payments</span>
          </div>
          <div className="flex flex-col items-center justify-center space-y-2">
            <span className="w-5 h-5 text-brand-gold font-bold text-lg select-none">✓</span>
            <span>Gentle Formulations</span>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        
        {/* Brand Details */}
        <div className="md:col-span-4 flex flex-col space-y-4">
          <div className="flex items-center space-x-3">
            <img src="/Logo.svg" alt="Skin by Nature Logo" className="w-10 h-10 object-contain brightness-0 invert" />
            <span className="font-serif text-2xl tracking-widest font-semibold text-brand-gold">SKIN BY NATURE</span>
          </div>
          <p className="text-xs text-brand-cream/70 leading-relaxed font-light tracking-wide max-w-sm">
            Handmade botanical skincare products focused on gentle care and healthy glowing skin. Designed with natural care to restore your skin's youthful luminosity.
          </p>
          <div className="flex items-center space-x-4 pt-2">
            <a 
              href="https://www.instagram.com/skinbynature.in/" 
              target="_blank" 
              rel="noreferrer" 
              className="text-brand-cream hover:text-brand-gold transition-colors duration-300"
              aria-label="Instagram Link"
            >
              <InstagramIcon className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Quick Shop Links */}
        <div className="md:col-span-2 flex flex-col space-y-3">
          <span className="font-serif text-sm tracking-wider uppercase text-brand-gold">Shop Collection</span>
          <div className="flex flex-col space-y-2 text-xs font-light text-brand-cream/80 tracking-wide">
            <Link to="/shop" className="hover:text-brand-gold transition-colors">Shop All</Link>
            <Link to="/shop?category=soaps" className="hover:text-brand-gold transition-colors">Handmade Soaps</Link>
            <Link to="/shop?category=serums" className="hover:text-brand-gold transition-colors">Botanical Serums</Link>
            <Link to="/shop?category=scrubs" className="hover:text-brand-gold transition-colors">Body Scrubs</Link>
            <Link to="/shop?category=lip-care" className="hover:text-brand-gold transition-colors">Lip Balms</Link>
          </div>
        </div>

        {/* Customer Care Links */}
        <div className="md:col-span-2 flex flex-col space-y-3">
          <span className="font-serif text-sm tracking-wider uppercase text-brand-gold">Customer Care</span>
          <div className="flex flex-col space-y-2 text-xs font-light text-brand-cream/80 tracking-wide">
            <Link to="/track-order" className="hover:text-brand-gold transition-colors">Track Order</Link>
            <Link to="/dashboard" className="hover:text-brand-gold transition-colors">My Profile</Link>
            <span className="text-brand-cream/40">DM Orders: Instagram-first</span>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="md:col-span-4 flex flex-col space-y-4">
          <span className="font-serif text-sm tracking-wider uppercase text-brand-gold">Join the Glow Club</span>
          <p className="text-xs text-brand-cream/70 leading-relaxed font-light tracking-wide">
            Subscribe to receive product launch announcements, exclusive promotional discount coupons, and natural skincare tips.
          </p>
          <form onSubmit={handleSubscribe} className="flex relative">
            <input 
              type="email" 
              placeholder="Your email address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="w-full bg-brand-cream/10 border border-brand-cream/20 text-brand-cream rounded-full py-2.5 pl-4 pr-12 focus:outline-none focus:border-brand-gold transition-colors text-xs placeholder:text-brand-cream/40 disabled:opacity-50"
              required
            />
            <button 
              type="submit" 
              disabled={loading}
              className="absolute right-1 top-1 bg-brand-gold hover:bg-brand-gold/90 text-white rounded-full p-1.5 transition-colors cursor-pointer disabled:opacity-50"
              aria-label="Subscribe"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>

      </div>

      {/* Copyright Bar */}
      <div className="border-t border-brand-cream/10 py-6 px-4 text-center text-[10px] text-brand-cream/50 tracking-wider uppercase">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 font-light">
          <span>&copy; {new Date().getFullYear()} Skin By Nature. All Rights Reserved.</span>
          <span>Handmade in India. Shipped Countrywide.</span>
        </div>
      </div>

    </footer>
  );
}
