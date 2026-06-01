/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('sbn_user');
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch {
        localStorage.removeItem('sbn_user');
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Verify token validity with the server in the background if logged in
  useEffect(() => {
    if (user) {
      fetch(`${API_URL}/auth/profile`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (!data.success) {
          console.warn('Stale session or user cleared from DB. Auto-logging out...');
          setUser(null);
          localStorage.removeItem('sbn_user');
        }
      })
      .catch(err => {
        console.error('Session validation failed:', err);
      });
    }
    const t = setTimeout(() => {
      setLoading(false);
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Invalid email or password');
      }
      setUser(data.data);
      localStorage.setItem('sbn_user', JSON.stringify(data.data));
      setLoading(false);
      return data.data;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Register handler
  const register = async (name, email, password, phone) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone }),
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Registration failed');
      }
      setUser(data.data);
      localStorage.setItem('sbn_user', JSON.stringify(data.data));
      setLoading(false);
      return data.data;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    localStorage.removeItem('sbn_user');
  };

  // Update profile handler
  const updateProfile = async (profileData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify(profileData),
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Profile update failed');
      }
      const updatedUser = { ...user, ...data.data };
      setUser(updatedUser);
      localStorage.setItem('sbn_user', JSON.stringify(updatedUser));
      setLoading(false);
      return updatedUser;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Add shipping address
  const addAddress = async (addressData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify(addressData),
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Address save failed');
      }
      const updatedUser = { ...user, addresses: data.data };
      setUser(updatedUser);
      localStorage.setItem('sbn_user', JSON.stringify(updatedUser));
      setLoading(false);
      return data.data;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Delete shipping address
  const deleteAddress = async (addressId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/addresses/${addressId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Address deletion failed');
      }
      const updatedUser = { ...user, addresses: data.data };
      setUser(updatedUser);
      localStorage.setItem('sbn_user', JSON.stringify(updatedUser));
      setLoading(false);
      return data.data;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, updateProfile, addAddress, deleteAddress }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
