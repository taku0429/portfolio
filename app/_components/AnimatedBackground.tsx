"use client";

import { useEffect, useRef } from "react";

export function AnimatedBackground() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${Math.max(0, Math.min(1, x))}`);
        el.style.setProperty("--my", `${Math.max(0, Math.min(1, y))}`);
      });
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={
        {
          // defaults
          ["--mx" as never]: 0.5,
          ["--my" as never]: 0.3,
        } as React.CSSProperties
      }
    >
      {/* subdued, calm palette */}
      <div className="absolute -inset-40 bg-[radial-gradient(circle_at_calc(var(--mx)*100%)_calc(var(--my)*100%),rgba(99,102,241,.16),transparent_58%)] dark:bg-[radial-gradient(circle_at_calc(var(--mx)*100%)_calc(var(--my)*100%),rgba(99,102,241,.12),transparent_58%)]" />
      <div className="absolute -inset-40 bg-[radial-gradient(circle_at_calc((1-var(--mx))*100%)_calc((1-var(--my))*100%),rgba(14,165,233,.12),transparent_60%)] dark:bg-[radial-gradient(circle_at_calc((1-var(--mx))*100%)_calc((1-var(--my))*100%),rgba(14,165,233,.10),transparent_60%)]" />
      <div className="absolute -inset-40 bg-[radial-gradient(circle_at_55%_15%,rgba(148,163,184,.18),transparent_62%)] dark:bg-[radial-gradient(circle_at_55%_15%,rgba(148,163,184,.12),transparent_62%)]" />
      <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(rgba(0,0,0,.45)_1px,transparent_0)] [background-size:18px_18px] dark:opacity-[0.10] dark:[background-image:radial-gradient(rgba(255,255,255,.38)_1px,transparent_0)]" />
    </div>
  );
}

