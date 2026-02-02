"use client";

import { useEffect, useState } from "react";

export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setShow(window.scrollY > 600);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!show) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-6 right-6 z-40 rounded-full border border-black/15 bg-white/70 px-4 py-2 text-sm font-medium text-black/80 shadow-sm backdrop-blur hover:bg-white dark:border-white/20 dark:bg-black/50 dark:text-white/80 dark:hover:bg-black"
      aria-label="Back to top"
      title="Back to top"
    >
      Top
    </button>
  );
}

