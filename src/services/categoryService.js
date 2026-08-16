import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { COLLECTIONS } from '../utils/constants';

const categoriesRef = collection(db, COLLECTIONS.CATEGORIES);

export const getAllCategories = async () => {
  const snap = await getDocs(query(categoriesRef, orderBy('name', 'asc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const createCategory = async (data) => {
  const docRef = await addDoc(categoriesRef, {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateCategory = async (id, data) => {
  await updateDoc(doc(db, COLLECTIONS.CATEGORIES, id), data);
};

export const deleteCategory = async (id) => {
  await deleteDoc(doc(db, COLLECTIONS.CATEGORIES, id));
};
