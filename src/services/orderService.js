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
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { COLLECTIONS, ORDER_STATUS } from '../utils/constants';

const ordersRef = collection(db, COLLECTIONS.ORDERS);

export const createOrder = async (orderData) => {
  const docRef = await addDoc(ordersRef, {
    ...orderData,
    status: ORDER_STATUS.PENDING,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const getUserOrders = async (userId) => {
  const snap = await getDocs(
    query(ordersRef, where('userId', '==', userId), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getAllOrders = async () => {
  const snap = await getDocs(query(ordersRef, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getOrderById = async (id) => {
  const snap = await getDoc(doc(db, COLLECTIONS.ORDERS, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
};

export const updateOrderStatus = async (id, status) => {
  await updateDoc(doc(db, COLLECTIONS.ORDERS, id), {
    status,
    updatedAt: serverTimestamp(),
  });
};

export const deleteOrder = async (id) => {
  await deleteDoc(doc(db, COLLECTIONS.ORDERS, id));
};
