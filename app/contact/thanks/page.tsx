import Link from "next/link";
import { PageHero } from "@/app/_components/PageHero";

export default function ContactThanksPage() {
  return (
    <section className="mx-auto grid w-full max-w-2xl gap-6">
      <PageHero
        kicker="Contact"
        title="送信しました"
        description="お問い合わせありがとうございます。内容を確認のうえ、折り返しご連絡します。"
        variant="animated"
        actions={
          <>
            <Link
              className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background hover:opacity-90"
              href="/"
            >
              トップへ戻る
            </Link>
            <Link
              className="rounded-full border border-black/15 px-5 py-2 text-sm font-medium hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
              href="/blog"
            >
              ブログを見る
            </Link>
          </>
        }
      />
    </section>
  );
}

