"use client";

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./clients";

export type SidebarChat = {
  id: string;
  title: string;

  archived: boolean;
  pinned: boolean;

  createdAt?: any;
  updatedAt?: any;
};

function chatsCol(uid: string) {
  return collection(db, "users", uid, "chats");
}
function chatDoc(uid: string, chatId: string) {
  return doc(db, "users", uid, "chats", chatId);
}

/**
 * Lista chats do usuário.
 * - pinned no topo
 * - depois ordena por updatedAt desc
 * - permite filtrar arquivados vs ativos
 */
export function listenSidebarChats(params: {
  uid: string;
  includeArchived?: boolean; // default false
  onChange: (chats: SidebarChat[]) => void;
}): Unsubscribe {
  const { uid, includeArchived = false, onChange } = params;

  // Query composta: archived == X, orderBy pinned desc, orderBy updatedAt desc
  // (você talvez precise criar índice no console se pedir)
  const q = query(
    chatsCol(uid),
    where("archived", "==", includeArchived),
    orderBy("pinned", "desc"),
    orderBy("updatedAt", "desc"),
  );

  return onSnapshot(q, (snap) => {
    const chats: SidebarChat[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as any),
    }));
    onChange(chats);
  });
}

export async function createSidebarChat(params: {
  uid: string;
  chatId: string;
  title: string;
}) {
  await setDoc(
    chatDoc(params.uid, params.chatId),
    {
      title: params.title,
      archived: false,
      pinned: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function renameSidebarChat(params: {
  uid: string;
  chatId: string;
  title: string;
}) {
  await updateDoc(chatDoc(params.uid, params.chatId), {
    title: params.title,
    updatedAt: serverTimestamp(),
  });
}

export async function setArchived(params: {
  uid: string;
  chatId: string;
  archived: boolean;
}) {
  await updateDoc(chatDoc(params.uid, params.chatId), {
    archived: params.archived,
    updatedAt: serverTimestamp(),
  });
}

export async function togglePinned(params: { uid: string; chatId: string }) {
  throw new Error(
    "Use setPinned(uid, chatId, pinned) no lugar de togglePinned.",
  );
}

export async function setPinned(params: {
  uid: string;
  chatId: string;
  pinned: boolean;
}) {
  await updateDoc(chatDoc(params.uid, params.chatId), {
    pinned: params.pinned,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteSidebarChat(params: {
  uid: string;
  chatId: string;
}) {
  await deleteDoc(chatDoc(params.uid, params.chatId));
}
