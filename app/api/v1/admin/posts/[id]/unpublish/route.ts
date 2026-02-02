import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/adminGuard";
import { unpublishAdminPost } from "@/lib/posts/admin";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  await unpublishAdminPost(id);
  return Response.json({ ok: true, data: {} });
}

