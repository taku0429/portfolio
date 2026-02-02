import Link from "next/link";
import { listPublicPosts } from "@/lib/posts/public";
import { BlogListClient } from "@/app/blog/_components/BlogListClient";
import { PageHero } from "@/app/_components/PageHero";

export default async function BlogIndex({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string }>;
}) {
  const sp = (await searchParams) ?? {};
  const page = Number(sp.page ?? "1");
  const { items, meta } = await listPublicPosts({ page, perPage: 10 });

  return (
    <section className="grid gap-6">
      <PageHero
        kicker="Blog"
        title="記事一覧"
        description="学び・制作メモ・実装の考え方をまとめています。"
        variant="plain"
      />

      <BlogListClient items={items} />

      <nav className="flex items-center justify-between text-sm">
        <Link
          aria-disabled={meta.page <= 1}
          className={`rounded-full border px-4 py-2 ${
            meta.page <= 1
              ? "pointer-events-none opacity-40"
              : "hover:bg-black/[.04] dark:hover:bg-white/[.06]"
          }`}
          href={`/blog?page=${Math.max(1, meta.page - 1)}`}
        >
          前へ
        </Link>
        <p className="text-black/60 dark:text-white/60">
          {meta.page} / {meta.totalPages}
        </p>
        <Link
          aria-disabled={meta.page >= meta.totalPages}
          className={`rounded-full border px-4 py-2 ${
            meta.page >= meta.totalPages
              ? "pointer-events-none opacity-40"
              : "hover:bg-black/[.04] dark:hover:bg-white/[.06]"
          }`}
          href={`/blog?page=${Math.min(meta.totalPages, meta.page + 1)}`}
        >
          次へ
        </Link>
      </nav>
    </section>
  );
}

