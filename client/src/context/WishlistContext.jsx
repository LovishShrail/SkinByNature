/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    const storedWishlist = localStorage.getItem('sbn_wishlist');
    if (storedWishlist) {
      try {
        return JSON.parse(storedWishlist);
      } catch {
        localStorage.removeItem('sbn_wishlist');
      }
    }
    return [];
  });
  const { user } = useAuth();

  // Clear wishlist on logout
  useEffect(() => {
    if (!user) {
      setTimeout(() => {
        setWishlist([]);
      }, 0);
      localStorage.removeItem('sbn_wishlist');
    }
  }, [user]);

  const saveWishlist = (items) => {
    setWishlist(items);
    localStorage.setItem('sbn_wishlist', JSON.stringify(items));
  };

  const addToWishlist = (product) => {
    if (!wishlist.some(item => item._id === product._id)) {
      saveWishlist([...wishlist, product]);
    }
  };

  const removeFromWishlist = (productId) => {
    saveWishlist(wishlist.filter(item => item._id !== productId));
  };

  const toggleWishlist = (product) => {
    if (wishlist.some(item => item._id === product._id)) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some(item => item._id === productId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
