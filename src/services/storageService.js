import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../firebase/config';

export const uploadProductImage = async (file, productId) => {
  const path = `products/${productId}/${Date.now()}-${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { url, path };
};

export const uploadMultipleImages = async (files, productId) => {
  const uploads = await Promise.all(
    Array.from(files).map((file) => uploadProductImage(file, productId))
  );
  return uploads;
};

export const deleteImageByPath = async (path) => {
  try {
    await deleteObject(ref(storage, path));
  } catch (err) {
    console.error('Failed to delete image:', err);
  }
};
