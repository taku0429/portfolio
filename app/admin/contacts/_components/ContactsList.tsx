"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getIdTokenOrNull } from "@/lib/auth/clientToken";

type ContactStatus = "new" | "in_progress" | "done" | "spam";

type AdminContactMessage = {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: ContactStatus;
  createdAt?: string | null;
  updatedAt?: string | null;
  handledAt?: string | null;
};

type ListResponse = {
  ok: true;
  data: AdminContactMessage[];
  meta: { page: number; perPage: number; total: number; totalPages: number };
};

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

function StatusPill({ status }: { status: ContactStatus }) {
  const cls =
    status === "new"
      ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
      : status === "in_progress"
        ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
        : status === "done"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : "border-zinc-500/30 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300";
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs ${cls}`}>{status}</span>
  );
}

export function ContactsList() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<AdminContactMessage[]>([]);
  const [filter, setFilter] = useState<ContactStatus | "all">("all");
  const [savingId, setSavingId] = useState<string | null>(null);

  const query = useMemo(() => {
    const base = new URLSearchParams({ page: "1", perPage: "50" });
    if (filter !== "all") base.set("status", filter);
    return base.toString();
  }, [filter]);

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
      const res = await authedFetch(`/api/v1/admin/contacts?${query}`);
      if (!res.ok) throw new Error(await readApiErrorMessage(res));
      const json = (await res.json()) as ListResponse;
      setItems(json.data ?? []);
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

  async function updateStatus(id: string, status: ContactStatus) {
    setError(null);
    setSavingId(id);
    try {
      const res = await authedFetch(`/api/v1/admin/contacts/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await readApiErrorMessage(res));
      await refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "更新に失敗しました（権限/Firestoreルールを確認）"
      );
    } finally {
      setSavingId(null);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Contacts</h1>
          <p className="text-sm text-black/60 dark:text-white/60">お問い合わせの一覧です。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", "new", "in_progress", "done", "spam"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={[
                "rounded-full px-3 py-1.5 text-xs transition",
                s === filter
                  ? "pill-active"
                  : "border border-black/15 bg-white/50 text-black/80 backdrop-blur hover:bg-white dark:border-white/20 dark:bg-black/30 dark:text-white/80 dark:hover:bg-black",
              ].join(" ")}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? <p className="text-sm text-black/60 dark:text-white/60">Loading…</p> : null}
      {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <div className="grid gap-3">
        {items.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-black"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={m.status} />
                  {m.createdAt ? (
                    <span className="text-xs text-black/60 dark:text-white/60">
                      {new Date(m.createdAt).toLocaleString("ja-JP")}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 truncate font-semibold">
                  {m.subject?.trim() ? m.subject : "(no subject)"}
                </p>
                <p className="mt-1 text-sm text-black/60 dark:text-white/60">
                  {m.name} / {m.email}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(["new", "in_progress", "done", "spam"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="rounded-full border border-black/15 px-4 py-2 text-sm hover:bg-black/[.04] disabled:opacity-50 dark:border-white/20 dark:hover:bg-white/[.06]"
                    onClick={() => void updateStatus(m.id, s)}
                    disabled={savingId === m.id}
                    title="ステータス更新"
                  >
                    {savingId === m.id ? "Updating…" : s}
                  </button>
                ))}
              </div>
            </div>

            <details className="mt-4">
              <summary className="cursor-pointer text-sm text-black/70 dark:text-white/70">
                内容を見る
              </summary>
              <div className="mt-3 rounded-xl border border-black/10 bg-black/[.02] p-4 text-sm leading-7 text-black/80 dark:border-white/10 dark:bg-white/[.04] dark:text-white/80">
                <p className="whitespace-pre-wrap">{m.message}</p>
              </div>
            </details>
          </div>
        ))}

        {!loading && !items.length ? (
          <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-black/70 dark:border-white/10 dark:bg-black dark:text-white/70">
            <p className="font-medium">お問い合わせはまだありません。</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

