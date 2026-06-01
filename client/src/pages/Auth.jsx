import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, Phone } from 'lucide-react';

export default function Auth({ addToast }) {
  const { user, login, register, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const redirect = searchParams.get('redirect') || '/dashboard';

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate(redirect);
    }
  }, [user, redirect, navigate]);

  const [isLoginTab, setIsLoginTab] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLoginTab) {
        await login(formData.email, formData.password);
        if (addToast) addToast('Welcome back to Skin By Nature! 🌱✨', 'success');
      } else {
        await register(formData.name, formData.email, formData.password, formData.phone);
        if (addToast) addToast('Your botanical profile has been created successfully! 🌱💚', 'success');
      }
    } catch (err) {
      if (addToast) addToast(err.message || 'Authentication failed', 'error');
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-12 md:py-6 animate-fade-in text-brand-green">
      
      {/* Visual branding header */}
      <div className="text-center space-y-3 mb-8">
        {/* <img src="/Logo.svg" alt="Skin by Nature Logo" className="w-20 h-20 object-contain mx-auto" /> */}
        <span className="text-[12px] uppercase tracking-[0.25em] font-semibold text-brand-gold">The Glow Club</span>
        {/* <h1 className="font-serif text-3xl font-semibold">Skin By Nature Accounts</h1> */}
        <p className="text-xs text-brand-dark/65 font-light leading-relaxed">
          Create or access your botanical profile to save delivery addresses and view real-time shipping tracking.
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-3xl border border-brand-green/5 shadow-premium overflow-hidden p-6 space-y-6">
        
        {/* Tab triggers */}
        <div className="flex border-b border-brand-green/5 text-xs uppercase tracking-widest font-semibold text-brand-green/50">
          <button
            onClick={() => setIsLoginTab(true)}
            className={`flex-grow pb-3 text-center border-b-2 select-none cursor-pointer transition-all ${isLoginTab ? 'border-brand-gold text-brand-green font-bold' : 'border-transparent hover:text-brand-green'}`}
          >
            Log In
          </button>
          <button
            onClick={() => setIsLoginTab(false)}
            className={`flex-grow pb-3 text-center border-b-2 select-none cursor-pointer transition-all ${!isLoginTab ? 'border-brand-gold text-brand-green font-bold' : 'border-transparent hover:text-brand-green'}`}
          >
            Sign Up
          </button>
        </div>

        {/* Auth form */}
        <form onSubmit={handleFormSubmit} className="space-y-4">
          
          {/* Sign Up Fields */}
          {!isLoginTab && (
            <>
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    name="name"
                    placeholder="Zara Sen"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field pl-10"
                    required={!isLoginTab}
                  />
                  <User className="w-4 h-4 text-brand-green/30 absolute left-3.5 top-3.5 stroke-[1.5]" />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    name="phone"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="input-field pl-10"
                  />
                  <Phone className="w-4 h-4 text-brand-green/30 absolute left-3.5 top-3.5 stroke-[1.5]" />
                </div>
              </div>
            </>
          )}

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Email Address</label>
            <div className="relative">
              <input
                type="email"
                name="email"
                placeholder="zara@example.com"
                value={formData.email}
                onChange={handleInputChange}
                className="input-field pl-10"
                required
              />
              <Mail className="w-4 h-4 text-brand-green/30 absolute left-3.5 top-3.5 stroke-[1.5]" />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-wider text-brand-green/60">Password</label>
            <div className="relative">
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                className="input-field pl-10"
                required
              />
              <Lock className="w-4 h-4 text-brand-green/30 absolute left-3.5 top-3.5 stroke-[1.5]" />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-green w-full py-3.5 rounded-full font-semibold text-xs shadow-md mt-6"
          >
            {loading ? 'Processing...' : isLoginTab ? 'Access Your Account' : 'Register Profile'}
          </button>

        </form>

        {/* Demo credentials hint for users */}
        {/* {isLoginTab && (
          <div className="bg-brand-soft/20 p-4 rounded-2xl border border-brand-green/5 text-[10px] leading-relaxed space-y-1 select-none">
            <span className="font-semibold block text-brand-green uppercase tracking-wider">💡 Sandbox Demo Profiles:</span>
            <div className="text-brand-dark/70">
              <span className="font-medium block">Standard Member Profile:</span>
              <span>Email: <strong>zara@example.com</strong> | Password: <strong>password123</strong></span>
            </div>
            <div className="text-brand-dark/70 pt-1 border-t border-brand-green/5">
              <span className="font-medium block">Administrator Profile:</span>
              <span>Email: <strong>admin@skinbynature.com</strong> | Password: <strong>adminpassword123</strong></span>
            </div>
          </div>
        )} */}

      </div>

    </div>
  );
}
