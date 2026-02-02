import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/adminGuard";
import { publishAdminPost } from "@/lib/posts/admin";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;

  let publishedAt: string | null | undefined;
  try {
    const body = (await req.json()) as { publishedAt?: string | null };
    publishedAt = body?.publishedAt;
  } catch {
    publishedAt = undefined;
  }

  await publishAdminPost(id, publishedAt);
  return Response.json({ ok: true, data: {} });
}

