import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { COLLECTIONS } from '../utils/constants';

const usersRef = collection(db, COLLECTIONS.USERS);

export const getAllUsers = async () => {
  const snap = await getDocs(query(usersRef, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getUserById = async (id) => {
  const snap = await getDoc(doc(db, COLLECTIONS.USERS, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
};

export const updateUserProfile = async (id, data) => {
  await updateDoc(doc(db, COLLECTIONS.USERS, id), data);
};

export const updateUserRole = async (id, role) => {
  await updateDoc(doc(db, COLLECTIONS.USERS, id), { role });
};

// Note: this only removes the Firestore profile document. Deleting the
// actual Firebase Auth account requires the Admin SDK (a backend/Cloud
// Function), which is outside the scope of this client-only app.
export const deleteUserProfile = async (id) => {
  await deleteDoc(doc(db, COLLECTIONS.USERS, id));
};
