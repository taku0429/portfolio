"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getIdTokenOrNull } from "@/lib/auth/clientToken";
import { defaultProfileData, type ProfileData, type ProfileSkill, type ProfileTag } from "@/lib/profile/types";

type ApiOk<T> = { ok: true; data: T };

const tagOptions: ProfileTag[] = ["Frontend", "Backend", "Infra", "Other"];

async function readApiErrorMessage(res: Response): Promise<string> {
  try {
    const json = (await res.json()) as {
      ok?: boolean;
      error?: { message?: string; code?: string };
    };
    const msg = json?.error?.message;
    const code = json?.error?.code;
    if (msg && code) return `${msg} (${code})`;
    if (msg) return msg;
  } catch {
    // ignore
  }
  return `${res.status} ${res.statusText}`;
}

function splitLines(input: string): string[] {
  return input
    .split(/\r?\n/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ProfileEditor() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ProfileData>(defaultProfileData);

  const policyText = useMemo(() => data.stackPolicy.join("\n"), [data.stackPolicy]);

  async function authedFetch(input: RequestInfo, init?: RequestInit) {
    const token = await getIdTokenOrNull();
    if (!token) {
      router.replace("/admin/login");
      throw new Error("Not signed in");
    }
    return await fetch(input, {
      ...init,
      headers: {
        ...(init?.headers ?? {}),
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
  }

  async function refresh() {
    setError(null);
    setLoading(true);
    try {
      const res = await authedFetch("/api/v1/admin/profile");
      if (!res.ok) throw new Error(await readApiErrorMessage(res));
      const json = (await res.json()) as ApiOk<ProfileData>;
      setData(json.data);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "読み込みに失敗しました（ADMIN_EMAILS / Firebase Admin 設定を確認）"
      );
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    setError(null);
    setSaving(true);
    try {
      const res = await authedFetch("/api/v1/admin/profile", {
        method: "PATCH",
        body: JSON.stringify({
          aboutText: data.aboutText,
          skills: data.skills,
          stackFrequently: data.stackFrequently,
          stackPolicy: data.stackPolicy,
        }),
      });
      if (!res.ok) throw new Error(await readApiErrorMessage(res));
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存に失敗しました（権限/Firestoreルールを確認）");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
          <p className="text-sm text-black/60 dark:text-white/60">
            公開ページ（/profile）の内容を編集します。
          </p>
        </div>
        <button
          type="button"
          className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
          onClick={() => void save()}
          disabled={loading || saving}
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>

      {loading ? <p className="text-sm text-black/60 dark:text-white/60">Loading…</p> : null}
      {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <div className="grid gap-4 rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-black">
        <label className="grid gap-1">
          <span className="text-sm font-medium">概要（About）</span>
          <textarea
            className="min-h-32 rounded-xl border border-black/15 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
            value={data.aboutText}
            onChange={(e) => setData((d) => ({ ...d, aboutText: e.target.value }))}
            placeholder="自己紹介文"
          />
          <span className="text-xs text-black/50 dark:text-white/50">
            改行はそのまま表示されます。
          </span>
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">よく使う（Stack）</span>
          <input
            className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
            value={data.stackFrequently}
            onChange={(e) => setData((d) => ({ ...d, stackFrequently: e.target.value }))}
            placeholder="例）Next.js / React / TypeScript ..."
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">方針（1行=1項目）</span>
          <textarea
            className="min-h-28 rounded-xl border border-black/15 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
            value={policyText}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                stackPolicy: splitLines(e.target.value),
              }))
            }
            placeholder="例）読みやすいUIと、運用しやすい情報設計"
          />
        </label>
      </div>

      <div className="grid gap-3 rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-black">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">できること（Skills）</p>
          <button
            type="button"
            className="rounded-full border border-black/15 px-4 py-2 text-sm hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
            onClick={() =>
              setData((d) => ({
                ...d,
                skills: [...d.skills, { label: "", tag: "Other" }],
              }))
            }
          >
            Add
          </button>
        </div>

        <div className="grid gap-2">
          {data.skills.map((s, idx) => (
            <div key={`${idx}:${s.label}`} className="grid gap-2 sm:grid-cols-[1fr_160px_auto]">
              <input
                className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
                value={s.label}
                onChange={(e) => {
                  const label = e.target.value;
                  setData((d) => {
                    const next = [...d.skills];
                    next[idx] = { ...next[idx]!, label };
                    return { ...d, skills: next };
                  });
                }}
                placeholder="例）Next.js (App Router)"
              />

              <select
                className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
                value={s.tag}
                onChange={(e) => {
                  const tag = e.target.value as ProfileTag;
                  setData((d) => {
                    const next = [...d.skills];
                    next[idx] = { ...next[idx]!, tag };
                    return { ...d, skills: next };
                  });
                }}
              >
                {tagOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="h-11 rounded-xl border border-black/15 px-4 text-sm hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
                onClick={() =>
                  setData((d) => ({
                    ...d,
                    skills: d.skills.filter((_, i) => i !== idx),
                  }))
                }
                title="削除"
              >
                Delete
              </button>
            </div>
          ))}

          {!data.skills.length ? (
            <p className="text-sm text-black/60 dark:text-white/60">
              Skills が空です（Saveするとデフォルトに補完されます）。
            </p>
          ) : null}
        </div>

        {data.updatedAt ? (
          <p className="text-xs text-black/50 dark:text-white/50">
            Last updated: {new Date(data.updatedAt).toLocaleString("ja-JP")}
          </p>
        ) : null}
      </div>
    </section>
  );
}

