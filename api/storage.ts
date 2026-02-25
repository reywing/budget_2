// api/storage.ts
import { kv } from "@vercel/kv";

export default async function handler(req: any, res: any) {
  const key = (req.query?.key as string) || "";
  if (!key) return res.status(400).json({ error: "key is required" });

  try {
    if (req.method === "GET") {
      const data = await kv.get<string>(key);
      return res.status(200).json({ value: data ?? null });
    }

    if (req.method === "POST") {
      // (선택) 간단 쓰기 보호: ADMIN_TOKEN 설정 시 헤더 검사
      const adminToken = process?.env?.ADMIN_TOKEN;
      if (adminToken) {
        const provided = req.headers?.["x-admin-token"];
        if (!provided || provided !== adminToken) {
          return res.status(401).json({ error: "unauthorized" });
        }
      }

      const { value } = (req.body ?? {}) as { value?: string };
      if (typeof value !== "string") {
        return res.status(400).json({ error: "value(string) is required" });
      }
      await kv.set(key, value);
      return res.status(204).end();
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).end("Method Not Allowed");
  } catch (e: any) {
    console.error("KV handler error:", e);
    return res.status(500).json({ error: "internal_error", detail: String(e?.message || e) });
  }
}