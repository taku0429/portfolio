"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type NavItem = { href: string; label: string; match: (p: string) => boolean };

const navItems: NavItem[] = [
  { href: "/blog", label: "Blog", match: (p) => p === "/blog" || p.startsWith("/blog/") },
  {
    href: "/profile",
    label: "Profile",
    match: (p) => p === "/profile" || p.startsWith("/profile/"),
  },
  {
    href: "/contact",
    label: "Contact",
    match: (p) => p === "/contact" || p.startsWith("/contact/"),
  },
];

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 6));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const activeHref = useMemo(() => {
    return navItems.find((i) => i.match(pathname))?.href ?? null;
  }, [pathname]);

  return (
    <header
      className={[
        "sticky top-0 z-40 border-b border-black/10 dark:border-white/10",
        "bg-[var(--card2)] backdrop-blur supports-[backdrop-filter]:bg-[var(--card2)]",
        scrolled ? "shadow-sm shadow-black/5 dark:shadow-black/40" : "",
      ].join(" ")}
    >
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="group flex items-center gap-2 rounded-xl px-2 py-1 transition hover:bg-black/[.03] dark:hover:bg-white/[.04]"
        >
          <span className="text-sm font-semibold tracking-tight">
            <span className="gradient-text">takumi</span>
          </span>
          <span className="hidden text-xs muted sm:inline">Portfolio</span>
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          {navItems.map((item) => {
            const active = activeHref === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "rounded-full px-3 py-1.5 transition",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(var(--ui-c)/0.28)]",
                  active
                    ? "pill-active"
                    : "border border-black/15 bg-white/50 text-black/80 backdrop-blur hover:bg-white dark:border-white/20 dark:bg-black/30 dark:text-white/80 dark:hover:bg-black",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="h-px w-full bg-[linear-gradient(90deg,rgba(var(--ui-b)/0.40),rgba(var(--ui-c)/0.45),rgba(var(--ui-a)/0.40))]" />
    </header>
  );
}

