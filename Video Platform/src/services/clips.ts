import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

export const saveClipData = async (
  uid: string,
  name: string,
  description: string,
  startTime: number,
  endTime: number
) => {
  await addDoc(collection(db, "clips"), {
    uid,
    name,
    description,
    startTime,
    endTime,
    createdAt: Date.now(),
  });
};

export const getUserClips = async (
  uid: string
) => {
  const q = query(
    collection(db, "clips"),
    where("uid", "==", uid)
  );

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};