"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getIdTokenOrNull } from "@/lib/auth/clientToken";

type PostStatus = "draft" | "published" | "archived";

type AdminPost = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  status: PostStatus;
  publishedAt?: string | null;
  updatedAt?: string | null;
};

type ListResponse = {
  ok: true;
  data: AdminPost[];
  meta: { page: number; perPage: number; total: number; totalPages: number };
};

export function PostsList() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [posts, setPosts] = useState<AdminPost[]>([]);

  async function authedFetch(input: RequestInfo, init?: RequestInit) {
    const token = await getIdTokenOrNull();
    if (!token) {
      router.replace("/admin/login");
      throw new Error("Not signed in");
    }
    return await fetch(input, {
      ...init,
      headers: {
        ...(init?.headers ?? {}),
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
  }

  async function refresh() {
    setError(null);
    setLoading(true);
    try {
      const res = await authedFetch("/api/v1/admin/posts?page=1&perPage=50");
      const json = (await res.json()) as ListResponse;
      if (!json.ok) throw new Error("Failed");
      setPosts(json.data);
    } catch {
      setError("読み込みに失敗しました（ADMIN_EMAILS / Firebase Admin 設定を確認）");
    } finally {
      setLoading(false);
    }
  }

  async function seedDemo() {
    setError(null);
    setSeeding(true);
    try {
      const res = await authedFetch("/api/v1/admin/seed", { method: "POST" });
      const json = (await res.json()) as { ok?: boolean };
      if (!res.ok || !json?.ok) throw new Error("Failed");
      await refresh();
    } catch {
      setError("デモ記事の投入に失敗しました（Firebase Admin / 権限設定を確認）");
    } finally {
      setSeeding(false);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Posts</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="rounded-full border border-black/15 bg-white/60 px-4 py-2 text-sm font-medium text-black/80 backdrop-blur hover:bg-white disabled:opacity-50 dark:border-white/20 dark:bg-black/40 dark:text-white/80 dark:hover:bg-black"
            onClick={() => void seedDemo()}
            disabled={seeding}
            title="デモ記事をFirestoreに追加"
          >
            {seeding ? "Seeding…" : "Demo"}
          </button>
          <Link
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
            href="/admin/posts/new"
          >
            New
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-black/60 dark:text-white/60">Loading…</p>
      ) : null}
      {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <div className="grid gap-3">
        {posts.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-black"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-black/60 dark:text-white/60">
                  <span className="rounded-full border px-2 py-0.5">
                    {p.status}
                  </span>
                  {p.publishedAt ? (
                    <span className="ml-2">
                      {new Date(p.publishedAt).toLocaleString("ja-JP")}
                    </span>
                  ) : null}
                </p>
                <p className="mt-2 truncate font-semibold">{p.title || "(no title)"}</p>
                <p className="mt-1 text-sm text-black/60 dark:text-white/60">
                  /blog/{p.slug}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  className="rounded-full border border-black/15 px-4 py-2 text-sm hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
                  href={`/admin/posts/${p.id}/edit`}
                >
                  Edit
                </Link>
                {p.status !== "published" ? (
                  <button
                    className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/v1/admin/posts/${p.id}/publish`, {
                        method: "POST",
                      });
                      await refresh();
                    }}
                  >
                    Publish
                  </button>
                ) : (
                  <button
                    className="rounded-full border border-black/15 px-4 py-2 text-sm hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/v1/admin/posts/${p.id}/unpublish`, {
                        method: "POST",
                      });
                      await refresh();
                    }}
                  >
                    Unpublish
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {!loading && !posts.length ? (
          <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-black/70 dark:border-white/10 dark:bg-black dark:text-white/70">
            <p className="font-medium">まだ記事がありません。</p>
            <p className="mt-2 text-black/60 dark:text-white/60">
              すぐに見た目を確認したい場合は、デモ記事を投入できます。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
                onClick={() => void seedDemo()}
                disabled={seeding}
              >
                {seeding ? "投入中…" : "デモ記事を投入"}
              </button>
              <Link
                className="rounded-full border border-black/15 px-4 py-2 text-sm hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
                href="/admin/posts/new"
              >
                新規作成
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

