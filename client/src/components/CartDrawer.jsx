import { useState } from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer({ isOpen, onClose, addToast }) {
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

  if (!isOpen) return null;

  const subtotal = getCartSubtotal();
  const discount = getDiscountAmount();
  const shippingThreshold = 700;
  const shippingFee = subtotal >= shippingThreshold || subtotal === 0 ? 0 : 79;
  const progressToFreeShipping = Math.min(100, (subtotal / shippingThreshold) * 100);
  const leftForFreeShipping = shippingThreshold - subtotal;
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

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-fade-in">
      
      {/* Background shadow overlay */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-brand-green/30 backdrop-blur-sm"
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-brand-cream h-full shadow-2xl flex flex-col animate-slide-up duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-brand-green/10 flex items-center justify-between bg-white">
          <div className="flex items-center space-x-3 text-brand-green">
            <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
            <h2 className="font-serif text-lg font-semibold tracking-wider">Your Basket</h2>
            <span className="bg-brand-cream text-brand-green text-xs font-semibold px-2 py-0.5 rounded-full">
              {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="text-brand-green p-1 hover:opacity-80 transition-opacity cursor-pointer"
            aria-label="Close Cart"
          >
            <X className="w-6 h-6 stroke-[1.5]" />
          </button>
        </div>

        {/* Free Shipping Progress Indicator */}
        {cartItems.length > 0 && (
          <div className="bg-brand-soft/40 p-4 border-b border-brand-green/5 text-xs text-brand-green">
            {subtotal >= shippingThreshold ? (
              <span className="font-semibold flex items-center gap-1">🎉 You have unlocked <strong>FREE SHIPPING!</strong></span>
            ) : (
              <span>Add <strong>₹{leftForFreeShipping}</strong> more to unlock <strong>FREE SHIPPING!</strong> (Shipping: ₹79)</span>
            )}
            <div className="w-full bg-white h-1.5 rounded-full mt-2 overflow-hidden border border-brand-green/5">
              <div 
                className="bg-brand-gold h-full rounded-full transition-all duration-500" 
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Item List */}
        <div className="flex-grow overflow-y-auto p-6 space-y-4">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 select-none">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-md">
                <ShoppingBag className="w-8 h-8 text-brand-green/30 stroke-[1.2]" />
              </div>
              <h3 className="font-serif text-lg text-brand-green font-medium">Your basket is empty</h3>
              <p className="text-xs text-brand-dark/60 font-light max-w-[240px] leading-relaxed">
                Browse our collections of handmade botanical soaps and organic serums to begin your natural care routine.
              </p>
              <button 
                onClick={() => { onClose(); navigate('/shop'); }}
                className="btn-green text-xs font-semibold py-2 px-6 rounded-full"
              >
                Shop Our Collection
              </button>
            </div>
          ) : (
            cartItems.map((item, i) => (
              <div key={i} className="flex space-x-4 bg-white p-3.5 rounded-2xl border border-brand-green/5 shadow-sm animate-fade-in">
                
                {/* Thumb */}
                <div className="w-16 h-20 bg-brand-cream rounded-xl overflow-hidden shrink-0">
                  <img 
                    src={item.product.images && item.product.images[0] ? item.product.images[0] : 'https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600'} 
                    alt={item.product.name} 
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-grow flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="font-serif text-xs md:text-sm text-brand-green font-semibold line-clamp-1 pr-2 leading-tight">{item.product.name}</span>
                    <button 
                      onClick={() => {
                        removeFromCart(item.product._id);
                        if (addToast) addToast(`Removed ${item.product.name} from basket.`, 'success');
                      }}
                      className="text-brand-dark/40 hover:text-red-700 transition-colors p-0.5 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex justify-between items-center mt-2">
                    {/* Qty Selector */}
                    <div className="flex items-center border border-brand-green/5 rounded-full py-0.5 px-2 bg-brand-cream shadow-inner">
                      <button 
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                        className="p-0.5 text-brand-green hover:text-brand-gold cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-semibold px-2.5 text-brand-green select-none w-6 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        className="p-0.5 text-brand-green hover:text-brand-gold cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-serif text-xs md:text-sm text-brand-green font-semibold">₹{item.product.price * item.quantity}</span>
                  </div>
                </div>

              </div>
            ))
          )}
        </div>

        {/* Footer section (Pricing & Promo coupons) */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-white border-t border-brand-green/10 space-y-4">
            
            {/* Promo Code Input */}
            <form onSubmit={handleApplyPromo} className="flex relative">
              <input 
                type="text" 
                placeholder="PROMO CODE (e.g. NATURALS20)" 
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
                  <Tag className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Price Calculations */}
            <div className="space-y-2 text-xs text-brand-dark/70 pt-2 font-light">
              <div className="flex justify-between">
                <span>Basket Subtotal</span>
                <span className="font-medium text-brand-green">₹{subtotal}</span>
              </div>
              
              {coupon && (
                <div className="flex justify-between text-brand-gold font-medium">
                  <span>Discount ({coupon.code})</span>
                  <span>-₹{discount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping Fees</span>
                <span className="font-medium text-brand-green">
                  {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                </span>
              </div>

              <div className="flex justify-between text-sm text-brand-green font-bold border-t border-brand-green/5 pt-2.5">
                <span>Order Total</span>
                <span className="font-serif text-base">₹{finalTotal}</span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button 
              onClick={handleCheckout}
              className="btn-green w-full py-3.5 mt-2 rounded-full flex items-center justify-center space-x-2 font-semibold shadow-lg text-xs"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        )}

      </div>

    </div>
  );
}
