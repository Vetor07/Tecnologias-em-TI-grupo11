import { NextRequest, NextResponse } from "next/server";
import * as admin from "firebase-admin";

type Payload = {
  secret: string;
  uid: string;
  chatId: string;
  assistantMessageId: string;
  status: "done" | "error";
  text: string;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

let adminInitialized = false;

function initAdmin() {
  if (adminInitialized) return;
  if (admin.apps.length) {
    adminInitialized = true;
    return;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKeyRaw = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKeyRaw) {
    console.error("Missing Firebase Admin env vars", {
      hasProjectId: Boolean(projectId),
      hasClientEmail: Boolean(clientEmail),
      hasPrivateKey: Boolean(privateKeyRaw),
    });
    throw new Error("MISSING_FIREBASE_ADMIN_ENV");
  }

  // Converte \n literal em quebras de linha reais
  const privateKey = privateKeyRaw.replace(/\\n/g, "\n");

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });

  adminInitialized = true;
}

export async function POST(req: NextRequest) {
  try {
    const expectedSecret = process.env.SMARTNEWS_N8N_SECRET;

    if (!expectedSecret) {
      console.error("SMARTNEWS_N8N_SECRET not set");
      return NextResponse.json(
        { ok: false, error: "MISSING_SERVER_SECRET" },
        { status: 500 },
      );
    }

    const body = (await req.json()) as Partial<Payload>;
    console.log("apply-run-result body received:", {
      uid: body.uid,
      chatId: body.chatId,
      status: body.status,
      hasSecret: !!body.secret,
      secretMatch: body.secret === expectedSecret,
    });

    // Validação de secret
    if (!body.secret || body.secret !== expectedSecret) {
      console.error("Secret validation failed", {
        received: body.secret,
        expected: expectedSecret,
        match: body.secret === expectedSecret,
      });
      return NextResponse.json(
        { ok: false, error: "UNAUTHORIZED" },
        { status: 401 },
      );
    }

    const { uid, chatId, assistantMessageId, status, text } = body;

    // Validação melhorada
    if (
      !uid ||
      !chatId ||
      !assistantMessageId ||
      !status ||
      !["done", "error"].includes(status)
    ) {
      console.error("Missing required fields", {
        uid,
        chatId,
        assistantMessageId,
        status,
      });
      return NextResponse.json(
        { ok: false, error: "BAD_REQUEST", details: "Missing required fields" },
        { status: 400 },
      );
    }

    if (typeof text !== "string") {
      return NextResponse.json(
        { ok: false, error: "BAD_REQUEST", details: "text must be a string" },
        { status: 400 },
      );
    }

    // Inicializa o Firebase Admin
    initAdmin();

    const firestore = admin.firestore();

    // Atualiza a mensagem
    const msgRef = firestore.doc(
      `users/${uid}/chats/${chatId}/messages/${assistantMessageId}`,
    );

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

    // Atualiza o chat
    await firestore.doc(`users/${uid}/chats/${chatId}`).set(
      {
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    console.log("apply-run-result success", {
      uid,
      chatId,
      assistantMessageId,
      status,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("apply-run-result error:", error);

    let message = "INTERNAL_SERVER_ERROR";
    let statusCode = 500;

    if (error instanceof Error) {
      message = error.message;
      if (message.includes("PERMISSION_DENIED")) {
        statusCode = 403;
        message = "Firebase permission denied - check credentials";
      } else if (message.includes("MISSING_FIREBASE_ADMIN_ENV")) {
        statusCode = 500;
        message = "Firebase environment variables not configured";
      }
    }

    return NextResponse.json(
      { ok: false, error: message },
      { status: statusCode },
    );
  }
}
