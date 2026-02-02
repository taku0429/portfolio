import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/adminGuard";
import { createAdminPost, listAdminPosts, type PostStatus } from "@/lib/posts/admin";

function parseSeo(input: unknown): { title?: string; description?: string } | undefined {
  if (!input || typeof input !== "object") return undefined;
  const obj = input as Record<string, unknown>;
  return {
    title: typeof obj.title === "string" ? obj.title : undefined,
    description: typeof obj.description === "string" ? obj.description : undefined,
  };
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const url = new URL(req.url);
  const page = Number(url.searchParams.get("page") ?? "1");
  const perPage = Number(url.searchParams.get("perPage") ?? "20");
  const status = (url.searchParams.get("status") ?? undefined) as
    | PostStatus
    | undefined;

  const { items, meta } = await listAdminPosts({ page, perPage, status });
  return Response.json({ ok: true, data: items, meta });
}

export async function POST(req: NextRequest) {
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

  const b = body as Record<string, unknown>;

  try {
    const result = await createAdminPost({
      slug: String(b.slug ?? ""),
      title: String(b.title ?? ""),
      excerpt: b.excerpt ? String(b.excerpt) : undefined,
      contentMd: String(b.contentMd ?? ""),
      status: (b.status as PostStatus | undefined) ?? "draft",
      seo: parseSeo(b.seo),
    });
    return Response.json({ ok: true, data: result }, { status: 201 });
  } catch (e) {
    const err = e as Error & { code?: string };
    if (err.code === "CONFLICT") {
      return Response.json(
        { ok: false, error: { code: "CONFLICT", message: err.message } },
        { status: 409 }
      );
    }
    return Response.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: err.message } },
      { status: 400 }
    );
  }
}

