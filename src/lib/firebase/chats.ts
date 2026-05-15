"use client";

import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  setDoc,
  query,
  orderBy,
  onSnapshot,
  type Unsubscribe,
  updateDoc,
} from "firebase/firestore";
import { db } from "./clients";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  status?: "pending" | "done" | "error";
  error?: { code?: string; message?: string; details?: any } | null;
  createdAt?: any;
};

function chatDocRef(uid: string, chatId: string) {
  return doc(db, "users", uid, "chats", chatId);
}
function messagesColRef(uid: string, chatId: string) {
  return collection(db, "users", uid, "chats", chatId, "messages");
}
function messageDocRef(uid: string, chatId: string, messageId: string) {
  return doc(db, "users", uid, "chats", chatId, "messages", messageId);
}

export async function ensureChat(uid: string, chatId: string, title?: string) {
  await setDoc(
    chatDocRef(uid, chatId),
    {
      chatId,
      title: title || "Meu chat",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      archived: false,
      pinned: false,
    },
    { merge: true },
  );
}

export async function sendMessage(params: {
  uid: string;
  chatId: string;
  text: string;
  role?: "user" | "assistant";
}) {
  const { uid, chatId, text } = params;
  const role = params.role ?? "user";

  await ensureChat(uid, chatId);

  await addDoc(messagesColRef(uid, chatId), {
    role,
    text,
    status: "done",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await setDoc(
    chatDocRef(uid, chatId),
    { updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function createAssistantPlaceholder(params: {
  uid: string;
  chatId: string;
}) {
  const { uid, chatId } = params;
  await ensureChat(uid, chatId);

  const ref = await addDoc(messagesColRef(uid, chatId), {
    role: "assistant",
    text: "Gerando resumo...",
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await setDoc(
    chatDocRef(uid, chatId),
    { updatedAt: serverTimestamp() },
    { merge: true },
  );
  return ref.id;
}

export async function markAssistantError(params: {
  uid: string;
  chatId: string;
  assistantMessageId: string;
  message: string;
  details?: any;
}) {
  const { uid, chatId, assistantMessageId, message, details } = params;
  await updateDoc(messageDocRef(uid, chatId, assistantMessageId), {
    text: message,
    status: "error",
    error: { code: "N8N_CALL_FAILED", message, details: details ?? null },
    updatedAt: serverTimestamp(),
  });
}

export function listenChatMessages(params: {
  uid: string;
  chatId: string;
  onChange: (messages: ChatMessage[]) => void;
}): Unsubscribe {
  const { uid, chatId, onChange } = params;
  const q = query(messagesColRef(uid, chatId), orderBy("createdAt", "asc"));

  return onSnapshot(q, (snap) => {
    const msgs: ChatMessage[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as any),
    }));
    onChange(msgs);
  });
}
