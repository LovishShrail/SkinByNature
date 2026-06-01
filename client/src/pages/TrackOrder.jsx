import React, { useState } from 'react';
import { Search, Truck, Calendar, ArrowLeft, Copy } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

export default function TrackOrder({ addToast }) {
  const [orderId, setOrderId] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
 
  // Auto pre-fill and track order on mount if orderId is in URL
  React.useEffect(() => {
    const queryOrderId = searchParams.get('orderId');
    if (queryOrderId) {
      setTimeout(() => {
        setOrderId(queryOrderId);
      }, 0);
      
      const contact = user ? user.email || user.phone || '' : '';
      if (contact) {
        setTimeout(() => {
          setContactInfo(contact);
        }, 0);
        
        // Asynchronously execute lookup
        const autoTrack = async () => {
          setLoading(true);
          try {
            const response = await fetch(`${API_URL}/orders/track`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                orderId: queryOrderId.trim().replace(/^#/, '').toLowerCase(), 
                emailOrPhone: contact.trim() 
              }),
            });
            const data = await response.json();
            if (data.success) {
              setTrackedOrder(data.data);
            }
          } catch (err) {
            console.error('Auto track error:', err);
          } finally {
            setLoading(false);
          }
        };
        autoTrack();
      }
    }
  }, [searchParams, user]);

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    const cleanOrderId = orderId.trim().replace(/^#/, '').toLowerCase();
    const cleanContact = contactInfo.trim();

    if (!cleanOrderId || !cleanContact) {
      if (addToast) addToast('Please enter both Order Reference ID and Email/Phone.', 'error');
      return;
    }

    setLoading(true);
    setTrackedOrder(null);
    try {
      const response = await fetch(`${API_URL}/orders/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: cleanOrderId, emailOrPhone: cleanContact }),
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Lookup failed');
      }

      setTrackedOrder(data.data);
      if (addToast) addToast('Order found successfully! 📦✨', 'success');
    } catch (err) {
      if (addToast) addToast(err.message || 'Invalid details. Check order ID.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-10 space-y-8 animate-fade-in text-brand-green">
      
      {/* Page Title */}
      <div className="text-center space-y-2">
        <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Fulfillment Tracking</span>
        <h1 className="font-serif text-3xl md:text-5xl font-semibold">Track Your Botanical Batch</h1>
        <p className="text-xs text-brand-dark/65 font-light max-w-sm mx-auto">
          Enter your order reference ID and email/phone to inspect our soap-milling and delivery progression.
        </p>
      </div>

      {!trackedOrder ? (
        /* 1. LOOKUP FORM */
        <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 md:p-8 max-w-md mx-auto space-y-6">
          <form onSubmit={handleTrackSubmit} className="space-y-4">
            
            {/* Order ID */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Order Reference ID</label>
              <input 
                type="text" 
                placeholder="e.g. 6650be..." 
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="input-field uppercase"
                required
              />
            </div>

            {/* Email/Phone */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Email Address or Phone Number</label>
              <input 
                type="text" 
                placeholder="e.g. zara@example.com" 
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                className="input-field"
                required
              />
            </div>

            {/* Submit */}
            <button 
              type="submit" 
              disabled={loading}
              className="btn-green w-full py-3.5 rounded-full flex items-center justify-center space-x-2 font-semibold shadow-lg text-xs mt-6"
            >
              <Search className="w-4 h-4 mr-1" />
              <span>{loading ? 'Searching Registry...' : 'Track My Order Now'}</span>
            </button>

          </form>
        </div>
      ) : (
        /* 2. ORDER DETAILS TRACKING PAGE */
        <div className="space-y-8 animate-slide-up">
          
          {/* Back button */}
          <button 
            onClick={() => setTrackedOrder(null)}
            className="flex items-center space-x-2 text-xs uppercase tracking-widest font-bold text-brand-green hover:text-brand-gold transition-colors select-none cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Search Another Order</span>
          </button>

          {/* Timeline details */}
          <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-brand-green/5 pb-4">
              <div className="flex items-center space-x-2">
                <Truck className="w-5 h-5 text-brand-gold stroke-[1.5]" />
                <h2 className="font-serif text-base font-semibold tracking-wider"> Fulfillments Tracking Status</h2>
              </div>
              <span className="inline-flex items-center space-x-1.5 font-mono text-xs font-semibold bg-brand-cream/60 py-1 px-3.5 rounded-full border border-brand-green/5">
                <span>Ref: #{trackedOrder._id}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(trackedOrder._id);
                    if (addToast) addToast('Order Reference ID copied! 📋', 'success');
                  }}
                  className="text-brand-green/50 hover:text-brand-green transition-colors cursor-pointer p-0.5 active:scale-95"
                  title="Copy Order ID"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </span>
            </div>

            {/* Graphic Timeline steps */}
            <div className="grid grid-cols-4 relative pt-4">
              <div className="absolute top-7 left-1/8 right-1/8 h-0.5 bg-brand-green/10 z-0">
                <div 
                  className="h-full bg-brand-gold transition-all duration-1000" 
                  style={{ 
                    width: trackedOrder.orderStatus === 'Pending' ? '0%' : 
                           trackedOrder.orderStatus === 'Processing' ? '33%' : 
                           trackedOrder.orderStatus === 'Shipped' ? '66%' : '100%' 
                  }} 
                />
              </div>

              {[
                { status: 'Pending', label: 'Ordered' },
                { status: 'Processing', label: 'Batching' },
                { status: 'Shipped', label: 'Shipped' },
                { status: 'Delivered', label: 'Delivered' }
              ].map((step, idx) => {
                const orderStates = ['Pending', 'Processing', 'Packed', 'Shipped', 'Delivered'];
                const currentIdx = orderStates.indexOf(trackedOrder.orderStatus === 'Packed' ? 'Processing' : trackedOrder.orderStatus);
                const stepIdx = orderStates.indexOf(step.status);
                const isActive = stepIdx <= currentIdx;

                return (
                  <div key={idx} className="flex flex-col items-center space-y-2 z-10 text-center select-none">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${isActive ? 'bg-brand-green text-brand-cream border-brand-green' : 'bg-white text-brand-green/30 border-brand-green/10'}`}>
                      {isActive ? '✓' : idx + 1}
                    </div>
                    <span className={`text-[10px] uppercase font-bold tracking-wider ${isActive ? 'text-brand-green' : 'text-brand-green/30'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="bg-brand-soft/20 p-4 rounded-2xl border border-brand-green/5 flex items-start space-x-3 text-xs mt-6">
              <Calendar className="w-4 h-4 text-brand-gold shrink-0 stroke-[1.5]" />
              <div className="space-y-1">
                <span className="font-semibold block">Shipping & Freshness Guarantee</span>
                <span className="font-light text-brand-dark/75">
                  Your batch items are hand-milled, cured, and filled in micro-batches to guarantee freshness. Deliveries take 3-5 business days from packaging date.
                </span>
              </div>
            </div>
          </div>

          {/* Items Summary list */}
          <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 md:p-8 space-y-4">
            <h3 className="font-serif text-sm font-semibold uppercase tracking-wider border-b border-brand-green/5 pb-3">Your Botanical Batch Items</h3>
            
            <div className="space-y-3.5 text-xs text-brand-dark/75 font-light">
              {trackedOrder.products.map((item, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="font-medium text-brand-green">
                    {item.quantity} × {item.product ? item.product.name : 'Product Ref'}
                  </span>
                  <span className="font-semibold text-brand-green font-serif">₹{item.price * item.quantity}</span>
                </div>
              ))}

              <div className="flex justify-between border-t border-brand-green/5 pt-3.5">
                <span>Payment Method</span>
                <span className="font-semibold uppercase tracking-widest">{trackedOrder.paymentMethod}</span>
              </div>

              <div className="flex justify-between text-sm text-brand-green font-bold border-t border-brand-green/5 pt-3.5">
                <span>Grand Total</span>
                <span className="font-serif text-base">₹{trackedOrder.totalPrice}</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* 3. HELP & SUPPORT TRUST SECTION */}
      <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 md:p-8 text-center space-y-6 max-w-xl mx-auto">
        <div className="space-y-2">
          <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Crafted with Integrity</span>
          <h2 className="font-serif text-2xl md:text-3xl font-semibold">Direct Customer Care</h2>
          <p className="text-xs text-brand-dark/70 font-light max-w-md mx-auto leading-relaxed">
            As a micro-batch botanical kitchen, we don't believe in automated robots or call centers. When you ask for help, you reach our actual formulation experts. For custom order inquiries, shipping details, or skincare recommendations, chat with us directly!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a 
            href="https://www.instagram.com/skinbynature.in/" 
            target="_blank" 
            rel="noreferrer" 
            className="btn-green flex items-center justify-center space-x-2 font-bold shadow-md text-xs py-3 px-6 rounded-full w-full sm:w-auto hover:shadow-lg active:scale-95 transition-transform cursor-pointer"
          >
            <InstagramIcon className="w-4 h-4 text-brand-cream stroke-[1.5]" />
            <span>Chat on Instagram DM</span>
          </a>
        </div>
      </div>

    </div>
  );
}
