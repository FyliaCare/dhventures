import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient } from '@/lib/api-client';

interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  sku: string;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  totalPrice: number;
  addItem: (item: Omit<CartItem, 'id'>) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const cart = await apiClient.get<CartItem[]>('/api/v1/cart');
        setItems(cart);
      } else {
        const localCart = localStorage.getItem('cart');
        if (localCart) {
          setItems(JSON.parse(localCart));
        }
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
    }
  };

  const saveCart = (cartItems: CartItem[]) => {
    const token = localStorage.getItem('token');
    if (!token) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
    }
  };

  const addItem = async (item: Omit<CartItem, 'id'>) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const updatedCart = await apiClient.post<CartItem[]>('/api/v1/cart/items', item);
        setItems(updatedCart);
      } else {
        const existingItem = items.find(
          i => i.productId === item.productId && i.variantId === item.variantId
        );
        if (existingItem) {
          const updated = items.map(i =>
            i.id === existingItem.id ? { ...i, quantity: i.quantity + item.quantity } : i
          );
          setItems(updated);
          saveCart(updated);
        } else {
          const newItem = { ...item, id: Date.now().toString() };
          const updated = [...items, newItem];
          setItems(updated);
          saveCart(updated);
        }
      }
    } catch (error) {
      console.error('Failed to add item:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const updatedCart = await apiClient.patch<CartItem[]>(`/api/v1/cart/items/${itemId}`, {
          quantity,
        });
        setItems(updatedCart);
      } else {
        const updated = items.map(i => (i.id === itemId ? { ...i, quantity } : i));
        setItems(updated);
        saveCart(updated);
      }
    } catch (error) {
      console.error('Failed to update quantity:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const updatedCart = await apiClient.delete<CartItem[]>(`/api/v1/cart/items/${itemId}`);
        setItems(updatedCart);
      } else {
        const updated = items.filter(i => i.id !== itemId);
        setItems(updated);
        saveCart(updated);
      }
    } catch (error) {
      console.error('Failed to remove item:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await apiClient.delete('/api/v1/cart');
      } else {
        localStorage.removeItem('cart');
      }
      setItems([]);
    } catch (error) {
      console.error('Failed to clear cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totalPrice,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
