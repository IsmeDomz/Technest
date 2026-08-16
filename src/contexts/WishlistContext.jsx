import { createContext, useContext, useEffect, useState } from 'react';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { COLLECTIONS } from '../utils/constants';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within a WishlistProvider');
  return ctx;
};

export function WishlistProvider({ children }) {
  const { currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!currentUser) {
        setItems([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, COLLECTIONS.WISHLIST, currentUser.uid));
        setItems(snap.exists() ? snap.data().items || [] : []);
      } catch (err) {
        console.error('Failed to load wishlist:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser]);

  const persist = async (newItems) => {
    if (!currentUser) return;
    try {
      await setDoc(doc(db, COLLECTIONS.WISHLIST, currentUser.uid), {
        items: newItems,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Failed to save wishlist:', err);
    }
  };

  const isInWishlist = (productId) => items.some((i) => i.productId === productId);

  const toggleWishlist = (product) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.productId === product.id);
      const updated = exists
        ? prev.filter((i) => i.productId !== product.id)
        : [
            ...prev,
            {
              productId: product.id,
              name: product.name,
              price: product.price,
              image: product.images?.[0] || product.image || '',
            },
          ];
      persist(updated);
      return updated;
    });
  };

  const removeFromWishlist = (productId) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.productId !== productId);
      persist(updated);
      return updated;
    });
  };

  const value = { items, loading, isInWishlist, toggleWishlist, removeFromWishlist };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
