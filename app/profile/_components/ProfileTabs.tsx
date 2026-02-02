"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { defaultProfileData, type ProfileData, type ProfileSkill } from "@/lib/profile/types";

type Tab = "about" | "skills" | "stack";

const tagOrder = ["Frontend", "Backend", "Infra", "Other"] as const;
type TagFilter = "All" | (typeof tagOrder)[number];

function getTagsFromSkills(skills: ProfileSkill[]): TagFilter[] {
  const set = new Set(skills.map((s) => s.tag));
  const ordered = tagOrder.filter((t) => set.has(t));
  return ["All", ...ordered];
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-full px-4 py-2 text-sm transition",
        active
          ? "pill-active"
          : "border border-black/15 bg-white/50 text-black/80 backdrop-blur hover:bg-white dark:border-white/20 dark:bg-black/30 dark:text-white/80 dark:hover:bg-black",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export function ProfileTabs({ data }: { data?: ProfileData }) {
  const profile = data ?? defaultProfileData;
  const [tab, setTab] = useState<Tab>("about");
  const tags = useMemo(() => getTagsFromSkills(profile.skills), [profile.skills]);
  const [filter, setFilter] = useState<TagFilter>("All");
  const skills = profile.skills;

  const filtered = useMemo(() => {
    if (filter === "All") return skills;
    return skills.filter((s) => s.tag === filter);
  }, [filter, skills]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <TabButton active={tab === "about"} onClick={() => setTab("about")}>
          概要
        </TabButton>
        <TabButton active={tab === "skills"} onClick={() => setTab("skills")}>
          できること
        </TabButton>
        <TabButton active={tab === "stack"} onClick={() => setTab("stack")}>
          技術スタック
        </TabButton>
      </div>

      <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-black">
        {tab === "about" ? (
          <div className="grid gap-3">
            <p className="whitespace-pre-line text-sm leading-7 muted">{profile.aboutText}</p>
            <div className="flex flex-wrap gap-2">
              <Link
                className="btn-primary rounded-full px-4 py-2 text-sm font-semibold hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[rgba(var(--ui-c)/0.30)]"
                href="/contact"
              >
                相談する
              </Link>
              <Link
                className="rounded-full border border-black/15 px-4 py-2 text-sm hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
                href="/blog"
              >
                ブログを見る
              </Link>
            </div>
          </div>
        ) : null}

        {tab === "skills" ? (
          <div className="grid gap-4">
            <p className="text-sm muted">
              カテゴリで絞り込みできます。
            </p>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilter(t)}
                  className={[
                    "rounded-full px-3 py-1.5 text-xs transition",
                    t === filter
                      ? "pill-active"
                      : "border border-black/15 bg-white/50 text-black/80 backdrop-blur hover:bg-white dark:border-white/20 dark:bg-black/30 dark:text-white/80 dark:hover:bg-black",
                  ].join(" ")}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {filtered.map((s) => (
                <span
                  key={`${s.tag}:${s.label}`}
                  className="rounded-full border border-black/10 bg-black/[.02] px-3 py-1.5 text-xs text-black/80 dark:border-white/10 dark:bg-white/[.04] dark:text-white/80"
                >
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "stack" ? (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <p className="text-sm font-medium">よく使う</p>
              <p className="text-sm muted">
                {profile.stackFrequently}
              </p>
            </div>
            <div className="grid gap-2">
              <p className="text-sm font-medium">方針</p>
              <ul className="list-inside list-disc text-sm muted">
                {profile.stackPolicy.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

