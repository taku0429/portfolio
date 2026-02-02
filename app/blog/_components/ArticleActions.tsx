"use client";

import { useMemo, useState } from "react";

export function ArticleActions({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);

  const url = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/blog/${slug}`;
  }, [slug]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="rounded-full border border-black/15 bg-white/60 px-4 py-2 text-sm text-black/70 backdrop-blur hover:bg-white dark:border-white/20 dark:bg-black/40 dark:text-white/70 dark:hover:bg-black"
        onClick={async () => {
          try {
            const text = url || `/blog/${slug}`;
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1200);
          } catch {
            // Fallback: prompt-style copy
            const text = url || `/blog/${slug}`;
            window.prompt("リンクをコピーしてください", text);
          }
        }}
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

