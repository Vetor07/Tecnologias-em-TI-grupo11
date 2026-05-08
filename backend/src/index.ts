import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";
import { defineString } from "firebase-functions/params";

admin.initializeApp();

const SMARTNEWS_N8N_SECRET = defineString("SMARTNEWS_N8N_SECRET");

type Payload = {
  secret: string;
  uid: string;
  chatId: string;
  assistantMessageId: string;
  status: "done" | "error";
  text: string;
  error?: { code?: string; message?: string; details?: unknown };
};

export const applyRunResult = onRequest(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "METHOD_NOT_ALLOWED" });
    return;
  }

  const expected = SMARTNEWS_N8N_SECRET.value();
  const body = (req.body ?? {}) as Partial<Payload>;

  if (!expected) {
    res.status(500).json({ ok: false, error: "MISSING_SERVER_SECRET" });
    return;
  }

  if (!body.secret || body.secret !== expected) {
    res.status(401).json({ ok: false, error: "UNAUTHORIZED" });
    return;
  }

  const { uid, chatId, assistantMessageId, status, text } = body;

  if (
    !uid ||
    !chatId ||
    !assistantMessageId ||
    !status ||
    typeof text !== "string"
  ) {
    res.status(400).json({ ok: false, error: "BAD_REQUEST" });
    return;
  }

  const msgRef = admin
    .firestore()
    .doc(`users/${uid}/chats/${chatId}/messages/${assistantMessageId}`);

  await msgRef.set(
    {
      role: "assistant",
      text,
      status,
      error:
        status === "error"
          ? (body.error ?? { message: "Erro desconhecido." })
          : null,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  await admin
    .firestore()
    .doc(`users/${uid}/chats/${chatId}`)
    .set(
      { updatedAt: admin.firestore.FieldValue.serverTimestamp() },
      { merge: true },
    );

  res.json({ ok: true });
});
