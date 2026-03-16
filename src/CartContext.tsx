import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product } from './types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, weight: string) => void;
  removeFromCart: (productId: number, weight: string) => void;
  updateQuantity: (productId: number, weight: string, delta: number) => void;
  clearCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('annapurna_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('annapurna_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product, weight: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && item.selectedWeight === weight);
      if (existing) {
        return prev.map(item => 
          (item.id === product.id && item.selectedWeight === weight)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, selectedWeight: weight, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number, weight: string) => {
    setCart(prev => prev.filter(item => !(item.id === productId && item.selectedWeight === weight)));
  };

  const updateQuantity = (productId: number, weight: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId && item.selectedWeight === weight) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
