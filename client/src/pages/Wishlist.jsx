import { useEffect } from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Wishlist({ addToast }) {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Route protection
  useEffect(() => {
    if (!user) {
      if (addToast) addToast('Please log in or sign up to view your wishlist! 🌱', 'error');
      navigate('/login?redirect=/wishlist');
    }
  }, [user, navigate, addToast]);

  const handleMoveToCart = (product) => {
    addToCart(product, 1);
    removeFromWishlist(product._id);
    if (addToast) addToast(`Moved ${product.name} to your basket! 🌿`, 'success');
  };

  if (wishlist.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-6 select-none animate-fade-in text-brand-green">
        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-premium mx-auto">
          <Heart className="w-10 h-10 text-brand-green/35 stroke-[1.2]" />
        </div>
        <h2 className="font-serif text-2xl font-semibold">Your Wishlist is Empty</h2>
        <p className="text-xs md:text-sm text-brand-dark/65 font-light leading-relaxed">
          You haven't saved any botanical favorites yet. When browsing our handmade skincare collections, tap the heart icon on any soap, scrub, or serum to save it for later review!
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
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-8 animate-fade-in text-brand-green">
      
      {/* Page Title */}
      <div className="text-center md:text-left space-y-1">
        <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Your Saved Favorites</span>
        <h1 className="font-serif text-3xl md:text-5xl font-semibold">Wishlisted Botanicals</h1>
      </div>

      {/* Wishlist Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {wishlist.map((product, i) => (
          <div key={i} className="group relative bg-white border border-brand-green/5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col h-full overflow-hidden">
            
            {/* Visual thumb */}
            <div className="aspect-[4/5] bg-brand-cream overflow-hidden relative">
              <Link to={`/product/${product._id}`}>
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </Link>
              
              <button
                onClick={() => {
                  removeFromWishlist(product._id);
                  if (addToast) addToast(`Removed ${product.name} from wishlist.`, 'success');
                }}
                className="absolute top-3 right-3 p-2 bg-white text-brand-green hover:text-red-700 rounded-full shadow-md transition-colors cursor-pointer"
                aria-label="Remove Favorite"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Description details */}
            <div className="p-4 flex flex-col flex-grow bg-white space-y-3 justify-between">
              <div>
                <span className="text-[9px] uppercase tracking-widest text-brand-green/60 block mb-1">{product.category}</span>
                <Link to={`/product/${product._id}`} className="font-serif text-xs md:text-sm font-semibold hover:text-brand-gold transition-colors leading-tight line-clamp-1 block">
                  {product.name}
                </Link>
                <span className="font-serif text-xs md:text-sm font-semibold mt-1 block">₹{product.price}</span>
              </div>

              {/* Move to basket CTA */}
              <button
                onClick={() => handleMoveToCart(product)}
                className="btn-green w-full py-2 px-2 text-[10px] rounded-full flex items-center justify-center space-x-1.5 shadow"
              >
                <ShoppingBag className="w-3 h-3" />
                <span>Move to Basket</span>
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
