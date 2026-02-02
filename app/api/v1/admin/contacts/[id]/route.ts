import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/adminGuard";
import { adminDb } from "@/lib/firebase/admin";
import type { ContactStatus } from "@/app/api/v1/admin/contacts/route";

function isContactStatus(v: unknown): v is ContactStatus {
  return v === "new" || v === "in_progress" || v === "done" || v === "spam";
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid JSON" } },
      { status: 400 }
    );
  }

  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const patch: Record<string, unknown> = { updatedAt: new Date() };

  if (b.status !== undefined) {
    if (!isContactStatus(b.status)) {
      return Response.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid status" } },
        { status: 400 }
      );
    }
    patch.status = b.status;
    patch.handledAt = b.status === "done" ? new Date() : null;
  }

  if (b.adminNote !== undefined) {
    patch.adminNote = String(b.adminNote ?? "").trim();
  }

  await adminDb().collection("contactMessages").doc(id).set(patch, { merge: true });

  return Response.json({ ok: true, data: {} });
}

