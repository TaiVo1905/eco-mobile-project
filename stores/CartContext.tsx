import React, { createContext, useState, useContext, useEffect } from 'react';
import { CartItem, Product } from '../constants/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  totalAmount: number;
}

const defaultCartContext: CartContextType = {
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  totalAmount: 0,
};

const CartContext = createContext<CartContextType>(defaultCartContext);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]); 

  useEffect(() => {
    AsyncStorage.getItem('myCart').then(data => {
      if(data) {
          try {
              const parsedCart = JSON.parse(data);
              if (Array.isArray(parsedCart)) {
                  setCart(parsedCart);
              }
          } catch (e) {
              console.error("Lỗi parse giỏ hàng:", e);
          }
      }
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('myCart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const currentCart = prev || []; 
      const existing = currentCart.find(item => item.id === product.id);
      if (existing) {
        return currentCart.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...currentCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => (prev || []).filter(item => item.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if(quantity < 1) return;
    setCart(prev => (prev || []).map(item => item.id === id ? { ...item, quantity } : item));
  };

  const clearCart = () => setCart([]);

  const totalAmount = (cart || []).reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ cart: cart || [], addToCart, removeFromCart, updateQuantity, clearCart, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);