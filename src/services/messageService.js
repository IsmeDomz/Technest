import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { COLLECTIONS } from '../utils/constants';

const messagesRef = collection(db, COLLECTIONS.MESSAGES);

export const sendMessage = async ({ name, email, subject, message }) => {
  await addDoc(messagesRef, {
    name,
    email,
    subject,
    message,
    read: false,
    createdAt: serverTimestamp(),
  });
};

export const getAllMessages = async () => {
  const snap = await getDocs(query(messagesRef, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};
