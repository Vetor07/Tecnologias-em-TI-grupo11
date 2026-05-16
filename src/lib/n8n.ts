// src/lib/n8n.ts
export function n8nAuthHeader() {
  const u = process.env.NEXT_PUBLIC_N8N_BASIC_AUTH_USER!;
  const p = process.env.NEXT_PUBLIC_N8N_BASIC_AUTH_PASSWORD!;
  const token =
    typeof window !== "undefined"
      ? btoa(`${u}:${p}`)
      : Buffer.from(`${u}:${p}`).toString("base64");

  return `Basic ${token}`;
}

export async function triggerN8nSummarize(payload: any) {
  const url = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL!;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: n8nAuthHeader(),
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`n8n webhook failed: ${res.status} ${text}`);
  }

  return res.json().catch(() => ({}));
}
