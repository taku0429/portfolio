import { NextRequest } from "next/server";
import { listPublicPosts } from "@/lib/posts/public";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const page = Number(url.searchParams.get("page") ?? "1");
  const perPage = Number(url.searchParams.get("perPage") ?? "10");

  const { items, meta } = await listPublicPosts({ page, perPage });

  return Response.json({ ok: true, data: items, meta });
}

