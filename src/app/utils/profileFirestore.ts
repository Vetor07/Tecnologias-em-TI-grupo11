"use client";

import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../lib/firebase/clients";

export type BasicProfile = {
  firstName: string;
  lastName: string;
  interests: string[];
};

export type UserDoc = {
  uid: string;
  email?: string | null;

  profileCreated: boolean;
  profile?: BasicProfile;

  createdAt?: any;
  updatedAt?: any;
};

export async function getUserDoc(uid: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as UserDoc) : null;
}

export async function isFirestoreProfileCreated(uid: string): Promise<boolean> {
  const user = await getUserDoc(uid);
  return !!user?.profileCreated;
}

export async function saveUserProfileToFirestore(params: {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  profile: BasicProfile;
}) {
  const { uid, email, profile } = params;
  const ref = doc(db, "users", uid);

  // cria/mescla o documento e marca como completo
  await setDoc(
    ref,
    {
      uid,
      email: email ?? null,
      profileCreated: true,
      profile,

      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true },
  );
}
