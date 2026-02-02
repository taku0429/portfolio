import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/adminGuard";
import { getProfileData, setProfileData } from "@/lib/profile/server";
import { normalizeProfileData } from "@/lib/profile/types";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const data = await getProfileData();
  return Response.json({ ok: true, data });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid JSON" } },
      { status: 400 }
    );
  }

  const normalized = normalizeProfileData(body);
  await setProfileData(normalized);
  return Response.json({ ok: true, data: {} });
}

