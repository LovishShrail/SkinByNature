import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product, onQuickView, addToast }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const isFav = isInWishlist(product._id);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    if (addToast) {
      addToast(`Added ${product.name} to your botanical basket! 🌿`, 'success');
    }
  };

  const handleFavClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    if (addToast) {
      addToast(isFav ? `Removed ${product.name} from wishlist.` : `Saved ${product.name} to wishlist! 💚`, 'success');
    }
  };

  const handleQuickViewClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  return (
    <motion.div 
      whileHover={{ y: -8, boxShadow: "0 20px 40px rgba(31,58,36,0.06)", borderColor: "rgba(31,58,36,0.12)" }}
      className="group relative glass-card bg-white rounded-3xl border border-brand-green/5 overflow-hidden transition-all duration-500 flex flex-col h-full"
    >
      
      {/* Product Image Panel */}
      <div className="relative aspect-[4/5] bg-brand-cream overflow-hidden">
        <Link to={`/product/${product._id}`}>
          <img 
            src={product.images && product.images[0] ? product.images[0] : 'https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600'} 
            alt={product.name} 
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Low Stock Badge */}
        {product.stock > 0 && product.stock < 15 && (
          <span className="absolute top-3 left-3 bg-brand-gold text-white text-[9px] uppercase tracking-wider font-semibold py-1 px-2.5 rounded-full select-none shadow">
            Only {product.stock} Left
          </span>
        )}

        {/* Out of Stock Badge */}
        {product.stock === 0 && (
          <span className="absolute top-3 left-3 bg-brand-dark/40 backdrop-blur-sm text-brand-cream text-[9px] uppercase tracking-wider font-semibold py-1 px-2.5 rounded-full select-none shadow">
            Sold Out
          </span>
        )}

        {/* Floating Quick Action Overlays */}
        <div className="absolute top-3 right-3 flex flex-col space-y-2 translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
          <button 
            onClick={handleFavClick}
            className={`p-2 rounded-full shadow-md transition-colors cursor-pointer ${isFav ? 'bg-brand-green text-brand-cream' : 'bg-white text-brand-green hover:bg-brand-cream'}`}
            aria-label="Save to Wishlist"
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
          
          <button 
            onClick={handleQuickViewClick}
            className="p-2 bg-white text-brand-green hover:bg-brand-cream rounded-full shadow-md transition-colors cursor-pointer"
            aria-label="Quick View"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Add overlay button (on Mobile always visible bottom, on Desktop slides up) */}
        {product.stock > 0 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-11/12 md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 transition-all duration-300">
            <button 
              onClick={handleQuickAdd}
              className="btn-green w-full py-2.5 px-2 text-xs rounded-full flex items-center justify-center space-x-2 shadow-lg backdrop-blur-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>
          </div>
        )}
      </div>

      {/* Product Details Panel */}
      <div className="p-4 md:p-5 flex flex-col grow bg-white">
        
        {/* Rating and Category */}
        <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-brand-green/60 mb-2">
          <span>{product.category}</span>
          {product.reviewsCount > 0 && (
            <div className="flex items-center space-x-0.5 text-brand-gold">
              <Star className="w-3 h-3 fill-current stroke-none" />
              <span className="font-semibold text-brand-dark">{product.rating}</span>
            </div>
          )}
        </div>

        {/* Title */}
        <Link to={`/product/${product._id}`} className="hover:text-brand-gold transition-colors mb-2 block">
          <h3 className="font-serif text-base text-brand-green font-medium line-clamp-1 leading-snug">{product.name}</h3>
        </Link>

        {/* Short description excerpt */}
        <p className="text-[11px] md:text-xs text-brand-dark/70 font-light leading-relaxed mb-4 line-clamp-2">
          {product.description}
        </p>

        {/* Price & Add button for mobile */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-brand-green/5">
          <span className="font-serif text-base text-brand-green font-semibold">₹{product.price}</span>
          
          {/* Quick Buy drawer button (mobile/tablet fallback layout helper) */}
          {product.stock > 0 ? (
            <button 
              onClick={handleQuickAdd}
              className="md:hidden bg-brand-cream text-brand-green hover:bg-brand-green hover:text-brand-cream p-2.5 rounded-full transition-colors cursor-pointer"
              aria-label="Add to Basket"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-[10px] uppercase font-semibold text-brand-dark/40 tracking-wider">Out of Stock</span>
          )}
        </div>

      </div>

    </motion.div>
  );
}
