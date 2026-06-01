import { useState } from 'react';
import { X, ShoppingBag, Heart, Check, Plus, Minus, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useNavigate } from 'react-router-dom';

export default function QuickViewModal({ product, onClose, addToast }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(product.images ? product.images[0] : '');
  const navigate = useNavigate();

  if (!product) return null;

  const isFav = isInWishlist(product._id);

  const handleAddToCart = () => {
    addToCart(product, qty);
    if (addToast) {
      addToast(`Added ${qty} × ${product.name} to your botanical basket! 🌿`, 'success');
    }
    onClose();
  };

  const handleBuyNow = () => {
    addToCart(product, qty);
    onClose();
    navigate('/checkout');
  };

  const handleFavClick = () => {
    toggleWishlist(product);
    if (addToast) {
      addToast(isFav ? `Removed ${product.name} from wishlist.` : `Saved ${product.name} to wishlist! 💚`, 'success');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 animate-fade-in">
      
      {/* Background shadow overlay */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-brand-green/30 backdrop-blur-sm"
      />

      {/* Modal Card Panel */}
      <div className="relative w-full max-w-4xl bg-brand-cream rounded-3xl overflow-hidden shadow-2xl animate-slide-up max-h-[90vh] md:max-h-none flex flex-col md:flex-row">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-white/80 hover:bg-white text-brand-green p-2 rounded-full shadow-md transition-colors cursor-pointer"
          aria-label="Close Modal"
        >
          <X className="w-5 h-5 stroke-[1.5]" />
        </button>

        {/* Column Left: Visual Gallery */}
        <div className="w-full md:w-1/2 p-6 flex flex-col justify-center bg-white">
          <div className="aspect-square bg-brand-cream rounded-2xl overflow-hidden mb-4 relative max-h-[300px] md:max-h-none">
            <img 
              src={activeImg || 'https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600'} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Gallery Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex space-x-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(img)}
                  className={`w-14 h-14 bg-brand-cream rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${activeImg === img ? 'border-brand-gold' : 'border-transparent opacity-75 hover:opacity-100'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Column Right: Information Sheet */}
        <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto max-h-[50vh] md:max-h-[80vh] flex flex-col justify-between">
          
          <div>
            {/* Category and ratings */}
            <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-brand-green/60 mb-2">
              <span>{product.category}</span>
              {product.reviewsCount > 0 && (
                <div className="flex items-center space-x-1 text-brand-gold">
                  <div className="flex">
                    <Star className="w-3.5 h-3.5 fill-current stroke-none" />
                  </div>
                  <span className="font-semibold text-brand-dark">{product.rating}</span>
                  <span className="text-brand-dark/50">({product.reviewsCount} reviews)</span>
                </div>
              )}
            </div>

            {/* Title */}
            <h2 className="font-serif text-2xl md:text-3xl text-brand-green font-semibold mb-3 leading-tight">{product.name}</h2>
            
            {/* Price & Stock */}
            <div className="flex items-center space-x-4 mb-4">
              <span className="font-serif text-xl md:text-2xl text-brand-green font-semibold">₹{product.price}</span>
              {product.stock > 0 ? (
                <span className="text-[10px] uppercase font-semibold text-brand-green bg-brand-soft/40 px-2 py-0.5 rounded-full tracking-wider">In Stock</span>
              ) : (
                <span className="text-[10px] uppercase font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded-full tracking-wider">Out of Stock</span>
              )}
            </div>

            {/* Description Excerpt */}
            <p className="text-xs md:text-sm text-brand-dark/70 font-light leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Benefits Checklist */}
            {product.benefits && product.benefits.length > 0 && (
              <div className="mb-6 bg-brand-soft/20 rounded-2xl p-4 border border-brand-green/5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-green mb-2 block">Key Benefits</span>
                <ul className="space-y-2 text-xs text-brand-dark/85 font-light">
                  {product.benefits.slice(0, 3).map((benefit, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <Check className="w-4 h-4 text-brand-gold shrink-0 stroke-[2.5]" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Action Row */}
          {product.stock > 0 ? (
            <div className="space-y-4 mt-6">
              
              {/* Quantity Selector & Favorite toggle */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center border border-brand-green/10 rounded-full py-1.5 px-3 bg-white shadow-inner">
                  <button 
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-1 hover:text-brand-gold transition-colors text-brand-green cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-semibold px-4 text-brand-green select-none w-10 text-center">{qty}</span>
                  <button 
                    onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    className="p-1 hover:text-brand-gold transition-colors text-brand-green cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleFavClick}
                  className={`p-3 border rounded-full transition-all cursor-pointer ${isFav ? 'bg-brand-green text-brand-cream border-brand-green shadow-md' : 'bg-white text-brand-green border-brand-green/10 hover:bg-brand-cream'}`}
                  aria-label="Save to Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Add & Buy CTAs */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={handleAddToCart}
                  className="btn-outline py-3 px-2 text-xs rounded-full flex items-center justify-center space-x-2 shadow-sm font-semibold cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button 
                  onClick={handleBuyNow}
                  className="btn-gold py-3 px-2 text-xs rounded-full font-semibold cursor-pointer"
                >
                  <span>Buy Now</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="bg-red-50 text-red-800 text-xs py-3.5 px-4 rounded-2xl text-center border border-red-200 mt-6 select-none font-medium">
              We are currently handcrafting more batches of {product.name}. Subscribe to receive restock alerts!
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
