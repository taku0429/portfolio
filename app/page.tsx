import Link from "next/link";
import { AnimatedBackground } from "@/app/_components/AnimatedBackground";
import { Reveal } from "@/app/_components/Reveal";

export default function Home() {
  return (
    <section className="grid gap-8">
      <div className="glow-card relative overflow-hidden rounded-2xl p-8">
        <AnimatedBackground />
        <Reveal>
          <p className="relative text-sm muted">
            ポートフォリオ + ブログ
          </p>
          <h1 className="relative mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            <span className="gradient-text">はじめまして。</span> {`takumi`}
            <span className="muted">のポートフォリオです。</span>
          </h1>
          <p className="relative mt-4 max-w-2xl text-base leading-7 muted">
            制作実績・できること・学びの記録をまとめています。まずはプロフィールをご覧ください。
          </p>
          <div className="relative mt-6 flex flex-wrap gap-3">
            <Link
              className="btn-primary group inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-semibold transition hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-[rgba(var(--accent-a)/0.35)]"
              href="/blog"
            >
              ブログを見る
              <span className="ml-2 inline-block transition group-hover:translate-x-0.5">
                →
              </span>
            </Link>
            <Link
              className="inline-flex items-center justify-center rounded-full border bg-[rgba(var(--accent-a)/0.10)] px-5 py-2 text-sm font-medium text-black/90 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-[rgba(var(--accent-a)/0.16)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--accent-a)/0.30)] active:translate-y-0 dark:bg-[rgba(var(--accent-a)/0.16)] dark:text-white dark:hover:bg-[rgba(var(--accent-a)/0.22)] dark:focus:ring-[rgba(var(--accent-a)/0.35)]"
              href="/contact"
            >
              お問い合わせ
            </Link>
          </div>
        </Reveal>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Reveal>
          <Link
            href="/blog"
            className="group glow-card block rounded-2xl p-6 transition will-change-transform hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(var(--ui-c)/0.22)] active:translate-y-0"
            aria-label="ブログへ移動"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold">ブログ</h2>
              <span className="muted transition group-hover:translate-x-0.5">→</span>
            </div>
            <p className="mt-2 text-sm leading-6 muted">
              技術・制作メモ・学びを、読みやすい記事としてまとめています。
            </p>
          </Link>
        </Reveal>
        <Reveal>
          <Link
            href="/profile"
            className="group glow-card block rounded-2xl p-6 transition will-change-transform hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(var(--ui-c)/0.22)] active:translate-y-0"
            aria-label="プロフィールへ移動"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold">プロフィール</h2>
              <span className="muted transition group-hover:translate-x-0.5">→</span>
            </div>
            <p className="mt-2 text-sm leading-6 muted">
              得意領域・制作スタイル・対応可能な範囲を整理しています。
            </p>
          </Link>
        </Reveal>
        <Reveal>
          <Link
            href="/contact"
            className="group glow-card block rounded-2xl p-6 transition will-change-transform hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(var(--ui-c)/0.22)] active:translate-y-0"
            aria-label="お問い合わせへ移動"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold">お問い合わせ</h2>
              <span className="muted transition group-hover:translate-x-0.5">→</span>
            </div>
            <p className="mt-2 text-sm leading-6 muted">
              相談内容の整理から一緒に進められます。気軽にご連絡ください。
            </p>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
