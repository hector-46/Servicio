import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

export const saveVideoData = async (
  uid: string,
  name: string,
  size: number,
  url: string
) => {
  await addDoc(collection(db, "videos"), {
    uid,
    name,
    size,
    url,
    createdAt: Date.now(),
  });
};

export const getUserVideos = async (
  uid: string
) => {
  const q = query(
    collection(db, "videos"),
    where("uid", "==", uid)
  );

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

export const deleteVideo = async (
  videoId: string
) => {
  await deleteDoc(doc(db, "videos", videoId));
};