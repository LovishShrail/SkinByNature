import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, ShoppingBag, Users, AlertTriangle, Plus, Trash2, 
  Edit2, ShieldCheck, X, DollarSign, LogOut, Copy
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Inline custom Instagram SVG Icon for absolute compatibility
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

export default function AdminDashboard({ addToast }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Redirect if not admin
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      if (addToast) addToast('Access denied. Administrator session required.', 'error');
      navigate('/login?redirect=/admin');
    }
  }, [user, navigate, addToast]);

  // Operational states
  const [analytics, setAnalytics] = useState(null);
  const [allOrders, setAllOrders] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminTab, setAdminTab] = useState('metrics');

  // Search, Filter, and Pagination states for Order Register
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, action_required, Pending, Processing, Packed, Shipped, Delivered, Cancelled
  const [visibleCount, setVisibleCount] = useState(10);

  // Product CRUD Form states
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    price: '',
    category: 'soaps',
    stock: '',
    description: '',
    benefits: '',
    ingredients: '',
    usage: '',
    images: []
  });
  const [prodLoading, setProdLoading] = useState(false);

  // Instagram Feed states
  const [allInstaPosts, setAllInstaPosts] = useState([]);
  const [showInstaForm, setShowInstaForm] = useState(false);
  const [editingInstaPost, setEditingInstaPost] = useState(null);
  const [instaForm, setInstaForm] = useState({
    image: '',
    link: '',
    caption: ''
  });
  const [instaFormLoading, setInstaFormLoading] = useState(false);

  // Fetch admin analytical reports, orders, and products
  const fetchAdminData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const headers = { 'Authorization': `Bearer ${user.token}` };
      
      const analResp = await fetch(`${API_URL}/admin/analytics`, { headers });
      const analData = await analResp.json();
      if (analData.success) setAnalytics(analData.data);

      const ordResp = await fetch(`${API_URL}/admin/orders`, { headers });
      const ordData = await ordResp.json();
      if (ordData.success) setAllOrders(ordData.data);

      const prodResp = await fetch(`${API_URL}/products`);
      const prodData = await prodResp.json();
      if (prodData.success) setAllProducts(prodData.data);

      const instaResp = await fetch(`${API_URL}/instagram`);
      const instaData = await instaResp.json();
      if (instaData.success) setAllInstaPosts(instaData.data);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    setTimeout(() => {
      fetchAdminData();
    }, 0);
  }, [user, fetchAdminData]);

  // Order status updating
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`${API_URL}/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (data.success) {
        if (addToast) addToast(`Order status updated to ${newStatus}! 📦`, 'success');
        // Refresh registers
        fetchAdminData();
      }
    } catch (err) {
      if (addToast) addToast(err.message || 'Status update failed', 'error');
    }
  };

  // Product forms submission
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      if (addToast) addToast('Image is too large. Max limit is 2MB for optimized loading.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setProdForm(prev => ({
        ...prev,
        images: [reader.result]
      }));
      if (addToast) addToast('Product image uploaded and processed! 📸', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setProdLoading(true);
    try {
      const payload = {
        ...prodForm,
        price: Number(prodForm.price),
        stock: Number(prodForm.stock),
        benefits: prodForm.benefits.split(',').map(s => s.trim()).filter(Boolean),
        ingredients: prodForm.ingredients.split(',').map(s => s.trim()).filter(Boolean),
        usage: prodForm.usage.split(',').map(s => s.trim()).filter(Boolean)
      };

      let url = `${API_URL}/products`;
      let method = 'POST';

      if (editingProduct) {
        url = `${API_URL}/products/${editingProduct._id}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Product save failed');
      }
      
      if (addToast) addToast(editingProduct ? 'Product edited successfully!' : 'Product added successfully! 🌱', 'success');
      setShowProductForm(false);
      setEditingProduct(null);
      setProdForm({ name: '', price: '', category: 'soaps', stock: '', description: '', benefits: '', ingredients: '', usage: '', images: [] });
      fetchAdminData();
    } catch (err) {
      if (addToast) addToast(err.message || 'Product save failed', 'error');
    } finally {
      setProdLoading(false);
    }
  };

  const handleEditInit = (product) => {
    setEditingProduct(product);
    setProdForm({
      name: product.name,
      price: product.price,
      category: product.category,
      stock: product.stock,
      description: product.description,
      benefits: product.benefits.join(', '),
      ingredients: product.ingredients.join(', '),
      usage: product.usage.join(', '),
      images: product.images || []
    });
    setShowProductForm(true);
  };

  // Product deleting
  const handleDeleteProduct = async (prodId) => {
    if (!window.confirm('Are you absolutely sure you want to delete this product from the database catalog?')) return;
    try {
      const response = await fetch(`${API_URL}/products/${prodId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        if (addToast) addToast('Product deleted from catalog.', 'success');
        fetchAdminData();
      }
    } catch (err) {
      if (addToast) addToast(err.message || 'Product deletion failed', 'error');
    }
  };

  // Instagram Feed Image Selector Handler
  const handleInstaImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      if (addToast) addToast('Image is too large. Max limit is 2MB for optimized loading.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setInstaForm(prev => ({
        ...prev,
        image: reader.result
      }));
      if (addToast) addToast('Instagram image uploaded and processed! 📸', 'success');
    };
    reader.readAsDataURL(file);
  };

  // Instagram Form Submission Handler
  const handleInstaSubmit = async (e) => {
    e.preventDefault();
    setInstaFormLoading(true);
    try {
      const payload = {
        image: instaForm.image,
        link: instaForm.link,
        caption: instaForm.caption
      };

      let url = `${API_URL}/instagram`;
      let method = 'POST';

      if (editingInstaPost) {
        url = `${API_URL}/instagram/${editingInstaPost._id}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Instagram post save failed');
      }
      
      if (addToast) addToast(editingInstaPost ? 'Instagram post edited successfully! 📸🔄' : 'Instagram aesthetic post added to live feed! 📸✨', 'success');
      setShowInstaForm(false);
      setEditingInstaPost(null);
      setInstaForm({ image: '', link: '', caption: '' });
      fetchAdminData();
    } catch (err) {
      if (addToast) addToast(err.message || 'Instagram post save failed', 'error');
    } finally {
      setInstaFormLoading(false);
    }
  };

  // Edit Instagram Post Initializer
  const handleEditInstaInit = (post) => {
    setEditingInstaPost(post);
    setInstaForm({
      image: post.image,
      link: post.link,
      caption: post.caption
    });
    setShowInstaForm(true);
  };

  // Delete Instagram Post Handler
  const handleDeleteInstaPost = async (postId) => {
    if (!window.confirm('Are you absolutely sure you want to delete this Instagram post from the aesthetic feed?')) return;
    try {
      const response = await fetch(`${API_URL}/instagram/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        if (addToast) addToast('Instagram post deleted from feed. 📸🗑️', 'success');
        fetchAdminData();
      }
    } catch (err) {
      if (addToast) addToast(err.message || 'Instagram post deletion failed', 'error');
    }
  };

  // Filter and search orders
  const filteredOrders = allOrders.filter(ord => {
    // 1. Search Query filter (matches ID, name, email, phone)
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery = !query || 
      ord._id.toLowerCase().includes(query) ||
      (ord.user && ord.user.name.toLowerCase().includes(query)) ||
      (ord.user && ord.user.email.toLowerCase().includes(query)) ||
      (ord.user && ord.user.phone && ord.user.phone.includes(query)) ||
      (ord.guestDetails && ord.guestDetails.name && ord.guestDetails.name.toLowerCase().includes(query)) ||
      (ord.guestDetails && ord.guestDetails.email && ord.guestDetails.email.toLowerCase().includes(query)) ||
      (ord.guestDetails && ord.guestDetails.phone && ord.guestDetails.phone.includes(query));

    // 2. Status Filter
    let matchesStatus = true;
    if (statusFilter === 'action_required') {
      matchesStatus = ['Pending', 'Processing', 'Packed'].includes(ord.orderStatus);
    } else if (statusFilter !== 'all') {
      matchesStatus = ord.orderStatus === statusFilter;
    }

    return matchesQuery && matchesStatus;
  });

  // Paginated/Sliced orders
  const displayedOrders = filteredOrders.slice(0, visibleCount);

  if (!user || user.role !== 'admin') return null;

  return (
    <div className={`max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8 animate-fade-in text-brand-green ${showProductForm || showInstaForm ? 'relative z-50' : ''}`}>
      
      {/* Top Console Bar */}
      <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 bg-brand-soft/40 rounded-2xl text-brand-green">
            <ShieldCheck className="w-6 h-6 stroke-[1.5]" />
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-wider text-brand-gold font-bold">Secure Administrative Access</span>
            <h1 className="font-serif text-2xl font-semibold leading-tight">Skin By Nature Control Center</h1>
          </div>
        </div>

        {/* Tab links and Log Out Action */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full md:w-auto">
          <div className="flex bg-brand-cream/60 border border-brand-green/5 p-1 rounded-2xl text-xs font-semibold overflow-x-auto scrollbar-none max-w-full w-full sm:w-auto shrink-0 select-none">
            {[
              { id: 'metrics', label: 'Analytics' },
              { id: 'orders', label: 'Fulfillment' },
              { id: 'products', label: 'Catalog CRUD' },
              { id: 'instagram', label: 'Instagram Feed' }
            ].map((tb, i) => (
              <button
                key={i}
                onClick={() => setAdminTab(tb.id)}
                className={`py-2 px-4 rounded-xl transition-all cursor-pointer shrink-0 ${adminTab === tb.id ? 'bg-brand-green text-brand-cream shadow-sm font-bold' : 'text-brand-green/75 hover:text-brand-green'}`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          <button 
            onClick={() => { navigate('/'); setTimeout(() => { logout(); if (addToast) addToast('Logged out successfully. 🌿', 'success'); }, 50); }}
            className="btn-outline flex items-center space-x-2 py-2 px-5 text-xs text-red-700 border-red-200 hover:bg-red-50/50 cursor-pointer rounded-2xl shrink-0 w-full sm:w-auto justify-center"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {loading || !analytics ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-28 bg-white rounded-2xl skeleton" />
            ))}
          </div>
          <div className="h-80 bg-white rounded-3xl skeleton" />
        </div>
      ) : (
        <>
          {/* TAB 1: METRICS ANALYTICS PANEL */}
          {adminTab === 'metrics' && (
            <div className="space-y-8">
              
              {/* KPIs Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                
                {/* Revenue */}
                <div className="bg-white p-5 rounded-2xl border border-brand-green/5 shadow-sm flex flex-col justify-between h-28">
                  <div className="flex justify-between items-start text-brand-green">
                    <DollarSign className="w-5 h-5 text-brand-gold stroke-[1.5]" />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-brand-dark/45">Total Sales</span>
                  </div>
                  <span className="font-serif text-xl md:text-2xl font-semibold leading-none pt-2">₹{analytics.metrics.totalRevenue}</span>
                </div>

                {/* Orders */}
                <div className="bg-white p-5 rounded-2xl border border-brand-green/5 shadow-sm flex flex-col justify-between h-28">
                  <div className="flex justify-between items-start text-brand-green">
                    <ShoppingBag className="w-5 h-5 text-brand-gold stroke-[1.5]" />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-brand-dark/45">Orders</span>
                  </div>
                  <span className="font-serif text-xl md:text-2xl font-semibold leading-none pt-2">{analytics.metrics.ordersCount} Batches</span>
                </div>

                {/* Users */}
                <div className="bg-white p-5 rounded-2xl border border-brand-green/5 shadow-sm flex flex-col justify-between h-28">
                  <div className="flex justify-between items-start text-brand-green">
                    <Users className="w-5 h-5 text-brand-gold stroke-[1.5]" />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-brand-dark/45">Customers</span>
                  </div>
                  <span className="font-serif text-xl md:text-2xl font-semibold leading-none pt-2">{analytics.metrics.usersCount} Profiles</span>
                </div>

                {/* Low Stock Alerts Count */}
                <div className={`p-5 rounded-2xl border flex flex-col justify-between h-28 ${analytics.metrics.lowStockCount > 0 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-brand-green/5 shadow-sm'}`}>
                  <div className="flex justify-between items-start">
                    <AlertTriangle className={`w-5 h-5 stroke-[1.5] ${analytics.metrics.lowStockCount > 0 ? 'text-amber-700' : 'text-brand-gold'}`} />
                    <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">Low Stock Warning</span>
                  </div>
                  <span className="font-serif text-xl md:text-2xl font-semibold leading-none pt-2">{analytics.metrics.lowStockCount} Products</span>
                </div>

              </div>

              {/* Graphic Chart Panel & Category breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Revenue trends chart */}
                <div className="lg:col-span-8 bg-white border border-brand-green/5 p-6 rounded-3xl shadow-premium space-y-6">
                  <div className="flex items-center justify-between border-b border-brand-green/5 pb-4">
                    <div className="flex items-center space-x-2.5">
                      <BarChart3 className="w-5 h-5 text-brand-gold stroke-[1.5]" />
                      <h2 className="font-serif text-sm font-semibold uppercase tracking-wider">Revenue Growth Trends (YTD)</h2>
                    </div>
                    <span className="text-[10px] text-brand-green bg-brand-soft/40 px-2 py-0.5 rounded-full font-bold">Curved Batch Scaled</span>
                  </div>

                  {/* Elegant Simulated graphical bars grid */}
                  <div className="h-60 flex items-end justify-between gap-3 px-2 md:px-4 pt-8 overflow-x-auto scrollbar-none select-none">
                    {analytics.salesHistory.map((pt, i) => {
                      const maxHistoryRev = Math.max(...analytics.salesHistory.map(h => h.revenue));
                      const barHtPercent = maxHistoryRev > 0 ? (pt.revenue / maxHistoryRev) * 100 : 0;

                      return (
                        <div key={i} className="flex flex-col items-center space-y-3 flex-grow max-w-[60px] min-w-[45px] shrink-0">
                          <span className="text-[9px] font-mono font-bold leading-none text-brand-green">₹{pt.revenue}</span>
                          <div className="w-full bg-brand-soft rounded-t-xl overflow-hidden relative shadow-inner border border-brand-green/5" style={{ height: `${Math.max(10, barHtPercent * 1.5)}px` }}>
                            <div className="absolute inset-0 bg-gradient-to-t from-brand-green to-brand-gold opacity-90 transition-all duration-1000" />
                          </div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">{pt.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Low Stock Alerts Details Sheet */}
                <div className="lg:col-span-4 bg-white border border-brand-green/5 p-6 rounded-3xl shadow-premium space-y-4">
                  <h3 className="font-serif text-sm font-semibold uppercase tracking-wider border-b border-brand-green/5 pb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-brand-gold stroke-[1.5]" />
                    <span>Inventory Warnings</span>
                  </h3>
                  
                  <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-2">
                    {analytics.lowStockAlerts.length > 0 ? (
                      analytics.lowStockAlerts.map((prod, i) => (
                        <div key={i} className="flex justify-between items-center text-xs border-b border-brand-green/5 pb-2.5 last:border-0">
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-brand-green line-clamp-1">{prod.name}</span>
                            <span className="text-[9px] uppercase tracking-wider text-brand-dark/45">{prod.category}</span>
                          </div>
                          <span className="font-semibold bg-red-50 text-red-700 border border-red-200 text-[10px] py-1 px-2.5 rounded-full select-none">
                            {prod.stock} Left
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-brand-dark/50 text-xs py-8 font-light select-none">
                        🎉 All inventory stock items are perfectly filled above critical threshold limit!
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: ORDER MANAGEMENT PANEL */}
          {adminTab === 'orders' && (
            <div className="space-y-6">
              
              {/* Header & Controls Panel */}
              <div className="bg-white border border-brand-green/5 rounded-3xl shadow-premium p-6 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <h2 className="font-serif text-lg font-semibold tracking-wider text-brand-green">Customer Order Register</h2>
                  <span className="text-[10px] uppercase font-mono font-bold bg-brand-soft/40 py-1 px-3 rounded-full text-brand-green border border-brand-green/5 self-start sm:self-auto">
                    Found: {filteredOrders.length} Orders
                  </span>
                </div>

                {/* Search & Action Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Search Input */}
                  <div className="md:col-span-1">
                    <input
                      type="text"
                      placeholder="Search by ID, Name, Email, Phone..."
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setVisibleCount(10); }}
                      className="w-full bg-brand-cream/45 border border-brand-green/10 rounded-full py-2.5 px-4 text-xs text-brand-green outline-none focus:border-brand-gold placeholder:text-brand-green/40 transition-colors"
                    />
                  </div>

                  {/* Filter Pills Swiper */}
                  <div className="md:col-span-2 flex items-center space-x-2 overflow-x-auto pb-1.5 scrollbar-thin select-none">
                    {[
                      { id: 'all', label: 'All Orders' },
                      { id: 'action_required', label: 'Action Needed ⚠️' },
                      { id: 'Pending', label: 'Ordered' },
                      { id: 'Processing', label: 'Batching' },
                      { id: 'Packed', label: 'Packed' },
                      { id: 'Shipped', label: 'Shipped' },
                      { id: 'Delivered', label: 'Delivered' },
                      { id: 'Cancelled', label: 'Cancelled' }
                    ].map((pill, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => { setStatusFilter(pill.id); setVisibleCount(10); }}
                        className={`text-[10px] uppercase tracking-wider font-bold py-2 px-4 rounded-full border shrink-0 transition-all cursor-pointer ${statusFilter === pill.id ? 'bg-brand-green text-brand-cream border-brand-green shadow-sm' : 'bg-brand-cream/30 text-brand-green/75 border-brand-green/10 hover:bg-brand-soft/20'}`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Orders Grid/Table List */}
              {displayedOrders.length === 0 ? (
                <div className="bg-white border border-brand-green/5 rounded-3xl p-12 text-center text-xs font-light text-brand-dark/50 select-none">
                  🔍 No orders matched the selected search query or status filter.
                </div>
              ) : (
                <div className="space-y-4">
                  
                  {/* MOBILE VIEW CARD GRID (Visible on mobile only) */}
                  <div className="grid grid-cols-1 gap-4 md:hidden">
                    {displayedOrders.map((ord, idx) => (
                      <div key={idx} className="bg-white border border-brand-green/5 rounded-3xl shadow-premium p-5 space-y-4 animate-slide-up">
                        
                        {/* ID & Date Header */}
                        <div className="flex justify-between items-start border-b border-brand-green/5 pb-2.5">
                          <div className="flex flex-col space-y-0.5">
                            <span className="flex items-center space-x-1.5 font-mono text-[10px] font-bold text-brand-green bg-brand-cream/50 py-0.5 px-2 rounded-md border border-brand-green/5">
                              <span>#{ord._id.substring(0, 12)}...</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(ord._id);
                                  if (addToast) addToast('Order Reference ID copied! 📋', 'success');
                                }}
                                className="text-brand-green/45 hover:text-brand-green transition-colors cursor-pointer p-0.5 active:scale-95"
                                title="Copy full ID"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </span>
                            <span className="text-[9px] text-brand-dark/45">
                              {new Date(ord.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          
                          {/* Payment status badge */}
                          <span className={`text-[9px] uppercase font-bold tracking-wider py-0.5 px-2 rounded-full border ${ord.paymentStatus === 'Paid' ? 'bg-brand-soft/30 border-brand-green text-brand-green' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                            {ord.paymentStatus}
                          </span>
                        </div>

                        {/* Customer & Order items */}
                        <div className="space-y-2.5 text-xs">
                          
                          {/* Customer info */}
                          <div className="space-y-1">
                            <span className="block font-semibold text-brand-green">
                              {ord.user ? ord.user.name : ord.guestDetails?.name || 'Guest'}
                            </span>
                            <span className="block text-[10px] text-brand-dark/60 font-light font-sans">
                              {ord.user ? ord.user.email : ord.guestDetails?.email || 'N/A'} • {ord.user ? ord.user.phone : ord.guestDetails?.phone || 'N/A'}
                            </span>
                            <span className="block text-[10px] text-brand-dark/50 font-light font-sans whitespace-normal border-t border-brand-green/5 pt-1 mt-1">
                              📍 {ord.shippingAddress?.street}, {ord.shippingAddress?.city}, {ord.shippingAddress?.state} - {ord.shippingAddress?.pincode}
                            </span>
                          </div>

                          {/* Items Accordion/List summary */}
                          <div className="bg-brand-cream/35 border border-brand-green/5 rounded-2xl p-3 space-y-1.5">
                            <span className="text-[9px] uppercase font-bold tracking-wider text-brand-green/55 block border-b border-brand-green/5 pb-1">Botanical Batch Items</span>
                            {ord.products.map((item, i) => (
                              <div key={i} className="flex justify-between items-center text-[10px]">
                                <span className="font-medium text-brand-green line-clamp-1">
                                  {item.quantity} × {item.product ? item.product.name : 'Product Ref'}
                                </span>
                                <span className="font-semibold text-brand-green font-serif">₹{item.price * item.quantity}</span>
                              </div>
                            ))}
                            <div className="flex justify-between items-center border-t border-brand-green/5 pt-1.5 mt-1.5 font-bold text-brand-green">
                              <span>Grand Total ({ord.paymentMethod})</span>
                              <span className="font-serif text-xs">₹{ord.totalPrice}</span>
                            </div>
                          </div>

                        </div>

                        {/* Dropdown status update action */}
                        <div className="flex flex-col space-y-1">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60 select-none">Update Fulfillment Status</label>
                          <select
                            value={ord.orderStatus}
                            onChange={(e) => handleUpdateStatus(ord._id, e.target.value)}
                            className="bg-brand-cream/60 border border-brand-green/10 rounded-xl py-2 px-3 text-xs text-brand-green outline-none font-semibold focus:border-brand-gold cursor-pointer w-full text-center"
                          >
                            {['Pending', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st, i) => (
                              <option key={i} value={st}>{st}</option>
                            ))}
                          </select>
                        </div>

                      </div>
                    ))}
                  </div>

                  {/* DESKTOP VIEW WIDE TABLE (Visible on tablets and desktop only) */}
                  <div className="hidden md:block bg-white border border-brand-green/5 rounded-3xl shadow-premium p-6 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-brand-green/10 text-[9px] uppercase font-bold tracking-wider text-brand-green/50 pb-2">
                            <th className="py-3 pr-3">Ref ID</th>
                            <th className="py-3 px-3">Customer details</th>
                            <th className="py-3 px-3">Batch items</th>
                            <th className="py-3 px-3">Transaction</th>
                            <th className="py-3 px-3">Method</th>
                            <th className="py-3 px-3">Status</th>
                            <th className="py-3 pl-3 text-right">Fulfillment</th>
                          </tr>
                        </thead>
                        <tbody>
                          {displayedOrders.map((ord, idx) => (
                            <tr key={idx} className="border-b border-brand-green/5 hover:bg-brand-cream/15 transition-colors">
                              
                              {/* ID */}
                              <td className="py-4 pr-3">
                                <div className="flex flex-col">
                                  <span className="flex items-center space-x-1.5 font-mono text-[10px] font-semibold text-brand-green">
                                    <span>#{ord._id.substring(0, 10)}...</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        navigator.clipboard.writeText(ord._id);
                                        if (addToast) addToast('Order Reference ID copied! 📋', 'success');
                                      }}
                                      className="text-brand-green/40 hover:text-brand-green transition-colors cursor-pointer p-0.5 active:scale-95"
                                      title="Copy full ID"
                                    >
                                      <Copy className="w-3 h-3" />
                                    </button>
                                  </span>
                                  <span className="text-[8px] text-brand-dark/40">
                                    {new Date(ord.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </td>

                              {/* Customer */}
                              <td className="py-4 px-3">
                                <div className="flex flex-col space-y-0.5 max-w-[220px]">
                                  <span className="font-semibold text-brand-green">
                                    {ord.user ? ord.user.name : ord.guestDetails?.name || 'Guest'}
                                  </span>
                                  <span className="text-[10px] text-brand-dark/60 font-light font-sans">
                                    {ord.user ? ord.user.email : ord.guestDetails?.email || 'N/A'}
                                  </span>
                                  <span className="text-[10px] text-brand-dark/60 font-sans font-medium">
                                    📞 {ord.user ? ord.user.phone : ord.guestDetails?.phone || 'N/A'}
                                  </span>
                                  <span className="text-[10px] text-brand-dark/50 font-sans font-light mt-1 border-t border-brand-green/5 pt-1 block whitespace-normal">
                                    📍 {ord.shippingAddress?.street}, {ord.shippingAddress?.city}, {ord.shippingAddress?.state} - {ord.shippingAddress?.pincode}
                                  </span>
                                </div>
                              </td>

                              {/* Products List Summary */}
                              <td className="py-4 px-3">
                                <div className="flex flex-col max-w-[200px] gap-0.5">
                                  {ord.products.map((item, i) => (
                                    <span key={i} className="text-[10px] text-brand-green line-clamp-1 font-light font-sans">
                                      {item.quantity} × {item.product ? item.product.name : 'Product'}
                                    </span>
                                  ))}
                                </div>
                              </td>

                              {/* Cost */}
                              <td className="py-4 px-3 font-semibold text-brand-green font-serif">
                                ₹{ord.totalPrice}
                              </td>

                              {/* Method */}
                              <td className="py-4 px-3 text-[10px] uppercase font-bold tracking-wider text-brand-dark/50">
                                {ord.paymentMethod}
                              </td>

                              {/* Payment Status */}
                              <td className="py-4 px-3">
                                <span className={`text-[9px] uppercase font-bold tracking-wider py-0.5 px-2 rounded-full border ${ord.paymentStatus === 'Paid' ? 'bg-brand-soft/30 border-brand-green text-brand-green' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                                  {ord.paymentStatus}
                                </span>
                              </td>

                              {/* Fulfillment Status Selector */}
                              <td className="py-4 pl-3 text-right">
                                <select
                                  value={ord.orderStatus}
                                  onChange={(e) => handleUpdateStatus(ord._id, e.target.value)}
                                  className="bg-brand-cream/40 border border-brand-green/5 rounded-lg py-1 px-2.5 text-xs text-brand-green outline-none font-semibold focus:border-brand-gold cursor-pointer"
                                >
                                  {['Pending', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st, i) => (
                                    <option key={i} value={st}>{st}</option>
                                  ))}
                                </select>
                              </td>

                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* LOAD MORE BUTTON */}
                  {filteredOrders.length > visibleCount && (
                    <div className="flex justify-center pt-4">
                      <button
                        type="button"
                        onClick={() => setVisibleCount(prev => prev + 10)}
                        className="btn-outline text-xs py-2 px-8 rounded-full border-brand-green/20 hover:border-brand-green cursor-pointer font-semibold transition-all"
                      >
                        Load More Orders
                      </button>
                    </div>
                  )}

                </div>
              )}

            </div>
          )}

          {/* TAB 3: PRODUCT CATALOG CRUD MANAGEMENT */}
          {adminTab === 'products' && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center mb-2">
                <h2 className="font-serif text-lg font-semibold tracking-wider">Product Inventory Catalog</h2>
                
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setProdForm({ name: '', price: '', category: 'soaps', stock: '', description: '', benefits: '', ingredients: '', usage: '', images: [] });
                    setShowProductForm(true);
                  }}
                  className="btn-green flex items-center space-x-2 py-2.5 px-6 text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Product</span>
                </button>
              </div>

              {/* Product list sheets */}
              <div className="space-y-4">
                
                {/* MOBILE VIEW CATALOG LIST (Visible on mobile only) */}
                <div className="grid grid-cols-1 gap-4 md:hidden">
                  {allProducts.map((prod, idx) => (
                    <div key={idx} className="bg-white border border-brand-green/5 rounded-3xl shadow-premium p-5 space-y-4 animate-slide-up">
                      
                      {/* Product image, name, category, rating */}
                      <div className="flex space-x-4 items-start">
                        <div className="w-16 h-20 bg-brand-cream rounded-xl overflow-hidden shrink-0 shadow-sm border border-brand-green/5 animate-fade-in">
                          <img src={prod.images[0]} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="space-y-1 min-w-0 flex-grow">
                          <span className="block font-semibold text-brand-green text-sm line-clamp-1">{prod.name}</span>
                          <span className="block text-[10px] uppercase font-bold tracking-wider text-brand-dark/45">{prod.category}</span>
                          
                          {/* Rating and Reviews */}
                          <div className="flex items-center space-x-1 font-semibold text-brand-gold text-[11px] pt-0.5">
                            <span>★</span>
                            <span className="text-brand-dark">{prod.rating}</span>
                            <span className="text-brand-dark/40 font-light font-sans text-[9px]">({prod.reviewsCount} reviews)</span>
                          </div>
                        </div>
                      </div>

                      {/* Pricing and stock info */}
                      <div className="flex justify-between items-center bg-brand-cream/35 border border-brand-green/5 rounded-2xl p-3 text-xs">
                        <div className="flex flex-col">
                          <span className="text-[8px] uppercase tracking-wider text-brand-green/55">Retail Price</span>
                          <span className="font-serif font-bold text-brand-green text-sm">₹{prod.price}</span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-[8px] uppercase tracking-wider text-brand-green/55 pb-0.5">Inventory Status</span>
                          <span className={`py-0.5 px-2.5 rounded-full border text-[10px] font-bold ${prod.stock < 15 ? 'bg-red-50 border-red-200 text-red-700' : 'bg-brand-soft/20 border-brand-green/15 text-brand-green'}`}>
                            {prod.stock} Left
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-3 pt-1">
                        <button
                          onClick={() => handleEditInit(prod)}
                          className="flex-grow flex items-center justify-center space-x-2 py-2.5 border border-brand-green/10 hover:border-brand-gold hover:bg-brand-soft/20 text-brand-green text-xs font-semibold rounded-xl transition-all cursor-pointer bg-white"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Details</span>
                        </button>
                        
                        <button
                          onClick={() => handleDeleteProduct(prod._id)}
                          className="flex-grow flex items-center justify-center space-x-2 py-2.5 border border-brand-green/10 hover:border-red-200 hover:bg-red-50 text-red-700 text-xs font-semibold rounded-xl transition-all cursor-pointer bg-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Item</span>
                        </button>
                      </div>

                    </div>
                  ))}
                </div>

                {/* DESKTOP VIEW WIDE TABLE (Visible on tablets and desktop only) */}
                <div className="hidden md:block bg-white border border-brand-green/5 rounded-3xl shadow-premium p-6 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-brand-green/10 text-[9px] uppercase font-bold tracking-wider text-brand-green/50 pb-2">
                          <th className="py-3 pr-3">Product Name</th>
                          <th className="py-3 px-3">Price</th>
                          <th className="py-3 px-3">Stock</th>
                          <th className="py-3 px-3">Category</th>
                          <th className="py-3 px-3">Rating</th>
                          <th className="py-3 pl-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allProducts.map((prod, idx) => (
                          <tr key={idx} className="border-b border-brand-green/5 hover:bg-brand-cream/15 transition-colors">
                            
                            <td className="py-4 pr-3">
                              <div className="flex space-x-3 items-center">
                                <div className="w-8 h-10 bg-brand-cream rounded-lg overflow-hidden shrink-0 shadow-sm">
                                  <img src={prod.images[0]} alt="" className="w-full h-full object-cover" />
                                </div>
                                <span className="font-semibold text-brand-green">{prod.name}</span>
                              </div>
                            </td>

                            <td className="py-4 px-3 font-serif font-semibold text-brand-green">
                              ₹{prod.price}
                            </td>

                            <td className="py-4 px-3 font-medium">
                              <span className={`py-0.5 px-2.5 rounded-full border text-[10px] font-bold ${prod.stock < 15 ? 'bg-red-50 border-red-200 text-red-700' : 'bg-brand-soft/20 border-brand-green/15 text-brand-green'}`}>
                                {prod.stock} Left
                              </span>
                            </td>

                            <td className="py-4 px-3 text-[10px] uppercase font-bold tracking-wider text-brand-dark/50">
                              {prod.category}
                            </td>

                            <td className="py-4 px-3">
                              <div className="flex items-center space-x-1 font-semibold text-brand-gold">
                                <span>★</span>
                                <span className="text-brand-dark">{prod.rating}</span>
                                <span className="text-brand-dark/40 font-light font-sans text-[10px]">({prod.reviewsCount})</span>
                              </div>
                            </td>

                            <td className="py-4 pl-3 text-right space-x-2">
                              <button
                                onClick={() => handleEditInit(prod)}
                                className="p-2 border border-brand-green/5 hover:border-brand-gold hover:bg-brand-soft/20 text-brand-green rounded-full transition-all cursor-pointer inline-block"
                                aria-label="Edit Catalog item"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              
                              <button
                                onClick={() => handleDeleteProduct(prod._id)}
                                className="p-2 border border-brand-green/5 hover:border-red-200 hover:bg-red-50 text-red-700 rounded-full transition-all cursor-pointer inline-block"
                                aria-label="Delete Catalog item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>

                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* CRUD CREATE / EDIT MODAL POPUP */}
              {showProductForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 animate-fade-in">
                  
                  {/* Backdrop */}
                  <div 
                    onClick={() => { setShowProductForm(false); setEditingProduct(null); }}
                    className="fixed inset-0 bg-brand-green/30 backdrop-blur-sm"
                  />

                  {/* Form Panel */}
                  <div className="relative w-full max-w-2xl bg-brand-cream rounded-3xl p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[90vh] animate-slide-up duration-300">
                    
                    <button 
                      onClick={() => { setShowProductForm(false); setEditingProduct(null); }}
                      className="absolute top-4 right-4 bg-white/80 hover:bg-white text-brand-green p-2 rounded-full shadow-md transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <h3 className="font-serif text-lg md:text-xl font-semibold border-b border-brand-green/5 pb-3 mb-6 uppercase tracking-wider text-brand-green">
                      {editingProduct ? `Edit Catalog Product` : `Add New Handmade Product`}
                    </h3>

                    <form onSubmit={handleProductSubmit} className="space-y-4">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        {/* Name */}
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Product Title</label>
                          <input 
                            type="text" 
                            placeholder="e.g. D-Tan Soap" 
                            value={prodForm.name}
                            onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                            className="input-field"
                            required
                          />
                        </div>

                        {/* Price */}
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Retail Price (INR)</label>
                          <input 
                            type="number" 
                            placeholder="199" 
                            value={prodForm.price}
                            onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                            className="input-field"
                            required
                          />
                        </div>

                        {/* Category */}
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Category</label>
                          <select
                            value={prodForm.category}
                            onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                            className="input-field py-3 px-4 bg-white cursor-pointer"
                          >
                            <option value="soaps">Handmade Soaps</option>
                            <option value="serums">Botanical Serums</option>
                            <option value="scrubs">Exfoliators & Scrubs</option>
                            <option value="lip-care">Lip Balms</option>
                          </select>
                        </div>

                        {/* Stock */}
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Batch Stock Count</label>
                          <input 
                            type="number" 
                            placeholder="50" 
                            value={prodForm.stock}
                            onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                            className="input-field"
                            required
                          />
                        </div>

                        {/* Image Selection & URL Panel */}
                        <div className="space-y-1.5 md:col-span-2 border border-brand-green/5 p-4 rounded-2xl bg-white flex flex-col sm:flex-row items-center gap-4">
                          <div className="w-24 h-28 bg-brand-cream rounded-xl overflow-hidden shadow-sm shrink-0 border border-brand-green/5 flex items-center justify-center text-brand-green/30 text-[10px] text-center p-2">
                            {prodForm.images && prodForm.images[0] ? (
                              <img src={prodForm.images[0]} alt="Product preview" className="w-full h-full object-cover" />
                            ) : (
                              <span>No image selected</span>
                            )}
                          </div>
                          
                          <div className="flex-grow space-y-3 w-full">
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60 block">Add Product Image File</label>
                              <input 
                                type="file" 
                                accept="image/*"
                                onChange={handleImageFileChange}
                                className="text-xs text-brand-green/75 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:uppercase file:font-semibold file:bg-brand-soft/40 file:text-brand-green hover:file:bg-brand-soft/60 cursor-pointer"
                              />
                            </div>
                            
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60 block">Or Paste Hosted Image URL</label>
                              <input 
                                type="text" 
                                placeholder="https://images.unsplash.com/photo..."
                                value={prodForm.images && prodForm.images[0] && !prodForm.images[0].startsWith('data:') ? prodForm.images[0] : ''}
                                onChange={(e) => setProdForm(prev => ({ ...prev, images: e.target.value ? [e.target.value] : [] }))}
                                className="input-field py-2"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Description details</label>
                          <textarea 
                            rows="2"
                            placeholder="Handmilled botanical soap targetting tan removal..." 
                            value={prodForm.description}
                            onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                            className="input-field py-3.5"
                            required
                          />
                        </div>

                        {/* Benefits list */}
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Key Benefits (comma separated)</label>
                          <input 
                            type="text" 
                            placeholder="Removes sun tan, Gentle cleansing, Brightens skin glow" 
                            value={prodForm.benefits}
                            onChange={(e) => setProdForm({ ...prodForm, benefits: e.target.value })}
                            className="input-field"
                          />
                        </div>

                        {/* Ingredients list */}
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Ingredients (comma separated)</label>
                          <input 
                            type="text" 
                            placeholder="Saponified Olive Oil, Goat Milk, Lemon Peel Extract" 
                            value={prodForm.ingredients}
                            onChange={(e) => setProdForm({ ...prodForm, ingredients: e.target.value })}
                            className="input-field"
                          />
                        </div>

                        {/* Usage list */}
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Usage Steps (comma separated)</label>
                          <input 
                            type="text" 
                            placeholder="Wet your skin, Create foam, Massage, Wash off" 
                            value={prodForm.usage}
                            onChange={(e) => setProdForm({ ...prodForm, usage: e.target.value })}
                            className="input-field"
                          />
                        </div>

                      </div>

                      <button
                        type="submit"
                        disabled={prodLoading}
                        className="btn-green text-xs font-semibold py-3 px-8 rounded-full mt-6"
                      >
                        {prodLoading ? 'Saving batch details...' : editingProduct ? 'Save Product Edits' : 'Create Product Entry'}
                      </button>

                    </form>

                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 4: INSTAGRAM FEED MANAGEMENT */}
          {adminTab === 'instagram' && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center mb-2">
                <div className="flex flex-col">
                  <h2 className="font-serif text-lg font-semibold tracking-wider">Instagram Feed Management</h2>
                  <p className="text-[10px] text-brand-dark/60 font-light font-sans mt-0.5">Control the "Our Instagram Aesthetic" gallery on the Home page.</p>
                </div>
                
                <button
                  onClick={() => {
                    setEditingInstaPost(null);
                    setInstaForm({ image: '', link: '', caption: '' });
                    setShowInstaForm(true);
                  }}
                  className="btn-green flex items-center space-x-2 py-2.5 px-6 text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Instagram Post</span>
                </button>
              </div>

              {/* Instagram Posts Grid */}
              {allInstaPosts.length === 0 ? (
                <div className="bg-white border border-brand-green/5 rounded-3xl p-12 text-center text-xs font-light text-brand-dark/50 select-none">
                  📸 No Instagram aesthetic posts loaded. Seed default posts or create a new entry!
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                  {allInstaPosts.map((post, idx) => (
                    <div key={idx} className="bg-white border border-brand-green/5 rounded-3xl shadow-premium p-4 flex flex-col justify-between space-y-4 animate-slide-up duration-300">
                      
                      {/* Image Preview & Link */}
                      <div className="aspect-square bg-brand-cream rounded-2xl overflow-hidden relative group border border-brand-green/5">
                        <img src={post.image} alt={post.caption} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-brand-green/10" />
                        <a 
                          href={post.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="absolute top-2 right-2 bg-white/95 hover:bg-white text-brand-green hover:text-brand-gold p-1.5 rounded-full shadow-md transition-colors cursor-pointer flex items-center justify-center"
                          title="View on Instagram"
                        >
                          <InstagramIcon className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      {/* Content details */}
                      <div className="space-y-1">
                        <p className="text-[11px] md:text-xs text-brand-dark/85 font-light line-clamp-3 leading-relaxed">
                          {post.caption}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center justify-between border-t border-brand-green/5 pt-3.5">
                        <span className="text-[8px] text-brand-dark/40 uppercase font-mono">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                        
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditInstaInit(post)}
                            className="p-2 border border-brand-green/5 hover:border-brand-gold hover:bg-brand-soft/20 text-brand-green rounded-full transition-all cursor-pointer inline-block"
                            aria-label="Edit Instagram post"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          
                          <button
                            onClick={() => handleDeleteInstaPost(post._id)}
                            className="p-2 border border-brand-green/5 hover:border-red-200 hover:bg-red-50 text-red-700 rounded-full transition-all cursor-pointer inline-block"
                            aria-label="Delete Instagram post"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}

              {/* CRUD CREATE / EDIT MODAL POPUP */}
              {showInstaForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 animate-fade-in">
                  
                  {/* Backdrop */}
                  <div 
                    onClick={() => { setShowInstaForm(false); setEditingInstaPost(null); }}
                    className="fixed inset-0 bg-brand-green/30 backdrop-blur-sm"
                  />

                  {/* Form Panel */}
                  <div className="relative w-full max-w-lg bg-brand-cream rounded-3xl p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[90vh] animate-slide-up duration-300">
                    
                    <button 
                      onClick={() => { setShowInstaForm(false); setEditingInstaPost(null); }}
                      className="absolute top-4 right-4 bg-white/80 hover:bg-white text-brand-green p-2 rounded-full shadow-md transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <h3 className="font-serif text-lg md:text-xl font-semibold border-b border-brand-green/5 pb-3 mb-6 uppercase tracking-wider text-brand-green">
                      {editingInstaPost ? `Edit Instagram Post` : `Add Aesthetic Instagram Post`}
                    </h3>

                    <form onSubmit={handleInstaSubmit} className="space-y-5">
                      
                      {/* Instagram Post Link */}
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Instagram Post Link</label>
                        <input 
                          type="url" 
                          placeholder="e.g. https://www.instagram.com/p/..." 
                          value={instaForm.link}
                          onChange={(e) => setInstaForm({ ...instaForm, link: e.target.value })}
                          className="input-field"
                          required
                        />
                      </div>

                      {/* Image Selection & URL Panel */}
                      <div className="space-y-2 border border-brand-green/5 p-4 rounded-2xl bg-white flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-24 h-24 bg-brand-cream rounded-xl overflow-hidden shadow-sm shrink-0 border border-brand-green/5 flex items-center justify-center text-brand-green/30 text-[10px] text-center p-2">
                          {instaForm.image ? (
                            <img src={instaForm.image} alt="Instagram preview" className="w-full h-full object-cover" />
                          ) : (
                            <span>No image selected</span>
                          )}
                        </div>
                        
                        <div className="flex-grow space-y-3 w-full">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60 block">Add Post Image File</label>
                            <input 
                              type="file" 
                              accept="image/*"
                              onChange={handleInstaImageFileChange}
                              className="text-xs text-brand-green/75 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:uppercase file:font-semibold file:bg-brand-soft/40 file:text-brand-green hover:file:bg-brand-soft/60 cursor-pointer"
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60 block">Or Paste Hosted Image URL</label>
                            <input 
                              type="text" 
                              placeholder="https://images.unsplash.com/photo..."
                              value={instaForm.image && !instaForm.image.startsWith('data:') ? instaForm.image : ''}
                              onChange={(e) => setInstaForm(prev => ({ ...prev, image: e.target.value }))}
                              className="input-field py-2"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Caption */}
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold tracking-wider text-brand-green/60">Caption</label>
                        <textarea 
                          rows="3"
                          placeholder="e.g. Dewy mornings with the nourishing Apricot Kernel Serum. 🍑✨" 
                          value={instaForm.caption}
                          onChange={(e) => setInstaForm({ ...instaForm, caption: e.target.value })}
                          className="input-field py-3.5"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={instaFormLoading}
                        className="btn-green text-xs font-semibold py-3 px-8 rounded-full mt-6 w-full sm:w-auto"
                      >
                        {instaFormLoading ? 'Saving post...' : editingInstaPost ? 'Save Post Edits' : 'Add Post to Feed'}
                      </button>

                    </form>

                  </div>
                </div>
              )}

            </div>
          )}

        </>
      )}

    </div>
  );
}
