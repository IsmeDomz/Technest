import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { COLLECTIONS } from '../utils/constants';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
};

const GUEST_CART_KEY = 'technest_guest_cart';

const readGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export function CartProvider({ children }) {
  const { currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load cart: from Firestore if logged in, else localStorage
  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      if (currentUser) {
        try {
          const snap = await getDoc(doc(db, COLLECTIONS.CART, currentUser.uid));
          setItems(snap.exists() ? snap.data().items || [] : []);
        } catch (err) {
          console.error('Failed to load cart:', err);
          setItems([]);
        }
      } else {
        setItems(readGuestCart());
      }
      setLoading(false);
    };
    loadCart();
  }, [currentUser]);

  // Persist cart whenever it changes
  const persist = useCallback(
    async (newItems) => {
      if (currentUser) {
        try {
          await setDoc(doc(db, COLLECTIONS.CART, currentUser.uid), {
            items: newItems,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.error('Failed to save cart:', err);
        }
      } else {
        writeGuestCart(newItems);
      }
    },
    [currentUser]
  );

  const addToCart = (product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      let updated;
      if (existing) {
        updated = prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock ?? 99) }
            : i
        );
      } else {
        updated = [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.images?.[0] || product.image || '',
            quantity,
            stock: product.stock ?? 99,
          },
        ];
      }
      persist(updated);
      return updated;
    });
  };

  const increaseQuantity = (productId) => {
    setItems((prev) => {
      const updated = prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(i.quantity + 1, i.stock ?? 99) }
          : i
      );
      persist(updated);
      return updated;
    });
  };

  const decreaseQuantity = (productId) => {
    setItems((prev) => {
      const updated = prev
        .map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0);
      persist(updated);
      return updated;
    });
  };

  const removeFromCart = (productId) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.productId !== productId);
      persist(updated);
      return updated;
    });
  };

  const clearCart = () => {
    setItems([]);
    persist([]);
  };

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  const value = {
    items,
    loading,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    totalItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
