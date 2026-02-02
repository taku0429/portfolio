"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Reveal } from "@/app/_components/Reveal";

export default function ContactPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const messageCount = message.trim().length;
  const canSubmit = useMemo(() => {
    return !!name.trim() && !!email.trim() && messageCount >= 20 && !loading;
  }, [email, loading, messageCount, name]);

  return (
    <section className="mx-auto grid w-full max-w-2xl gap-6">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Contact</h1>
        <p className="text-sm text-black/60 dark:text-white/60">
          制作のご相談・お見積もりなど、お気軽にご連絡ください。
        </p>
      </header>

      <Reveal>
        <form
          className="glow-card grid gap-4 rounded-2xl p-6 shadow-sm"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setLoading(true);
            try {
              const res = await fetch("/api/v1/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, subject, message, website }),
              });
              if (!res.ok) throw new Error("failed");
              router.push("/contact/thanks");
            } catch {
              setError("送信に失敗しました。時間をおいて再度お試しください。");
            } finally {
              setLoading(false);
            }
          }}
        >
          {/* honeypot (screen-reader/auto-fill bots) */}
          <div className="hidden">
            <label>
              Website
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                autoComplete="off"
                tabIndex={-1}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1">
              <span className="text-sm font-medium">お名前 *</span>
              <input
                className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">メール *</span>
              <input
                className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="grid gap-2">
            <label className="grid gap-1">
              <span className="text-sm font-medium">件名</span>
              <input
                className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="例）制作相談、見積もり、質問など"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {["制作相談", "見積もり", "質問", "その他"].map((s) => (
                <button
                  key={s}
                  type="button"
                  className="rounded-full border border-black/15 px-3 py-1.5 text-xs text-black/70 hover:bg-black/[.04] dark:border-white/20 dark:text-white/70 dark:hover:bg-white/[.06]"
                  onClick={() => setSubject(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <label className="grid gap-1">
            <span className="flex items-center justify-between gap-3 text-sm font-medium">
              <span>内容 *</span>
              <span className="text-xs font-normal text-black/50 dark:text-white/50">
                {messageCount} / 1000（目安）
              </span>
            </span>
            <textarea
              className="min-h-40 rounded-xl border border-black/15 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 1000))}
              placeholder="例）目的 / 期限 / 参考サイト / 予算感（任意）など"
              required
            />
            {messageCount > 0 && messageCount < 20 ? (
              <span className="text-xs text-black/50 dark:text-white/50">
                もう少し詳しく（20文字以上）書いていただけると助かります。
              </span>
            ) : null}
          </label>

          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}

          <button
            className="btn-primary h-11 rounded-xl px-4 text-sm font-semibold transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-40"
            type="submit"
            disabled={!canSubmit}
          >
            {loading ? "送信中…" : "送信する"}
          </button>
        </form>
      </Reveal>
    </section>
  );
}

