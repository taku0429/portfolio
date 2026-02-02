import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/adminGuard";
import {
  deleteAdminPost,
  getAdminPostById,
  updateAdminPost,
  type PostStatus,
} from "@/lib/posts/admin";

function parseSeo(input: unknown): { title?: string; description?: string } | undefined {
  if (!input || typeof input !== "object") return undefined;
  const obj = input as Record<string, unknown>;
  return {
    title: typeof obj.title === "string" ? obj.title : undefined,
    description: typeof obj.description === "string" ? obj.description : undefined,
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const post = await getAdminPostById(id);
  if (!post) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Post not found" } },
      { status: 404 }
    );
  }
  return Response.json({ ok: true, data: post });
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

  const b = body as Record<string, unknown>;

  await updateAdminPost(id, {
    title: b.title !== undefined ? String(b.title ?? "") : undefined,
    excerpt: b.excerpt !== undefined ? String(b.excerpt ?? "") : undefined,
    contentMd: b.contentMd !== undefined ? String(b.contentMd ?? "") : undefined,
    status: (b.status as PostStatus | undefined) ?? undefined,
    seo: parseSeo(b.seo),
  });

  return Response.json({ ok: true, data: {} });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  await deleteAdminPost(id);
  return new Response(null, { status: 204 });
}

