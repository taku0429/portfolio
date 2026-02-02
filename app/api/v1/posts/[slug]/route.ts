import { getPublicPostBySlug } from "@/lib/posts/public";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const post = await getPublicPostBySlug(slug);
  if (!post) {
    return Response.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Post not found" } },
      { status: 404 }
    );
  }
  return Response.json({ ok: true, data: post });
}

