"use client";

import { useEffect, useState } from "react";

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
        const p = Math.max(0, Math.min(1, doc.scrollTop / max));
        setProgress(p);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed left-0 top-0 z-50 h-[3px] w-full bg-transparent"
    >
      <div
        className="h-full origin-left bg-[linear-gradient(90deg,rgba(99,102,241,.85),rgba(100,116,139,.85),rgba(14,165,233,.85))]"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

