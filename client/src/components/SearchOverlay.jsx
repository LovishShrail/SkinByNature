import { useState, useEffect } from 'react';
import { X, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function SearchOverlay({ isOpen, onClose }) {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => {
      setKeyword('');
      setResults([]);
    }, 0);
    return () => clearTimeout(t);
  }, [isOpen]);

  // Real-time search query
  useEffect(() => {
    if (!keyword.trim()) {
      const t = setTimeout(() => {
        setResults([]);
      }, 0);
      return () => clearTimeout(t);
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/products?keyword=${encodeURIComponent(keyword)}`);
        const data = await response.json();
        if (data.success) {
          setResults(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [keyword]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col p-4 md:p-8 animate-fade-in bg-brand-cream/95 backdrop-blur-lg overflow-y-auto">
      
      {/* Header close */}
      <div className="max-w-4xl mx-auto w-full flex justify-end mb-6">
        <button 
          onClick={onClose}
          className="bg-white/80 hover:bg-white text-brand-green p-2 rounded-full shadow-md transition-all cursor-pointer"
          aria-label="Close Search"
        >
          <X className="w-6 h-6 stroke-[1.5]" />
        </button>
      </div>

      {/* Main Search Panel */}
      <div className="max-w-3xl mx-auto w-full flex-grow flex flex-col items-center pt-8 md:pt-16">
        
        {/* Search Input bar */}
        <div className="w-full relative border-b border-brand-green/20 pb-4 mb-8 flex items-center">
          <Search className="w-6 h-6 text-brand-green/40 mr-4 stroke-[1.5]" />
          <input 
            type="text"
            autoFocus
            placeholder="Search our botanical collection..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full bg-transparent text-xl md:text-3xl font-serif text-brand-green placeholder:text-brand-green/30 border-none outline-none focus:ring-0"
          />
        </div>

        {/* Results Panel */}
        <div className="w-full">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-brand-gold border-t-transparent rounded-full animate-spin" />
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60 mb-2 block">
                Found {results.length} organic matches
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {results.map((product, i) => (
                  <Link 
                    key={i} 
                    to={`/product/${product._id}`} 
                    onClick={onClose}
                    className="flex space-x-3 bg-white p-3 rounded-2xl border border-brand-green/5 shadow-sm hover:shadow-md transition-all group"
                  >
                    <div className="w-12 h-16 bg-brand-cream rounded-lg overflow-hidden shrink-0">
                      <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <h4 className="font-serif text-xs md:text-sm text-brand-green font-semibold group-hover:text-brand-gold transition-colors line-clamp-1">
                        {product.name}
                      </h4>
                      <span className="text-xs text-brand-dark/70 font-serif font-medium mt-1">₹{product.price}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : keyword.trim() ? (
            <div className="text-center py-12 text-brand-dark/50 text-sm font-light select-none">
              No botanical products match "{keyword}". Please search again.
            </div>
          ) : (
            <div className="text-center py-12 text-brand-green/70 space-y-4 max-w-sm mx-auto select-none">
              <Sparkles className="w-8 h-8 text-brand-gold mx-auto animate-pulse-subtle stroke-[1.2]" />
              <h3 className="font-serif text-base font-medium">Discover Skin By Nature</h3>
              <p className="text-xs text-brand-dark/60 font-light leading-relaxed">
                Try searching for: <span className="font-semibold text-brand-green italic">"Rice Soap"</span>, <span className="font-semibold text-brand-green italic">"Apricot Serum"</span>, or <span className="font-semibold text-brand-green italic">"Lip Balm"</span> to experience gentle care.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
