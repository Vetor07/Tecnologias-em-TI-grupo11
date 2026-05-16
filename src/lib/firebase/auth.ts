"use client";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User,
} from "firebase/auth";

import { auth } from "./clients";

export async function registerWithEmail({
  name,
  email,
  password,
}: {
  name?: string;
  email: string;
  password: string;
}) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);

  if (name) {
    await updateProfile(cred.user, {
      displayName: name,
    });
  }

  return cred.user;
}

export async function loginWithEmail(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);

  return cred.user;
}

export async function logout() {
  try {
    await signOut(auth);

    return {
      success: true,
      message: "Logout realizado com sucesso.",
    };
  } catch (error: any) {
    console.error("Erro ao deslogar:", error);

    return {
      success: false,
      message: error?.message || "Erro ao realizar logout.",
    };
  }
}

export function onUserChanged(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export { auth };
