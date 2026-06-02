import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Check, Plus, Minus, ChevronRight, MessageSquare } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ProductDetail({ onQuickView, addToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('benefits');
  const [activeImg, setActiveImg] = useState('');
  const [qty, setQty] = useState(1);

  // Review states
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const isFav = product ? isInWishlist(product._id) : false;

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/products/${id}`);
        const data = await response.json();
        if (data.success) {
          setProduct(data.data);
          setActiveImg(data.data.images ? data.data.images[0] : '');
          setQty(1);

          // Fetch related products in the same category
          const relResponse = await fetch(`${API_URL}/products?category=${data.data.category}`);
          const relData = await relResponse.json();
          if (relData.success) {
            // Filter out current product
            setRelatedProducts(relData.data.filter(p => p._id !== data.data._id).slice(0, 3));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, qty);
    if (addToast) {
      addToast(`Added ${qty} × ${product.name} to your basket! 🌿`, 'success');
    }
  };

  const handleBuyNow = () => {
    addToCart(product, qty);
    navigate('/checkout');
  };

  const handleFavToggle = () => {
    toggleWishlist(product);
    if (addToast) {
      addToast(isFav ? `Removed ${product.name} from wishlist.` : `Saved ${product.name} to wishlist! 💚`, 'success');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      if (addToast) addToast('Please log in to submit a review.', 'error');
      navigate('/login');
      return;
    }

    setReviewLoading(true);
    try {
      const response = await fetch(`${API_URL}/products/${product._id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ rating: userRating, comment: userComment })
      });
      const data = await response.json();
      if (data.success) {
        // Sync full local product details including reviews list
        setProduct(data.data);
        if (addToast) addToast('Thank you! Your verified review has been recorded. 🌟', 'success');
        setUserComment('');
      } else {
        throw new Error(data.message || 'Submission failed');
      }
    } catch (err) {
      if (addToast) addToast(err.message, 'error');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 space-y-12 animate-fade-in">
        <div className="h-4 w-40 bg-white rounded skeleton" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square bg-white rounded-3xl skeleton" />
          <div className="space-y-6">
            <div className="h-8 w-3/4 bg-white rounded skeleton" />
            <div className="h-6 w-1/4 bg-white rounded skeleton" />
            <div className="h-20 w-full bg-white rounded skeleton" />
            <div className="h-12 w-1/2 bg-white rounded skeleton" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24 select-none">
        <span className="text-3xl">🍂</span>
        <h2 className="font-serif text-2xl text-brand-green mt-4 font-semibold">Product Not Found</h2>
        <p className="text-xs text-brand-dark/60 font-light mt-2">The botanical skincare product you requested does not exist.</p>
        <button onClick={() => navigate('/shop')} className="btn-green text-xs font-semibold mt-6">Back to Shop</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-16 animate-fade-in">
      
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-xs text-brand-green/75 font-medium uppercase tracking-wider select-none">
        <span className="hover:text-brand-gold cursor-pointer" onClick={() => navigate('/')}>Home</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="hover:text-brand-gold cursor-pointer" onClick={() => navigate('/shop')}>Shop</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-brand-green/40">{product.name}</span>
      </div>

      {/* Main product card */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        
        {/* Left Column: Visual Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-white rounded-3xl overflow-hidden border border-brand-green/5 shadow-premium relative">
            <img 
              src={activeImg || 'https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600'} 
              alt={product.name} 
              className="w-full h-full object-cover transition-all"
            />
          </div>

          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex space-x-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(img)}
                  className={`w-16 h-16 bg-brand-cream rounded-xl overflow-hidden border-2 transition-all cursor-pointer shadow-sm ${activeImg === img ? 'border-brand-gold scale-95' : 'border-transparent opacity-80 hover:opacity-100'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Descriptions */}
        <div className="space-y-6 md:space-y-8">
          
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-brand-green/60">
              <span>{product.category}</span>
              {product.reviewsCount > 0 ? (
                <div className="flex items-center space-x-1 text-brand-gold">
                  <Star className="w-4 h-4 fill-current stroke-none" />
                  <span className="font-semibold text-brand-dark text-xs">{product.rating}</span>
                  <span className="text-brand-dark/50">({product.reviewsCount} reviews)</span>
                </div>
              ) : (
                <span className="text-[10px] text-brand-dark/40 italic font-light lowercase">No ratings yet</span>
              )}
            </div>

            <h1 className="font-serif text-3xl md:text-5xl text-brand-green font-semibold leading-tight">{product.name}</h1>
            
            <div className="flex items-center space-x-4 pt-1">
              <span className="font-serif text-2xl text-brand-green font-semibold">₹{product.price}</span>
              {product.stock > 0 ? (
                <span className="text-[10px] uppercase font-semibold text-brand-green bg-brand-soft/40 px-3 py-1 rounded-full tracking-wider">In Stock</span>
              ) : (
                <span className="text-[10px] uppercase font-semibold text-red-700 bg-red-50 px-3 py-1 rounded-full tracking-wider">Sold Out</span>
              )}
            </div>
          </div>

          {/* Description details */}
          <p className="text-xs md:text-sm text-brand-dark/75 font-light leading-relaxed">
            {product.description}
          </p>

          {/* Batch info */}
          <div className="bg-brand-soft/10 border border-brand-green/5 rounded-2xl p-4 flex items-center space-x-3 text-xs text-brand-green">
            <span className="text-brand-gold font-bold">✓</span>
            <span>Batch fresh handcrafted, loaded with active botanicals.</span>
          </div>

          {/* CTAs / Quantities */}
          {product.stock > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="text-xs text-brand-dark/50 font-light select-none">Quantity</span>
                <div className="flex items-center border border-brand-green/10 rounded-full py-1.5 px-3 bg-white shadow-inner">
                  <button 
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-1 hover:text-brand-gold text-brand-green cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-semibold px-4 text-brand-green select-none w-10 text-center">{qty}</span>
                  <button 
                    onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    className="p-1 hover:text-brand-gold text-brand-green cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleFavToggle}
                  className={`p-3 border rounded-full transition-all cursor-pointer ${isFav ? 'bg-brand-green text-brand-cream border-brand-green shadow-md' : 'bg-white text-brand-green border-brand-green/10 hover:bg-brand-cream'}`}
                  aria-label="Save to Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <button 
                  onClick={handleAddToCart}
                  className="btn-outline py-3.5 px-4 text-xs rounded-full flex items-center justify-center space-x-2 font-semibold shadow-sm cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button 
                  onClick={handleBuyNow}
                  className="btn-gold py-3.5 px-4 text-xs rounded-full font-semibold cursor-pointer"
                >
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 text-red-800 text-xs py-4 px-5 rounded-2xl border border-red-200 select-none font-medium">
              This batch is currently sold out due to high Instagram demand. We are currently hand-crafting more. Please check back soon!
            </div>
          )}

          {/* Details Tabs (Benefits, Ingredients, Usage) */}
          <div className="border-t border-brand-green/5 pt-6 space-y-4">
            
            {/* Tab Links */}
            <div className="flex border-b border-brand-green/5 text-xs uppercase tracking-widest font-semibold text-brand-green/60">
              <button 
                onClick={() => setActiveTab('benefits')}
                className={`pb-3 pr-6 border-b-2 transition-all select-none cursor-pointer ${activeTab === 'benefits' ? 'border-brand-gold text-brand-green font-bold' : 'border-transparent hover:text-brand-green'}`}
              >
                Benefits
              </button>
              <button 
                onClick={() => setActiveTab('ingredients')}
                className={`pb-3 px-6 border-b-2 transition-all select-none cursor-pointer ${activeTab === 'ingredients' ? 'border-brand-gold text-brand-green font-bold' : 'border-transparent hover:text-brand-green'}`}
              >
                Ingredients
              </button>
              <button 
                onClick={() => setActiveTab('usage')}
                className={`pb-3 px-6 border-b-2 transition-all select-none cursor-pointer ${activeTab === 'usage' ? 'border-brand-gold text-brand-green font-bold' : 'border-transparent hover:text-brand-green'}`}
              >
                How to Use
              </button>
            </div>

            {/* Tab content panels */}
            <div className="text-xs md:text-sm text-brand-dark/80 font-light leading-relaxed">
              {activeTab === 'benefits' && product.benefits && (
                <ul className="space-y-2.5">
                  {product.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start space-x-2.5">
                      <Check className="w-4 h-4 text-brand-gold shrink-0 stroke-[2.5]" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === 'ingredients' && product.ingredients && (
                <div className="space-y-3">
                  <p className="font-serif italic text-xs text-brand-green">100% transparent botanical checklist:</p>
                  <p className="tracking-wide text-brand-dark/90 leading-relaxed font-mono text-[11px] bg-white p-4 rounded-xl border border-brand-green/5 shadow-inner">
                    {product.ingredients.join(', ')}
                  </p>
                </div>
              )}

              {activeTab === 'usage' && product.usage && (
                <ol className="space-y-3">
                  {product.usage.map((step, i) => (
                    <li key={i} className="flex space-x-3 items-start">
                      <span className="w-5 h-5 bg-brand-soft rounded-full flex items-center justify-center text-[10px] text-brand-green font-bold shrink-0">{i+1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

          </div>

        </div>

      </section>

      {/* Customer Review verified list and rating form */}
      <section className="bg-white rounded-3xl p-6 md:p-8 border border-brand-green/5 shadow-premium max-w-4xl mx-auto space-y-8">
        <div className="flex items-center space-x-3 text-brand-green border-b border-brand-green/5 pb-4 mb-6">
          <MessageSquare className="w-5 h-5 stroke-[1.5]" />
          <h2 className="font-serif text-lg font-semibold tracking-wider">Customer Experience</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Rating Summary Left */}
          <div className="md:col-span-4 bg-brand-cream/35 p-6 rounded-2xl border border-brand-green/5 text-center flex flex-col justify-center items-center space-y-3">
            <span className="text-4xl font-serif text-brand-green font-semibold">{product.reviewsCount > 0 ? product.rating : '0.0'}</span>
            <div className="flex justify-center text-brand-gold">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-4 h-4 fill-current ${product.reviewsCount > 0 && i < Math.round(product.rating) ? 'text-brand-gold' : 'text-brand-gold/10'}`} 
                />
              ))}
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-brand-dark/40">
              {product.reviewsCount > 0 ? `Verified Ratings Count: ${product.reviewsCount}` : 'No ratings yet'}
            </span>
          </div>

          {/* Rating Form Right */}
          <div className="md:col-span-8 space-y-4">
            <h3 className="font-serif text-sm font-semibold text-brand-green uppercase tracking-wider">Submit Your Experience</h3>
            
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="flex items-center space-x-3">
                <span className="text-xs text-brand-dark/60 font-light">Select rating:</span>
                <div className="flex space-x-1 text-brand-gold">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setUserRating(starVal)}
                      className="p-0.5 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star className={`w-5 h-5 ${starVal <= userRating ? 'fill-current stroke-none' : 'text-brand-gold/30'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <textarea 
                  rows="3" 
                  placeholder="Share your natural skincare journey..." 
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  className="input-field py-3"
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={reviewLoading}
                className="btn-green text-xs font-semibold py-2.5 px-6 rounded-full"
              >
                {reviewLoading ? 'Recording...' : 'Submit Verified Review'}
              </button>
            </form>
          </div>

        </div>

        {/* Real Customer Reviews List */}
        <div className="border-t border-brand-green/5 pt-8 space-y-6">
          <h3 className="font-serif text-base font-semibold text-brand-green uppercase tracking-wider">Verified Reviews</h3>
          {product.reviews && product.reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {product.reviews.map((rev, idx) => (
                <div key={idx} className="bg-brand-cream/10 border border-brand-green/5 p-5 rounded-2xl space-y-2.5 shadow-sm animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-7 h-7 bg-brand-soft rounded-full flex items-center justify-center text-brand-green font-serif font-bold text-[10px] select-none">
                        {rev.name ? rev.name[0] : 'U'}
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-brand-green block leading-snug">{rev.name || 'Anonymous User'}</span>
                        <span className="text-[9px] uppercase tracking-wider text-brand-green/50 font-bold">Verified Buyer</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="flex text-brand-gold">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3 h-3 fill-current ${i < rev.rating ? 'text-brand-gold' : 'text-brand-gold/30'}`} 
                          />
                        ))}
                      </div>
                      <span className="text-[9px] text-brand-dark/40 font-light mt-0.5">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-brand-dark/85 font-light leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-brand-cream/10 border border-dashed border-brand-green/10 p-8 rounded-2xl text-center space-y-2 select-none">
              <span className="text-xl">🌱</span>
              <p className="text-xs text-brand-green font-medium">Be the first to review this handmade skincare batch!</p>
              <p className="text-[10px] text-brand-dark/50 font-light max-w-xs mx-auto">
                Only verified buyers who logged in can share their organic natural care experience with our community.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-8">
          <div className="text-center space-y-1">
            <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Complete the Routine</span>
            <h2 className="font-serif text-2xl md:text-3xl text-brand-green font-semibold">Related Botanicals</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            {relatedProducts.map((p, i) => (
              <ProductCard 
                key={i} 
                product={p} 
                onQuickView={onQuickView} 
                addToast={addToast}
              />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
