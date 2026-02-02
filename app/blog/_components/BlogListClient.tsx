"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Item = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  publishedAt: string;
};

export function BlogListClient({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter((p) => {
      const hay = `${p.title}\n${p.excerpt ?? ""}\n${p.slug}`.toLowerCase();
      return hay.includes(t);
    });
  }, [items, q]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border border-black/15 bg-white/60 px-4 py-2 text-sm backdrop-blur dark:border-white/20 dark:bg-black/40">
          <span className="muted">Search</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="タイトル・概要・slug"
            className="w-full bg-transparent outline-none"
          />
        </label>
        <p className="text-xs muted">
          {filtered.length} / {items.length}
        </p>
      </div>

      <div className="grid gap-4">
        {filtered.map((post) => (
          <article
            key={post.id}
            className="group glow-card rounded-2xl p-6 transition hover:-translate-y-0.5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold">
                <Link className="hover:underline" href={`/blog/${post.slug}`}>
                  <span className="transition group-hover:opacity-95">
                    {post.title}
                  </span>
                </Link>
              </h2>
              <time
                className="text-xs muted"
                dateTime={post.publishedAt}
              >
                {new Date(post.publishedAt).toLocaleDateString("ja-JP")}
              </time>
            </div>
            {post.excerpt ? (
              <p className="mt-2 text-sm leading-6 muted">
                {post.excerpt}
              </p>
            ) : null}
          </article>
        ))}

        {!filtered.length ? (
          <p className="text-sm muted">
            該当する記事がありません。
          </p>
        ) : null}
      </div>
    </div>
  );
}

