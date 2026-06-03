import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ShieldCheck, CheckCircle2, Lock, MapPin, Truck, Calendar, Copy, Tag } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function Checkout({ addToast }) {
  const { cartItems, getCartSubtotal, getDiscountAmount, getCartTotal, clearCart, coupon, applyCoupon, removeCoupon } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Success order complete screen
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: user ? user.name : '',
    email: user ? user.email : '',
    phone: user ? user.phone : '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [placingOrder, setPlacingOrder] = useState(false);
  
  // Payment Simulation overlay
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [simulatedOrder, setSimulatedOrder] = useState(null);

  // Promo Code States
  const [promoCode, setPromoCode] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      if (addToast) addToast('Please log in or sign up to proceed with your checkout! 🌱', 'error');
      navigate('/login?redirect=/checkout');
    }
  }, [user, navigate, addToast]);

  // Redirect if cart is empty and not on success screen
  useEffect(() => {
    if (cartItems.length === 0 && !orderSuccess) {
      navigate('/shop');
    }
  }, [cartItems, navigate, orderSuccess]);

  // Prefill address if user has saved ones
  useEffect(() => {
    if (user && user.addresses && user.addresses.length > 0) {
      const defAddr = user.addresses.find(a => a.isDefault) || user.addresses[0];
      setTimeout(() => {
        setFormData(prev => ({
          ...prev,
          name: user.name,
          email: user.email,
          phone: user.phone || prev.phone,
          street: defAddr.street,
          city: defAddr.city,
          state: defAddr.state,
          pincode: defAddr.pincode,
        }));
      }, 0);
    }
  }, [user]);


  const subtotal = getCartSubtotal();
  const discount = getDiscountAmount();
  const shippingFee = subtotal >= 700 || subtotal === 0 ? 0 : 79;
  const grandTotal = getCartTotal();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAutofillTestAddress = () => {
    setFormData({
      name: user ? user.name : 'Zara Sen',
      email: user ? user.email : 'zara@example.com',
      phone: '9876543210',
      street: '45 Lotus Residency, Indiranagar',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560038',
    });
    if (addToast) addToast('Test address prefilled successfully! 📍', 'success');
  };

  const handleApplyPromo = async (e) => {
    if (e) e.preventDefault();
    if (!promoCode) return;
    setPromoLoading(true);
    try {
      await applyCoupon(promoCode);
      if (addToast) addToast('Coupon applied successfully! 🎉', 'success');
      setPromoCode('');
    } catch (err) {
      if (addToast) addToast(err.message, 'error');
    } finally {
      setPromoLoading(false);
    }
  };

  const handlePromoKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleApplyPromo(e);
    }
  };

  const handlePlaceOrderSubmit = async (e) => {
    e.preventDefault();
    setPlacingOrder(true);

    try {
      const orderPayload = {
        products: cartItems.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.product.price,
        })),
        shippingAddress: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        paymentMethod,
        couponCode: coupon ? coupon.code : undefined,
        guestDetails: !user ? {
          name: formData.name ? formData.name.trim() : '',
          email: formData.email ? formData.email.trim() : '',
          phone: formData.phone ? formData.phone.trim() : '',
        } : undefined
      };

      const headers = { 'Content-Type': 'application/json' };
      if (user && user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }

      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(orderPayload),
      });
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Order creation failed');
      }

      const createdOrder = data.data;

      if (paymentMethod === 'COD') {
        // Cash on delivery proceeds instantly
        setCompletedOrder(createdOrder);
        setOrderSuccess(true);
        clearCart();
        if (addToast) addToast('Order placed successfully via COD! 📦', 'success');
      } else {
        // Online payments triggers payment modal
        if (data.razorpayKeyId && data.razorpayKeyId !== 'mock') {
          // Real Razorpay dynamic mode
          const sdkLoaded = await loadRazorpayScript();
          if (!sdkLoaded) {
            throw new Error('Razorpay SDK failed to load. Check your internet connection.');
          }

          const options = {
            key: data.razorpayKeyId,
            amount: Math.round(createdOrder.totalPrice * 100), // paise
            currency: 'INR',
            name: 'Skin by Nature',
            description: 'Botanical Skincare Fresh Batch Order',
            order_id: createdOrder.razorpayOrderId,
            prefill: {
              name: formData.name,
              email: formData.email,
              contact: formData.phone,
            },
            theme: {
              color: '#1F3A24' // Elegant Brand Forest Green
            },
            handler: async function (response) {
              setPlacingOrder(true);
              try {
                const verifyResponse = await fetch(`${API_URL}/orders/verify`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    orderId: createdOrder._id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                    razorpayOrderId: response.razorpay_order_id
                  }),
                });
                const verifyData = await verifyResponse.json();
                if (!verifyData.success) {
                  throw new Error(verifyData.message || 'Payment signature verification failed');
                }

                setCompletedOrder(verifyData.data);
                setOrderSuccess(true);
                clearCart();
                if (addToast) addToast('Payment processed & Order placed successfully! 💳✨', 'success');
              } catch (err) {
                if (addToast) addToast(err.message, 'error');
              } finally {
                setPlacingOrder(false);
              }
            },
            modal: {
              ondismiss: function () {
                if (addToast) addToast('Transaction cancelled by customer.', 'error');
              }
            }
          };

          const rzp = new window.Razorpay(options);
          rzp.open();
        } else {
          // Fallback visual simulator sandbox
          setSimulatedOrder(createdOrder);
          setShowPaymentModal(true);
        }
      }
    } catch (err) {
      if (addToast) addToast(err.message, 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleSimulatePaymentSuccess = async () => {
    setShowPaymentModal(false);
    setPlacingOrder(true);
    try {
      const response = await fetch(`${API_URL}/orders/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: simulatedOrder._id,
          razorpayPaymentId: `pay_sbn_${Math.random().toString(36).substring(2, 10)}`,
          razorpaySignature: 'mock_signature_verified'
        }),
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Signature verification failed');
      }

      setCompletedOrder(data.data);
      setOrderSuccess(true);
      clearCart();
      if (addToast) addToast('Payment processed & Order placed successfully! 💳✨', 'success');
    } catch (err) {
      if (addToast) addToast(err.message, 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  // SUCCESS SCREEN
  if (orderSuccess && completedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-10 space-y-8 animate-fade-in text-brand-green">
        
        {/* Animated Checkmark Header */}
        <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-8 text-center space-y-4">
          <div className="w-16 h-16 bg-brand-soft/40 text-brand-green rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10 stroke-[1.5]" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Order Complete</span>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold leading-tight">Thank you for your order!</h1>
          <p className="text-xs text-brand-dark/70 font-light max-w-md mx-auto leading-relaxed">
            Your handmade skincare fresh batches are currently being prepped for dispatch. We will send shipping status updates to <strong className="text-brand-green font-medium">{formData.email}</strong>.
          </p>
          <div className="inline-flex items-center space-x-2 bg-brand-cream/50 border border-brand-green/10 rounded-2xl py-2 px-5 font-mono text-xs tracking-wider font-semibold">
            <span>Order Ref: #{completedOrder._id}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(completedOrder._id);
                if (addToast) addToast('Order Reference ID copied! 📋', 'success');
              }}
              className="text-brand-green/50 hover:text-brand-green transition-colors cursor-pointer p-0.5 active:scale-95"
              title="Copy Order ID"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Real-time Shipping Tracker */}
        <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-8 space-y-6">
          <div className="flex items-center space-x-2.5">
            <Truck className="w-5 h-5 text-brand-gold stroke-[1.5]" />
            <h2 className="font-serif text-base font-semibold tracking-wider">Delivery Tracking Status</h2>
          </div>

          <div className="grid grid-cols-4 relative pt-4">
            
            {/* Horizontal Timeline Connector */}
            <div className="absolute top-7 left-1/8 right-1/8 h-0.5 bg-brand-green/10 z-0">
              <div 
                className="h-full bg-brand-gold transition-all duration-1000" 
                style={{ 
                  width: completedOrder.orderStatus === 'Pending' ? '0%' : 
                         completedOrder.orderStatus === 'Processing' ? '33%' : 
                         completedOrder.orderStatus === 'Shipped' ? '66%' : '100%' 
                }} 
              />
            </div>

            {/* Steps */}
            {[
              { status: 'Pending', label: 'Ordered' },
              { status: 'Processing', label: 'Batching' },
              { status: 'Shipped', label: 'Shipped' },
              { status: 'Delivered', label: 'Delivered' }
            ].map((step, idx) => {
              const orderStates = ['Pending', 'Processing', 'Packed', 'Shipped', 'Delivered'];
              const currentIdx = orderStates.indexOf(completedOrder.orderStatus === 'Packed' ? 'Processing' : completedOrder.orderStatus);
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

          {/* Delivery Note */}
          <div className="bg-brand-soft/20 p-4 rounded-2xl border border-brand-green/5 flex items-start space-x-3 text-xs">
            <Calendar className="w-4 h-4 text-brand-gold shrink-0 stroke-[1.5]" />
            <div className="space-y-1">
              <span className="font-semibold block">Estimated Delivery Arrival</span>
              <span className="font-light text-brand-dark/75">Within 3-5 business days. Our batch masters mix every jar fresh for maximum enzyme potency.</span>
            </div>
          </div>
        </div>

        {/* Invoice Summary */}
        <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 md:p-8 space-y-4">
          <h3 className="font-serif text-sm font-semibold uppercase tracking-wider border-b border-brand-green/5 pb-3">Invoice Details</h3>
          
          <div className="space-y-3.5 text-xs text-brand-dark/75 font-light">
            {completedOrder.products.map((item, i) => (
              <div key={i} className="flex justify-between items-center">
                <span>{item.quantity} × {item.product && typeof item.product === 'object' ? item.product.name : `Product Reference ID (${item.product})`}</span>
                <span className="font-medium text-brand-green font-serif">₹{item.price * item.quantity}</span>
              </div>
            ))}

            {/* Subtotal */}
            <div className="flex justify-between border-t border-brand-green/5 pt-3.5">
              <span>Subtotal</span>
              <span className="font-medium text-brand-green font-serif">₹{completedOrder.products.reduce((sum, item) => sum + item.price * item.quantity, 0)}</span>
            </div>

            {/* Discount */}
            {completedOrder.couponApplied && (
              <div className="flex justify-between text-brand-gold">
                <span>Applied Promo ({completedOrder.couponApplied.code})</span>
                <span>-₹{completedOrder.couponApplied.discountAmount}</span>
              </div>
            )}

            {/* Delivery Charges */}
            <div className="flex justify-between border-t border-brand-green/5 pt-3.5">
              <span>Delivery Charges</span>
              <span className="font-medium text-brand-green font-serif">
                {completedOrder.products.reduce((sum, item) => sum + item.price * item.quantity, 0) >= 700 ? 'FREE' : '₹79'}
              </span>
            </div>

            {/* COD Processing Charge */}
            {completedOrder.paymentMethod === 'COD' && completedOrder.products.reduce((sum, item) => sum + item.price * item.quantity, 0) < 700 && (
              <div className="flex justify-between text-brand-gold">
                <span>COD Processing Charge</span>
                <span>₹49</span>
              </div>
            )}

            {/* Total */}
            <div className="flex justify-between text-sm text-brand-green font-bold border-t border-brand-green/5 pt-3.5">
              <span>{completedOrder.paymentMethod === 'COD' ? 'Total to be Paid' : 'Total Paid'}</span>
              <span className="font-serif text-base">₹{completedOrder.totalPrice}</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-center">
          <button 
            onClick={() => navigate('/shop')}
            className="btn-green text-xs font-semibold py-3 px-8 rounded-full"
          >
            Continue Shopping
          </button>
        </div>

      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-8 animate-fade-in text-brand-green">
      
      {/* Header */}
      <div className="text-center md:text-left space-y-1">
        <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Secure Checkout</span>
        <h1 className="font-serif text-3xl md:text-5xl font-semibold">Fulfill Your Order</h1>
      </div>

      <form onSubmit={handlePlaceOrderSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Delivery address & billing info */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 md:p-8 space-y-6">
            
            <div className="flex items-center justify-between border-b border-brand-green/5 pb-3">
              <div className="flex items-center space-x-2.5">
                <MapPin className="w-5 h-5 text-brand-gold stroke-[1.5]" />
                <h2 className="font-serif text-base font-semibold tracking-wider">Shipping Destination</h2>
              </div>
              
              {/* Autofill helper for verification speed */}
              <button 
                type="button"
                onClick={handleAutofillTestAddress}
                className="text-[10px] uppercase font-bold tracking-wider text-brand-gold bg-brand-soft/30 hover:bg-brand-soft/60 px-3 py-1 rounded-full cursor-pointer transition-colors"
              >
                Autofill Test Address
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  placeholder="Zara Sen"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Phone Number</label>
                <input 
                  type="tel" 
                  name="phone"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              {/* Email Address */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Email Address (for order receipts)</label>
                <input 
                  type="email" 
                  name="email"
                  placeholder="zara@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              {/* Street Address */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Delivery Address</label>
                <input 
                  type="text" 
                  name="street"
                  placeholder="Street Name, Flat/House No, Area Name"
                  value={formData.street}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              {/* City */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">City</label>
                <input 
                  type="text" 
                  name="city"
                  placeholder="Bangalore"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              {/* State */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">State</label>
                <input 
                  type="text" 
                  name="state"
                  placeholder="Karnataka"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              {/* Pincode */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Pincode</label>
                <input 
                  type="text" 
                  name="pincode"
                  placeholder="560038"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

            </div>

          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 md:p-8 space-y-6">
            <div className="flex items-center space-x-2.5 border-b border-brand-green/5 pb-3">
              <CreditCard className="w-5 h-5 text-brand-gold stroke-[1.5]" />
              <h2 className="font-serif text-base font-semibold tracking-wider">Payment Method</h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              
              {/* Razorpay Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('Razorpay')}
                className={`p-5 rounded-2xl border-2 flex items-center justify-between select-none cursor-pointer transition-all ${
                  paymentMethod === 'Razorpay' 
                    ? 'border-brand-green bg-brand-green text-brand-cream shadow-md' 
                    : 'border-brand-green/10 bg-white text-brand-green hover:bg-brand-cream/30'
                }`}
              >
                <div className="flex flex-col text-left space-y-1">
                  <span className={`text-xs font-semibold leading-snug ${paymentMethod === 'Razorpay' ? 'text-brand-cream' : 'text-brand-green'}`}>Online Payment</span>
                  <span className={`text-[10px] ${paymentMethod === 'Razorpay' ? 'text-brand-cream/75' : 'text-brand-dark/50'}`}>Cards, UPI, Netbanking via Razorpay</span>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  paymentMethod === 'Razorpay' ? 'border-brand-gold bg-brand-gold' : 'border-brand-green/30'
                }`}>
                  {paymentMethod === 'Razorpay' && <div className="w-2 h-2 rounded-full bg-brand-green" />}
                </div>
              </button>

              {/* Cash on Delivery (COD) - Temporarily disabled per client request
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-5 rounded-2xl border-2 flex items-center justify-between select-none cursor-pointer transition-all ${
                  paymentMethod === 'COD' 
                    ? 'border-brand-green bg-brand-green text-brand-cream shadow-md' 
                    : 'border-brand-green/10 bg-white text-brand-green hover:bg-brand-cream/30'
                }`}
              >
                <div className="flex flex-col text-left space-y-1">
                  <span className={`text-xs font-semibold leading-snug ${paymentMethod === 'COD' ? 'text-brand-cream' : 'text-brand-green'}`}>Cash on Delivery (COD)</span>
                  <span className={`text-[10px] ${paymentMethod === 'COD' ? 'text-brand-cream/75' : 'text-brand-dark/50'}`}>Pay in cash on delivery (flat ₹49 fee)</span>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  paymentMethod === 'COD' ? 'border-brand-gold bg-brand-gold' : 'border-brand-green/30'
                }`}>
                  {paymentMethod === 'COD' && <div className="w-2 h-2 rounded-full bg-brand-green" />}
                </div>
              </button>
              */}

            </div>
          </div>
        </div>

        {/* Right Column: Checkout Pricing list summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 space-y-6">
            <h2 className="font-serif text-lg text-brand-green font-semibold tracking-wider border-b border-brand-green/5 pb-3">Your Order</h2>
            
            {/* Basket Items Excerpt */}
            <div className="space-y-4 max-h-[160px] overflow-y-auto pr-2 pb-2">
              {cartItems.map((item, i) => (
                <div key={i} className="flex space-x-3 text-xs leading-relaxed items-center">
                  <div className="w-10 h-12 bg-brand-cream rounded-lg overflow-hidden shrink-0">
                    <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow min-w-0">
                    <span className="font-semibold text-brand-green line-clamp-1">{item.product.name}</span>
                    <span className="text-brand-dark/50 text-[10px]">Qty: {item.quantity}</span>
                  </div>
                  <span className="font-medium text-brand-green">₹{item.product.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Promo Code Input (Non-nested form friendly) */}
            <div className="border-t border-brand-green/5 pt-4">
              <div className="flex relative">
                <input 
                  type="text" 
                  placeholder="Promo Code" 
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  onKeyDown={handlePromoKeyDown}
                  disabled={coupon !== null}
                  className="w-full bg-brand-cream/40 border border-brand-green/10 rounded-full py-2.5 pl-4 pr-12 text-xs focus:outline-none focus:border-brand-gold disabled:opacity-50 uppercase placeholder:text-brand-dark/40"
                />
                {coupon ? (
                  <button 
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      if (addToast) addToast('Coupon removed.', 'success');
                    }}
                    className="absolute right-1.5 top-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[10px] rounded-full py-1 px-3.5 font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                ) : (
                  <button 
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={promoLoading}
                    className="absolute right-1 top-1 bg-brand-green hover:bg-brand-green/90 text-white rounded-full p-2 transition-colors cursor-pointer"
                    aria-label="Apply Coupon"
                  >
                    <Tag className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Breakdown */}
            <div className="space-y-3 text-xs text-brand-dark/70 pt-4 border-t border-brand-green/5 font-light">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-medium text-brand-green font-serif">₹{subtotal}</span>
              </div>
              
              {coupon && (
                <div className="flex justify-between text-brand-gold font-medium">
                  <span>Applied Promo ({coupon.code})</span>
                  <span>-₹{discount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery Fees</span>
                <span className="font-medium text-brand-green font-serif">
                  {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                </span>
              </div>

              {paymentMethod === 'COD' && subtotal < 700 && (
                <div className="flex justify-between text-brand-gold">
                  <span>COD Processing Charge</span>
                  <span>₹49</span>
                </div>
              )}

              <div className="flex justify-between text-sm text-brand-green font-bold border-t border-brand-green/5 pt-3">
                <span>Grand Total</span>
                <span className="font-serif text-lg">
                  ₹{grandTotal + (paymentMethod === 'COD' && subtotal < 700 ? 49 : 0)}
                </span>
              </div>
            </div>

            {/* Security Badge */}
            <div className="bg-brand-cream/50 p-3 rounded-2xl flex items-center space-x-2 text-[10px] text-brand-green/70">
              <ShieldCheck className="w-4 h-4 text-brand-gold shrink-0 stroke-[1.5]" />
              <span>SSL Protected & secure payment.</span>
            </div>

            {/* Place Order CTA */}
            <button 
              type="submit"
              disabled={placingOrder}
              className="btn-green w-full py-4 rounded-full flex items-center justify-center space-x-2 font-semibold shadow-lg text-xs"
            >
              <Lock className="w-3.5 h-3.5 mr-1" />
              <span>{placingOrder ? 'Processing...' : 'Place Order Now'}</span>
            </button>

          </div>
        </div>

      </form>

      {/* Razorpay Simulation Sandbox modal */}
      {showPaymentModal && simulatedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          
          {/* Backdrop */}
          <div className="fixed inset-0 bg-brand-green/45 backdrop-blur-md" />

          {/* Secure Card panel */}
          <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 overflow-hidden animate-slide-up text-brand-green border border-brand-green/5 space-y-6">
            
            {/* Header branding */}
            <div className="flex flex-col items-center text-center space-y-2 border-b border-brand-green/5 pb-4">
              <span className="font-serif text-base tracking-widest font-semibold text-brand-gold">SKIN BY NATURE SECURE</span>
              <div className="flex items-center space-x-1.5 text-[9px] uppercase tracking-wider text-brand-dark/50">
                <Lock className="w-3 h-3 text-brand-gold" />
                <span>Simulated Razorpay Sandbox</span>
              </div>
            </div>

            {/* Merchant order info */}
            <div className="space-y-1.5 bg-brand-cream/40 p-4 rounded-2xl border border-brand-green/5">
              <div className="flex justify-between text-xs font-light text-brand-dark/70">
                <span>Reference ID</span>
                <span className="font-mono text-[10px] font-semibold">#{simulatedOrder._id.substring(0, 12)}...</span>
              </div>
              <div className="flex justify-between text-xs font-light text-brand-dark/70">
                <span>Merchant</span>
                <span className="font-medium text-brand-green">Skin by Nature Ltd.</span>
              </div>
              <div className="flex justify-between text-xs border-t border-brand-green/5 pt-2 mt-2 font-semibold">
                <span>Amount to Pay</span>
                <span className="font-serif text-sm">₹{simulatedOrder.totalPrice}</span>
              </div>
            </div>

            {/* Simulated Form inputs */}
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60 block">Enter Payment Card Details</span>
              
              <div className="space-y-2.5">
                <input 
                  type="text" 
                  placeholder="Card Number: 4111 2222 3333 4444" 
                  value="4111 2222 3333 4444"
                  disabled
                  className="input-field disabled:bg-white" 
                />
                
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="text" 
                    placeholder="Expiry: 12/28" 
                    value="12/28"
                    disabled
                    className="input-field disabled:bg-white" 
                  />
                  <input 
                    type="password" 
                    placeholder="CVV: 123" 
                    value="123"
                    disabled
                    className="input-field disabled:bg-white" 
                  />
                </div>
              </div>
            </div>

            {/* Sandbox Notice warning */}
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-[10px] leading-relaxed">
              ⚠️ This payment gateway is in <strong>test sandbox simulation</strong>. No actual money will be charged from your account. Click the button below to authorize.
            </div>

            {/* Success checkout CTA */}
            <button
              onClick={handleSimulatePaymentSuccess}
              className="btn-gold w-full py-3.5 rounded-full flex items-center justify-center space-x-2 font-semibold text-xs shadow-md"
            >
              <span>Authorize Secured Payment</span>
            </button>

            {/* Cancel transaction */}
            <button
              onClick={() => {
                setShowPaymentModal(false);
                if (addToast) addToast('Transaction cancelled by customer.', 'error');
              }}
              className="w-full text-center text-xs text-brand-green/65 hover:text-red-700 transition-colors font-medium cursor-pointer"
            >
              Cancel Payment & Return
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
