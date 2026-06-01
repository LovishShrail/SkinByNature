import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, MapPin, ShoppingBag, Plus, Trash2, Truck, Key, Copy } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Custom inline Instagram SVG Icon for absolute compatibility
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

export default function Dashboard({ addToast }) {
  const { user, logout, updateProfile, addAddress, deleteAddress } = useAuth();
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      if (addToast) addToast('Please log in or sign up to access your dashboard! 🌱', 'error');
      navigate('/login?redirect=/dashboard');
    }
  }, [user, navigate, addToast]);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');

  // Edit Profile States
  const [profileName, setProfileName] = useState(user ? user.name : '');
  const [profilePhone, setProfilePhone] = useState(user ? user.phone || '' : '');
  const [profilePass, setProfilePass] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  // Add Address States
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false
  });
  const [addrLoading, setAddrLoading] = useState(false);

  // Fetch User Orders
  useEffect(() => {
    if (!user) return;
    const fetchOrders = async () => {
      try {
        const response = await fetch(`${API_URL}/orders/myorders`, {
          headers: {
            'Authorization': `Bearer ${user.token}`
          }
        });
        const data = await response.json();
        if (data.success) {
          setOrders(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setOrdersLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const payload = { name: profileName, phone: profilePhone };
      if (profilePass) payload.password = profilePass;

      await updateProfile(payload);
      if (addToast) addToast('Profile updated successfully! 🌱', 'success');
      setProfilePass('');
    } catch (err) {
      if (addToast) addToast(err.message || 'Profile update failed', 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setAddrLoading(true);
    try {
      await addAddress(addressForm);
      if (addToast) addToast('Address added to your profile! 📍', 'success');
      setShowAddressForm(false);
      setAddressForm({ street: '', city: '', state: '', pincode: '', isDefault: false });
    } catch (err) {
      if (addToast) addToast(err.message || 'Address save failed', 'error');
    } finally {
      setAddrLoading(false);
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      await deleteAddress(addrId);
      if (addToast) addToast('Address deleted.', 'success');
    } catch (err) {
      if (addToast) addToast(err.message || 'Address deletion failed', 'error');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-8 animate-fade-in text-brand-green">
      
      {/* Header Info */}
      <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 md:p-8 flex flex-col md:flex-row items-center md:justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-brand-cream rounded-full flex items-center justify-center text-brand-green font-serif font-bold text-xl select-none shadow">
            {user.name[0]}
          </div>
          <div>
            <h1 className="font-serif text-2xl font-semibold leading-tight">{user.name}</h1>
            <span className="text-xs text-brand-dark/50 font-light">{user.email}</span>
          </div>
        </div>

        <button 
          onClick={() => { navigate('/'); setTimeout(() => { logout(); addToast('Logged out successfully. 🌿', 'success'); }, 50); }}
          className="btn-outline flex items-center space-x-2 py-2.5 px-6 text-xs text-red-700 border-red-200 hover:bg-red-50 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Navigation Sidebar Left */}
        <aside className="md:col-span-3 space-y-6">
          <div className="bg-white border border-brand-green/5 p-6 rounded-3xl shadow-premium space-y-2">
            {[
              { tab: 'orders', label: 'My Orders', icon: ShoppingBag },
              { tab: 'addresses', label: 'Saved Addresses', icon: MapPin },
              { tab: 'profile', label: 'Profile Settings', icon: User }
            ].map((nav, i) => {
              const IconC = nav.icon;
              return (
                <button
                  key={i}
                  onClick={() => setActiveTab(nav.tab)}
                  className={`w-full flex items-center space-x-3 text-left text-xs py-3 px-4 rounded-xl transition-all select-none cursor-pointer ${activeTab === nav.tab ? 'bg-brand-green text-brand-cream font-bold' : 'text-brand-green hover:bg-brand-soft/30'}`}
                >
                  <IconC className="w-4 h-4 stroke-[1.5]" />
                  <span>{nav.label}</span>
                </button>
              );
            })}
          </div>

          {/* Customer Care Support Card */}
          <div className="bg-brand-cream/50 border border-brand-green/5 p-5 rounded-3xl shadow-sm text-center space-y-3.5">
            <span className="text-[9px] uppercase tracking-wider text-brand-gold font-bold">Personal Support</span>
            <div className="text-brand-green mx-auto w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
              <InstagramIcon className="w-5 h-5 text-brand-gold stroke-[1.5] animate-pulse-subtle" />
            </div>
            <div className="space-y-1">
              <span className="font-serif text-sm font-semibold block leading-tight">Direct DM Help</span>
              <span className="text-[10px] text-brand-dark/65 font-light leading-relaxed block">
                Have order questions or need skincare advice? Speak directly with our botanical masters.
              </span>
            </div>
            <a 
              href="https://www.instagram.com/skinbynature.in/" 
              target="_blank" 
              rel="noreferrer" 
              className="btn-green text-[10px] py-2 px-4 rounded-full font-semibold block text-center shadow hover:shadow-md active:scale-95 transition-transform cursor-pointer"
            >
              Message Us on DM
            </a>
          </div>
        </aside>

        {/* Panel Right */}
        <main className="md:col-span-9">

          {/* 1. MY ORDERS PANEL */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-semibold tracking-wider mb-2">Order History & Tracking</h2>
              
              {ordersLoading ? (
                <div className="space-y-4">
                  {[1, 2].map(i => (
                    <div key={i} className="h-40 bg-white rounded-3xl skeleton border border-brand-green/5" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 border border-brand-green/5 shadow-premium text-center space-y-4 select-none">
                  <ShoppingBag className="w-10 h-10 text-brand-green/30 mx-auto stroke-[1.2]" />
                  <h3 className="font-serif text-base font-semibold">No orders recorded</h3>
                  <p className="text-xs text-brand-dark/65 font-light">You haven't placed any orders with this profile yet.</p>
                  <button onClick={() => navigate('/shop')} className="btn-green text-xs font-semibold">Shop Collection</button>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order, i) => (
                    <div key={i} className="bg-white rounded-3xl border border-brand-green/5 shadow-premium p-6 space-y-6">
                      
                      {/* Order info details */}
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-brand-green/5 pb-4 text-xs font-light text-brand-dark/70">
                        <div className="space-y-1">
                          <span className="flex items-center font-semibold text-brand-green font-mono text-[11px]">
                            <span>ID: #{order._id}</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(order._id);
                                if (addToast) addToast('Order Reference ID copied! 📋', 'success');
                              }}
                              className="ml-1.5 text-brand-green/50 hover:text-brand-green transition-colors cursor-pointer p-0.5 active:scale-95"
                              title="Copy Order ID"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </span>
                          <span>Placed on: {new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="sm:text-right space-y-1">
                          <span>Payment Status: <strong className={`font-semibold ${order.paymentStatus === 'Paid' ? 'text-brand-green' : 'text-amber-700'}`}>{order.paymentStatus}</strong> ({order.paymentMethod})</span>
                          <span className="block text-brand-green font-serif font-bold text-sm">Total Paid: ₹{order.totalPrice}</span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-3">
                        {order.products.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <div className="flex space-x-3 items-center">
                              <div className="w-8 h-10 bg-brand-cream rounded-lg overflow-hidden shrink-0">
                                <img src={item.product ? item.product.images[0] : 'https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600'} alt="" className="w-full h-full object-cover" />
                              </div>
                              <span className="font-semibold text-brand-green">{item.product ? item.product.name : `Product Reference`}</span>
                              <span className="text-brand-dark/50">× {item.quantity}</span>
                            </div>
                            <span className="font-medium font-serif">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Timeline status tracker */}
                      <div className="pt-4 border-t border-brand-green/5 space-y-4">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60 block">Real-time Shipping Timeline</span>
                        
                        <div className="grid grid-cols-4 relative pt-2">
                          <div className="absolute top-5 left-1/8 right-1/8 h-0.5 bg-brand-green/10 z-0">
                            <div 
                              className="h-full bg-brand-gold transition-all duration-1000" 
                              style={{ 
                                width: order.orderStatus === 'Pending' ? '0%' : 
                                       order.orderStatus === 'Processing' ? '33%' : 
                                       order.orderStatus === 'Shipped' ? '66%' : '100%' 
                              }} 
                            />
                          </div>

                          {['Pending', 'Processing', 'Shipped', 'Delivered'].map((step, idx) => {
                            const states = ['Pending', 'Processing', 'Packed', 'Shipped', 'Delivered'];
                            const currentS = order.orderStatus === 'Packed' ? 'Processing' : order.orderStatus;
                            const isActive = states.indexOf(step) <= states.indexOf(currentS);

                            return (
                              <div key={idx} className="flex flex-col items-center space-y-1.5 z-10 text-center select-none">
                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-all ${isActive ? 'bg-brand-green text-brand-cream border-brand-green' : 'bg-white text-brand-green/30 border-brand-green/10'}`}>
                                  {isActive ? '✓' : idx + 1}
                                </div>
                                <span className={`text-[9px] uppercase font-bold tracking-wider ${isActive ? 'text-brand-green' : 'text-brand-green/30'}`}>
                                  {step === 'Pending' ? 'Ordered' : step === 'Processing' ? 'Prepped' : step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Detailed Track Order Button */}
                      <div className="pt-4 border-t border-brand-green/5 flex justify-end">
                        <button
                          onClick={() => navigate(`/track-order?orderId=${order._id}`)}
                          className="btn-outline flex items-center space-x-1.5 py-1.5 px-4 text-[10px] uppercase font-bold tracking-wider cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Detailed Tracking Status</span>
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* 2. SAVED ADDRESSES PANEL */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-2">
                <h2 className="font-serif text-xl font-semibold tracking-wider">Address Book</h2>
                <button 
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="btn-green flex items-center space-x-2 py-2 px-4 text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Address</span>
                </button>
              </div>

              {/* Add address Form */}
              {showAddressForm && (
                <form onSubmit={handleAddressSubmit} className="bg-white border border-brand-green/10 p-6 rounded-3xl shadow-premium space-y-4 animate-slide-up">
                  <h3 className="font-serif text-sm font-semibold uppercase tracking-wider text-brand-gold">New Address Details</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Street Address</label>
                      <input 
                        type="text" 
                        placeholder="Flat/House No, Area, Street Name"
                        value={addressForm.street}
                        onChange={(e) => setAddressForm({...addressForm, street: e.target.value})}
                        className="input-field"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">City</label>
                      <input 
                        type="text" 
                        placeholder="Bangalore"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({...addressForm, city: e.target.value})}
                        className="input-field"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">State</label>
                      <input 
                        type="text" 
                        placeholder="Karnataka"
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({...addressForm, state: e.target.value})}
                        className="input-field"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Pincode</label>
                      <input 
                        type="text" 
                        placeholder="560038"
                        value={addressForm.pincode}
                        onChange={(e) => setAddressForm({...addressForm, pincode: e.target.value})}
                        className="input-field"
                        required
                      />
                    </div>
                    <div className="flex items-center space-x-3.5 pt-4">
                      <input 
                        type="checkbox" 
                        id="isDefault"
                        checked={addressForm.isDefault}
                        onChange={(e) => setAddressForm({...addressForm, isDefault: e.target.checked})}
                        className="w-4 h-4 accent-brand-green"
                      />
                      <label htmlFor="isDefault" className="text-xs text-brand-dark/70 font-light select-none">Set as default delivery address</label>
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button 
                      type="submit" 
                      disabled={addrLoading}
                      className="btn-green text-xs font-semibold py-2 px-6 rounded-full"
                    >
                      {addrLoading ? 'Saving...' : 'Save Address'}
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setShowAddressForm(false)}
                      className="btn-outline py-2 px-6 rounded-full text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Address card list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user.addresses && user.addresses.length > 0 ? (
                  user.addresses.map((addr, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-2xl border border-brand-green/5 shadow-sm space-y-3 relative">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-brand-gold stroke-[1.5]" />
                        <span className="text-xs font-semibold text-brand-green uppercase tracking-wider">Address #{idx+1}</span>
                        {addr.isDefault && (
                          <span className="text-[9px] uppercase font-bold tracking-wider text-brand-green bg-brand-soft/40 px-2 py-0.5 rounded-full">Default</span>
                        )}
                      </div>

                      <p className="text-xs text-brand-dark/80 font-light leading-relaxed">
                        {addr.street}, <br />
                        {addr.city}, {addr.state} — {addr.pincode}
                      </p>

                      <button
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="absolute top-4 right-4 text-brand-dark/30 hover:text-red-700 p-1.5 border border-transparent hover:border-red-50 hover:bg-red-50 rounded-full transition-all cursor-pointer"
                        aria-label="Delete Address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="sm:col-span-2 bg-white rounded-3xl p-8 border border-brand-green/5 shadow-premium text-center text-xs text-brand-dark/50 font-light select-none">
                    No shipping addresses saved yet. Use the button above to add one!
                  </div>
                )}
              </div>

            </div>
          )}

          {/* 3. PROFILE SETTINGS PANEL */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-semibold tracking-wider mb-2">Edit Account Profile</h2>
              
              <form onSubmit={handleProfileSubmit} className="bg-white border border-brand-green/5 p-6 rounded-3xl shadow-premium space-y-4">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Full Name</label>
                    <input 
                      type="text" 
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Phone Number</label>
                    <input 
                      type="tel" 
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="input-field"
                    />
                  </div>

                  {/* Update password */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Change Password (leave blank if keeping current)</label>
                    <div className="relative">
                      <input 
                        type="password" 
                        placeholder="••••••••"
                        value={profilePass}
                        onChange={(e) => setProfilePass(e.target.value)}
                        className="input-field pl-10"
                      />
                      <Key className="w-4 h-4 text-brand-green/30 absolute left-3.5 top-3.5 stroke-[1.5]" />
                    </div>
                  </div>

                </div>

                <button 
                  type="submit" 
                  disabled={profileLoading}
                  className="btn-green text-xs font-semibold py-2.5 px-6 rounded-full mt-2"
                >
                  {profileLoading ? 'Updating...' : 'Save Profile Changes'}
                </button>

              </form>
            </div>
          )}

        </main>

      </div>

    </div>
  );
}
