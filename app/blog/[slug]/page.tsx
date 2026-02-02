import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicPostBySlug } from "@/lib/posts/public";
import { ScrollProgress } from "@/app/_components/ScrollProgress";
import { BackToTop } from "@/app/_components/BackToTop";
import { PageHero } from "@/app/_components/PageHero";
import { ArticleActions } from "@/app/blog/_components/ArticleActions";

function estimateReadMinutes(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 1;
  // If it looks like Japanese (few spaces), use char count; otherwise use word count.
  const spaces = (trimmed.match(/\s+/g) ?? []).length;
  if (spaces < 20) {
    const chars = trimmed.replace(/\s+/g, "").length;
    return Math.max(1, Math.ceil(chars / 600)); // ~600 chars/min
  }
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export default async function BlogDetail({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getPublicPostBySlug(params.slug);
  if (!post) notFound();

  const minutes = estimateReadMinutes(post.contentMd);

  return (
    <article className="grid gap-6">
      <ScrollProgress />
      <BackToTop />

      <div className="grid gap-3">
        <Link
          className="w-fit rounded-full border border-black/15 px-4 py-2 text-sm text-black/70 hover:bg-black/[.04] dark:border-white/20 dark:text-white/70 dark:hover:bg-white/[.06]"
          href="/blog"
        >
          ← 記事一覧へ
        </Link>

        <PageHero
          kicker={`${new Date(post.publishedAt).toLocaleDateString("ja-JP")} ・ ${minutes} min read`}
          title={post.title}
          description={post.excerpt}
          variant="plain"
          actions={<ArticleActions slug={post.slug} />}
        />
      </div>

      <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-black sm:p-8">
        <div
          className="prose max-w-none prose-zinc dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </div>
    </article>
  );
}

