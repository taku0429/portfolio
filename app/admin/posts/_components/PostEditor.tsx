"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getIdTokenOrNull } from "@/lib/auth/clientToken";

type PostStatus = "draft" | "published" | "archived";

type AdminPost = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  contentMd: string;
  status: PostStatus;
  publishedAt?: string | null;
  seo?: { title?: string; description?: string };
};

async function authedFetch(input: RequestInfo, init?: RequestInit) {
  const token = await getIdTokenOrNull();
  if (!token) throw new Error("Not signed in");
  return await fetch(input, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
}

export function PostEditor({
  mode,
  id,
}: {
  mode: "new" | "edit";
  id?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [contentMd, setContentMd] = useState("# Title\n\n本文を書いてください。");
  const [status, setStatus] = useState<PostStatus>("draft");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");

  const publicUrl = useMemo(() => (slug ? `/blog/${slug}` : null), [slug]);

  useEffect(() => {
    if (mode !== "edit" || !id) return;
    (async () => {
      setError(null);
      setLoading(true);
      try {
        const res = await authedFetch(`/api/v1/admin/posts/${id}`);
        const json = (await res.json()) as { ok: boolean; data?: AdminPost };
        if (!json.ok || !json.data) throw new Error("Failed");
        const p = json.data;
        setSlug(p.slug);
        setTitle(p.title);
        setExcerpt(p.excerpt ?? "");
        setContentMd(p.contentMd);
        setStatus(p.status);
        setSeoTitle(p.seo?.title ?? "");
        setSeoDescription(p.seo?.description ?? "");
      } catch {
        setError("読み込みに失敗しました");
      } finally {
        setLoading(false);
      }
    })();
  }, [mode, id]);

  async function save() {
    setError(null);
    setSaving(true);
    try {
      if (mode === "new") {
        const res = await authedFetch("/api/v1/admin/posts", {
          method: "POST",
          body: JSON.stringify({
            slug,
            title,
            excerpt,
            contentMd,
            status,
            seo: { title: seoTitle, description: seoDescription },
          }),
        });
        const json = (await res.json()) as { ok: boolean; data?: { id: string } };
        if (!res.ok || !json.ok || !json.data?.id) {
          throw new Error("Failed");
        }
        router.replace(`/admin/posts/${json.data.id}/edit`);
        return;
      }

      if (!id) throw new Error("Missing id");
      const res = await authedFetch(`/api/v1/admin/posts/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title,
          excerpt,
          contentMd,
          status,
          seo: { title: seoTitle, description: seoDescription },
        }),
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch {
      setError("保存に失敗しました（slugの形式/ADMIN_EMAILS/権限などを確認）");
    } finally {
      setSaving(false);
    }
  }

  async function del() {
    if (!id) return;
    if (!confirm("削除しますか？")) return;
    await authedFetch(`/api/v1/admin/posts/${id}`, { method: "DELETE" });
    router.replace("/admin/posts");
  }

  if (loading) {
    return <p className="text-sm text-black/60 dark:text-white/60">Loading…</p>;
  }

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          {mode === "new" ? "New Post" : "Edit Post"}
        </h1>
        <div className="flex flex-wrap gap-2">
          {publicUrl ? (
            <Link
              className="rounded-full border border-black/15 px-4 py-2 text-sm hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
            >
              View
            </Link>
          ) : null}
          {mode === "edit" ? (
            <button
              type="button"
              className="rounded-full border border-red-500/40 px-4 py-2 text-sm text-red-600 hover:bg-red-500/10 dark:text-red-400"
              onClick={() => void del()}
            >
              Delete
            </button>
          ) : null}
        </div>
      </div>

      {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <div className="grid gap-4 rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-black">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-sm font-medium">Slug</span>
            <input
              className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="my-first-post"
              disabled={mode === "edit"}
              required
            />
            {mode === "edit" ? (
              <span className="text-xs text-black/50 dark:text-white/50">
                slugはv1では変更不可（URL衝突回避）
              </span>
            ) : null}
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium">Status</span>
            <select
              className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
              value={status}
              onChange={(e) => setStatus(e.target.value as PostStatus)}
            >
              <option value="draft">draft</option>
              <option value="published">published</option>
              <option value="archived">archived</option>
            </select>
          </label>
        </div>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Title</span>
          <input
            className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Excerpt</span>
          <textarea
            className="min-h-24 rounded-xl border border-black/15 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Content (Markdown)</span>
          <textarea
            className="min-h-[360px] rounded-xl border border-black/15 bg-transparent px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
            value={contentMd}
            onChange={(e) => setContentMd(e.target.value)}
            required
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-sm font-medium">SEO Title</span>
            <input
              className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-medium">SEO Description</span>
            <input
              className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
            type="button"
            onClick={() => void save()}
            disabled={saving}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </section>
  );
}

