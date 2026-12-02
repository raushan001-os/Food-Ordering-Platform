import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

const GUEST_CART_KEY = 'food_guest_cart';

const getGuestCart = () => {
  try {
    const saved = localStorage.getItem(GUEST_CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setCartItems(getGuestCart());
      return;
    }

    setCartLoading(true);
    try {
      // Sync any guest cart items into user's DB cart upon login
      const guestItems = getGuestCart();
      if (guestItems.length > 0) {
        for (const entry of guestItems) {
          if (entry.foodItem?._id) {
            try {
              await API.post('/cart', {
                foodItemId: entry.foodItem._id,
                quantity: entry.quantity,
              });
            } catch {
              // Skip unavailable or deleted items during guest sync
            }
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }

      const res = await API.get('/cart');
      setCartItems(res.data.items || []);
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, authLoading]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = async (foodItem, quantity = 1) => {
    if (!foodItem || !foodItem.isAvailable) {
      throw new Error('This item is currently unavailable');
    }

    if (!isAuthenticated) {
      const current = getGuestCart();
      const idx = current.findIndex((i) => i.foodItem._id === foodItem._id);
      if (idx > -1) {
        current[idx].quantity += quantity;
      } else {
        current.push({ foodItem, quantity });
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(current));
      setCartItems([...current]);
      return;
    }

    const res = await API.post('/cart', {
      foodItemId: foodItem._id,
      quantity,
    });
    setCartItems(res.data.items || []);
  };

  const updateQuantity = async (foodItemId, quantity) => {
    if (!isAuthenticated) {
      let current = getGuestCart();
      if (quantity <= 0) {
        current = current.filter((i) => i.foodItem._id !== foodItemId);
      } else {
        current = current.map((i) =>
          i.foodItem._id === foodItemId ? { ...i, quantity } : i
        );
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(current));
      setCartItems(current);
      return;
    }

    const res = await API.put(`/cart/${foodItemId}`, { quantity });
    setCartItems(res.data.items || []);
  };

  const removeFromCart = async (foodItemId) => {
    if (!isAuthenticated) {
      const current = getGuestCart().filter((i) => i.foodItem._id !== foodItemId);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(current));
      setCartItems(current);
      return;
    }

    const res = await API.delete(`/cart/${foodItemId}`);
    setCartItems(res.data.items || []);
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY);
      setCartItems([]);
      return;
    }

    await API.delete('/cart');
    setCartItems([]);
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce(
    (sum, item) => sum + (item.foodItem?.price || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        totalAmount,
        cartLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
