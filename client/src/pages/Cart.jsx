import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Tag, Minus, Plus } from 'lucide-react';

export default function Cart({ addToast }) {
  const { 
    cartItems, 
    updateQuantity, 
    removeFromCart, 
    coupon, 
    applyCoupon, 
    removeCoupon,
    getCartSubtotal,
    getDiscountAmount,
    getCartTotal 
  } = useCart();

  const [promoCode, setPromoCode] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const navigate = useNavigate();

  const subtotal = getCartSubtotal();
  const discount = getDiscountAmount();
  const shippingThreshold = 500;
  const shippingFee = subtotal >= shippingThreshold || subtotal === 0 ? 0 : 49;
  const finalTotal = getCartTotal();

  const handleApplyPromo = async (e) => {
    e.preventDefault();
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

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-6 select-none animate-fade-in">
        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-premium mx-auto">
          <ShoppingBag className="w-10 h-10 text-brand-green/35 stroke-[1.2]" />
        </div>
        <h2 className="font-serif text-2xl text-brand-green font-semibold">Your Basket is Empty</h2>
        <p className="text-xs md:text-sm text-brand-dark/65 font-light leading-relaxed">
          It looks like you haven't added any products to your basket yet. Explore our fresh batches of handmade botanical soaps, serums, and scrubs to begin your routine!
        </p>
        <button 
          onClick={() => navigate('/shop')}
          className="btn-green text-xs font-semibold py-3 px-8 rounded-full"
        >
          Explore Our Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-8 animate-fade-in">
      
      {/* Page Title */}
      <div className="text-center md:text-left space-y-1">
        <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Review Order</span>
        <h1 className="font-serif text-3xl md:text-5xl text-brand-green font-semibold">Your Shopping Basket</h1>
      </div>

      {/* Cart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Items List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium overflow-hidden p-6">
            
            <div className="hidden md:grid grid-cols-12 text-[10px] uppercase font-bold tracking-wider text-brand-green/50 pb-4 border-b border-brand-green/5 mb-6">
              <span className="col-span-6">Product Details</span>
              <span className="col-span-3 text-center">Quantity</span>
              <span className="col-span-3 text-right">Total Price</span>
            </div>

            <div className="space-y-6">
              {cartItems.map((item, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b border-brand-green/5 pb-6 last:border-0 last:pb-0">
                  
                  {/* Thumb & Details */}
                  <div className="col-span-6 flex space-x-4">
                    <div className="w-16 h-20 bg-brand-cream rounded-2xl overflow-hidden shrink-0 shadow-sm">
                      <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <Link to={`/product/${item.product._id}`} className="font-serif text-sm md:text-base text-brand-green font-semibold hover:text-brand-gold transition-colors">
                        {item.product.name}
                      </Link>
                      <span className="text-xs text-brand-dark/50 mt-1 uppercase tracking-widest">{item.product.category}</span>
                    </div>
                  </div>

                  {/* Quantity adjustment */}
                  <div className="col-span-3 flex justify-center">
                    <div className="flex items-center border border-brand-green/10 rounded-full py-1 px-3 bg-brand-cream shadow-inner">
                      <button 
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                        className="p-1 hover:text-brand-gold text-brand-green cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold px-4 text-brand-green w-8 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        className="p-1 hover:text-brand-gold text-brand-green cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Total price and trash */}
                  <div className="col-span-3 flex items-center justify-between md:justify-end md:space-x-6">
                    <span className="md:hidden text-xs text-brand-dark/50">Total:</span>
                    <span className="font-serif text-sm md:text-base text-brand-green font-semibold">₹{item.product.price * item.quantity}</span>
                    <button
                      onClick={() => {
                        removeFromCart(item.product._id);
                        if (addToast) addToast(`Removed ${item.product.name} from basket.`, 'success');
                      }}
                      className="p-2 border border-red-50 hover:border-red-200 hover:bg-red-50 text-brand-dark/40 hover:text-red-700 rounded-full transition-all cursor-pointer"
                      aria-label="Remove Product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Right: Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 space-y-6">
            <h2 className="font-serif text-lg text-brand-green font-semibold tracking-wider border-b border-brand-green/5 pb-3">Order Summary</h2>

            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} className="flex relative">
              <input 
                type="text" 
                placeholder="Promo Code" 
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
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
                  type="submit"
                  disabled={promoLoading}
                  className="absolute right-1 top-1 bg-brand-green hover:bg-brand-green/90 text-white rounded-full p-2 transition-colors cursor-pointer"
                  aria-label="Apply Coupon"
                >
                  <Tag className="w-4 h-4" />
                </button>
              )}
            </form>

            {/* Price Calculations */}
            <div className="space-y-3.5 text-xs text-brand-dark/70 font-light">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-medium text-brand-green">₹{subtotal}</span>
              </div>
              
              {coupon && (
                <div className="flex justify-between text-brand-gold font-medium">
                  <span>Promo Code ({coupon.code})</span>
                  <span>-₹{discount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping Fees</span>
                <span className="font-medium text-brand-green">
                  {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                </span>
              </div>

              {shippingFee > 0 && (
                <div className="bg-brand-soft/20 text-brand-green p-3 rounded-xl border border-brand-green/5 text-[11px] leading-relaxed">
                  💡 Add items worth <strong>₹{shippingThreshold - subtotal}</strong> more to unlock <strong>FREE DELIVERY!</strong>
                </div>
              )}

              <div className="flex justify-between text-sm text-brand-green font-bold border-t border-brand-green/5 pt-4">
                <span>Grand Total</span>
                <span className="font-serif text-lg">₹{finalTotal}</span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button 
              onClick={() => navigate('/checkout')}
              className="btn-green w-full py-3.5 rounded-full flex items-center justify-center space-x-2 font-semibold shadow-lg text-xs"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        </div>

      </div>

    </div>
  );
}
