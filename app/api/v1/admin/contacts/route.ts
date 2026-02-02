import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/adminGuard";
import { adminDb } from "@/lib/firebase/admin";

export type ContactStatus = "new" | "in_progress" | "done" | "spam";

export type AdminContactMessage = {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: ContactStatus;
  createdAt?: string | null;
  updatedAt?: string | null;
  handledAt?: string | null;
};

function toIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyVal = value as any;
  if (typeof anyVal?.toDate === "function") return anyVal.toDate().toISOString();
  return null;
}

function isContactStatus(v: unknown): v is ContactStatus {
  return v === "new" || v === "in_progress" || v === "done" || v === "spam";
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const url = new URL(req.url);
  const page = Math.max(1, Math.floor(Number(url.searchParams.get("page") ?? "1")));
  const perPage = Math.min(50, Math.max(1, Math.floor(Number(url.searchParams.get("perPage") ?? "20"))));
  const statusParam = url.searchParams.get("status");
  const status = statusParam && isContactStatus(statusParam) ? statusParam : undefined;

  const offset = (page - 1) * perPage;

  let q = adminDb().collection("contactMessages").orderBy("createdAt", "desc");
  if (status) q = q.where("status", "==", status) as typeof q;

  const [pageSnap, total] = await Promise.all([
    q.offset(offset).limit(perPage).get(),
    (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const agg = await (q as any).count().get();
        return Number(agg?.data?.()?.count ?? 0);
      } catch {
        return 0;
      }
    })(),
  ]);

  const items: AdminContactMessage[] = pageSnap.docs.map((doc) => {
    const d = doc.data() as Record<string, unknown>;
    return {
      id: doc.id,
      name: String(d.name ?? ""),
      email: String(d.email ?? ""),
      subject: d.subject ? String(d.subject) : undefined,
      message: String(d.message ?? ""),
      status: (isContactStatus(d.status) ? d.status : "new") as ContactStatus,
      createdAt: toIso(d.createdAt),
      updatedAt: toIso(d.updatedAt),
      handledAt: toIso(d.handledAt),
    };
  });

  const totalPages = total ? Math.max(1, Math.ceil(total / perPage)) : 1;
  return Response.json({ ok: true, data: items, meta: { page, perPage, total, totalPages } });
}

