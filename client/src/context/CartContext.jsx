/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useContext } from 'react';

const CartContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const storedCart = localStorage.getItem('sbn_cart');
    if (storedCart) {
      try {
        return JSON.parse(storedCart);
      } catch {
        localStorage.removeItem('sbn_cart');
      }
    }
    return [];
  });
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState(null);
  const [couponSuccess, setCouponSuccess] = useState(null);

  // Sync cart to local storage
  const saveCart = (items) => {
    setCartItems(items);
    localStorage.setItem('sbn_cart', JSON.stringify(items));
  };

  // Add item to cart
  const addToCart = (product, quantity = 1) => {
    const existingItem = cartItems.find((item) => item.product._id === product._id);
    let newItems;

    if (existingItem) {
      newItems = cartItems.map((item) =>
        item.product._id === product._id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      newItems = [...cartItems, { product, quantity }];
    }
    
    saveCart(newItems);
  };

  // Update item quantity
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const newItems = cartItems.map((item) =>
      item.product._id === productId ? { ...item, quantity } : item
    );
    saveCart(newItems);
  };

  // Remove item from cart
  const removeFromCart = (productId) => {
    const newItems = cartItems.filter((item) => item.product._id !== productId);
    saveCart(newItems);
  };

  // Clear cart entirely
  const clearCart = () => {
    saveCart([]);
    setCoupon(null);
    setCouponSuccess(null);
    setCouponError(null);
  };

  // Apply discount coupon
  const applyCoupon = async (code) => {
    setCouponError(null);
    setCouponSuccess(null);
    try {
      const response = await fetch(`${API_URL}/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Invalid coupon');
      }

      setCoupon(data.data);
      setCouponSuccess(data.message);
      return data.data;
    } catch (err) {
      setCouponError(err.message);
      setCoupon(null);
      throw err;
    }
  };

  // Remove coupon
  const removeCoupon = () => {
    setCoupon(null);
    setCouponSuccess(null);
    setCouponError(null);
  };

  // Compute pricing totals
  const getCartSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  };

  const getDiscountAmount = () => {
    const subtotal = getCartSubtotal();
    if (!coupon) return 0;
    if (coupon.discountPercentage) {
      return Math.round(subtotal * (coupon.discountPercentage / 100));
    }
    if (coupon.discountAmount) {
      return Math.min(coupon.discountAmount, subtotal);
    }
    return 0;
  };

  const getCartTotal = () => {
    const subtotal = getCartSubtotal();
    const discount = getDiscountAmount();
    // Add simple premium delivery charge if subtotal under ₹700
    const shipping = subtotal >= 700 || subtotal === 0 ? 0 : 79;
    return Math.max(0, subtotal - discount + shipping);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        coupon,
        couponError,
        couponSuccess,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        getCartSubtotal,
        getDiscountAmount,
        getCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
