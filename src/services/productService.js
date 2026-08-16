import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit as fbLimit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { COLLECTIONS } from '../utils/constants';

const productsRef = collection(db, COLLECTIONS.PRODUCTS);

export const getAllProducts = async () => {
  const snap = await getDocs(query(productsRef, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getProductById = async (id) => {
  const snap = await getDoc(doc(db, COLLECTIONS.PRODUCTS, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
};

export const getFeaturedProducts = async (count = 8) => {
  const snap = await getDocs(
    query(productsRef, where('featured', '==', true), fbLimit(count))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getLatestProducts = async (count = 8) => {
  const snap = await getDocs(
    query(productsRef, orderBy('createdAt', 'desc'), fbLimit(count))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getRelatedProducts = async (category, excludeId, count = 4) => {
  const snap = await getDocs(
    query(productsRef, where('category', '==', category), fbLimit(count + 1))
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((p) => p.id !== excludeId)
    .slice(0, count);
};

export const createProduct = async (data) => {
  const docRef = await addDoc(productsRef, {
    ...data,
    rating: data.rating ?? 0,
    reviewCount: data.reviewCount ?? 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateProduct = async (id, data) => {
  await updateDoc(doc(db, COLLECTIONS.PRODUCTS, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteProduct = async (id) => {
  await deleteDoc(doc(db, COLLECTIONS.PRODUCTS, id));
};

export const updateProductStock = async (id, stock) => {
  await updateDoc(doc(db, COLLECTIONS.PRODUCTS, id), {
    stock,
    updatedAt: serverTimestamp(),
  });
};
