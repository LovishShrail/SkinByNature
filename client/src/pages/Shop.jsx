import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function Shop({ onQuickView, addToast }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Read search query params
  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';

  // Local filter states
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [keyword, setKeyword] = useState(searchParam);
  const [priceRange, setPriceRange] = useState('');
  const [sortOption, setSortOption] = useState('newest');

  // Synchronize search params with local states
  useEffect(() => {
    setTimeout(() => {
      setSelectedCategory(categoryParam);
    }, 0);
  }, [categoryParam]);

  useEffect(() => {
    setTimeout(() => {
      setKeyword(searchParam);
    }, 0);
  }, [searchParam]);

  // Load products based on query states
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let url = `${API_URL}/products?sort=${sortOption}`;

        if (selectedCategory) {
          url += `&category=${selectedCategory}`;
        }
        if (keyword) {
          url += `&keyword=${encodeURIComponent(keyword)}`;
        }
        
        // Add price filters
        if (priceRange === 'under-150') {
          url += `&maxPrice=150`;
        } else if (priceRange === '150-200') {
          url += `&minPrice=150&maxPrice=200`;
        } else if (priceRange === 'over-200') {
          url += `&minPrice=200`;
        }

        const response = await fetch(url);
        const data = await response.json();
        if (data.success) {
          setProducts(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory, keyword, priceRange, sortOption]);

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 80, damping: 14 }
    }
  };

  const categories = [
    { value: '', label: 'All Collection' },
    { value: 'soaps', label: 'Handmade Soaps' },
    { value: 'serums', label: 'Botanical Serums' },
    { value: 'scrubs', label: 'Exfoliators & Scrubs' },
    { value: 'lip-care', label: 'Lip Balms' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'New Arrivals' },
    { value: 'best-selling', label: 'Best Selling' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Customer Rating' },
  ];

  const handleClearFilters = () => {
    setSelectedCategory('');
    setKeyword('');
    setPriceRange('');
    setSortOption('newest');
    setSearchParams({});
    setMobileFilterOpen(false);
  };

  const renderFilterPanel = () => (
    <div className="space-y-6">
      
      {/* Search Input */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Search</label>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Type soap, serum..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="input-field py-2.5 pl-4 pr-10"
          />
          <Search className="w-4 h-4 text-brand-green/40 absolute right-3.5 top-3 stroke-[1.5]" />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Category</label>
        <div className="flex flex-col space-y-1.5">
          {categories.map((cat, i) => (
            <button
              key={i}
              onClick={() => {
                setSelectedCategory(cat.value);
                setSearchParams(cat.value ? { category: cat.value } : {});
              }}
              className={`text-left text-xs py-2 px-3 rounded-lg transition-all select-none cursor-pointer ${selectedCategory === cat.value ? 'bg-brand-green text-brand-cream font-semibold' : 'text-brand-green hover:bg-brand-soft/30'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Price</label>
        <div className="flex flex-col space-y-2 text-xs">
          {[
            { value: '', label: 'Any Price' },
            { value: 'under-150', label: 'Under ₹150' },
            { value: '150-200', label: '₹150 - ₹200' },
            { value: 'over-200', label: 'Above ₹200' },
          ].map((rng, i) => (
            <button
              key={i}
              onClick={() => setPriceRange(rng.value)}
              className={`text-left py-2 px-3 rounded-lg transition-all select-none cursor-pointer ${priceRange === rng.value ? 'bg-brand-green text-brand-cream font-semibold' : 'text-brand-green hover:bg-brand-soft/30'}`}
            >
              {rng.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clear Button */}
      <button 
        onClick={handleClearFilters}
        className="w-full border border-red-200 text-red-700 hover:bg-red-50 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
      >
        Clear All Filters
      </button>

    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-8 animate-fade-in">
      
      {/* Header Title */}
      <div className="text-center md:text-left space-y-1">
        <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Handmade Selections</span>
        <h1 className="font-serif text-3xl md:text-5xl text-brand-green font-semibold">Our Botanical Catalog</h1>
        <p className="text-xs text-brand-dark/60 font-light leading-relaxed max-w-sm">Crafted with pure organic extracts for a healthy, glowing complexion.</p>
      </div>

      {/* Mobile Sticky action toolbar */}
      <div className="md:hidden flex items-center gap-3 w-full">
        <button 
          onClick={() => setMobileFilterOpen(true)}
          className="flex-grow flex items-center justify-center space-x-2 border border-brand-green/10 bg-white py-3 rounded-full text-xs font-semibold text-brand-green shadow-sm cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 stroke-[1.5]" />
          <span>Filters & Categories</span>
        </button>

        {/* Sort selector for mobile */}
        <select 
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          className="bg-white border border-brand-green/10 rounded-full py-3 px-4 text-xs font-semibold text-brand-green outline-none"
        >
          {sortOptions.map((opt, i) => (
            <option key={i} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Desktop Left Sidebar */}
        <aside className="hidden md:block md:col-span-3 bg-white border border-brand-green/5 p-6 rounded-2xl shadow-premium">
          <div className="flex items-center space-x-2 text-brand-green border-b border-brand-green/5 pb-4 mb-6">
            <SlidersHorizontal className="w-4 h-4 stroke-[1.5]" />
            <h2 className="font-serif text-sm font-semibold uppercase tracking-wider">Refine By</h2>
          </div>
          {renderFilterPanel()}
        </aside>

        {/* Products Right Column */}
        <main className="md:col-span-9 space-y-6">
          
          {/* Desktop Toolbar */}
          <div className="hidden md:flex justify-between items-center bg-white p-4 rounded-xl border border-brand-green/5 shadow-premium">
            <span className="text-xs text-brand-dark/60 font-light">Showing {products.length} products</span>
            
            <div className="flex items-center space-x-3">
              <span className="text-xs text-brand-dark/50">Sort By:</span>
              <select 
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="bg-brand-cream/40 border border-brand-green/5 rounded-lg py-1.5 px-3 text-xs font-semibold text-brand-green outline-none focus:border-brand-gold"
              >
                {sortOptions.map((opt, i) => (
                  <option key={i} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-[4/5] bg-white rounded-2xl skeleton border border-brand-green/5 shadow-premium" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              key={selectedCategory + keyword + priceRange + sortOption}
              className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6"
            >
              {products.map((product) => (
                <motion.div key={product._id} variants={fadeInUp}>
                  <ProductCard 
                    product={product} 
                    onQuickView={onQuickView} 
                    addToast={addToast}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <span className="text-3xl">🌱</span>
              <h3 className="font-serif text-lg text-brand-green font-medium">No botanical matches</h3>
              <p className="text-xs text-brand-dark/60 max-w-[260px] font-light">We couldn't find any products fitting these filter criteria. Try clearing them to start over.</p>
              <button 
                onClick={handleClearFilters}
                className="btn-green text-xs font-semibold"
              >
                Reset All Filters
              </button>
            </div>
          )}

        </main>

      </div>

      {/* Mobile Drawer Bottom Sheet filter panel */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:hidden animate-fade-in">
          {/* Background Blur Overlay */}
          <div 
            onClick={() => setMobileFilterOpen(false)}
            className="fixed inset-0 bg-brand-green/30 backdrop-blur-sm"
          />

          {/* Bottom Panel */}
          <div className="relative w-full bg-brand-cream rounded-t-[2.5rem] p-6 shadow-2xl overflow-y-auto max-h-[85vh] animate-slide-up duration-300">
            <div className="flex items-center justify-between border-b border-brand-green/10 pb-4 mb-6">
              <span className="font-serif text-lg text-brand-green font-semibold">Refine Selection</span>
              <button 
                onClick={() => setMobileFilterOpen(false)}
                className="text-brand-green p-1 hover:opacity-80 cursor-pointer"
              >
                <X className="w-6 h-6 stroke-[1.5]" />
              </button>
            </div>
            
            {renderFilterPanel()}
          </div>
        </div>
      )}

    </div>
  );
}
