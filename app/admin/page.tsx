import Link from "next/link";
import { AdminGate } from "@/app/admin/_components/AdminGate";

export default function AdminHome() {
  return (
    <AdminGate>
      <section className="grid gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            className="rounded-2xl border border-black/10 bg-white p-6 hover:bg-black/[.02] dark:border-white/10 dark:bg-black dark:hover:bg-white/[.04]"
            href="/admin/posts"
          >
            <p className="font-semibold">Posts</p>
            <p className="mt-1 text-sm text-black/60 dark:text-white/60">
              記事の作成・編集・公開
            </p>
          </Link>
          <Link
            className="rounded-2xl border border-black/10 bg-white p-6 hover:bg-black/[.02] dark:border-white/10 dark:bg-black dark:hover:bg-white/[.04]"
            href="/admin/contacts"
          >
            <p className="font-semibold">Contacts</p>
            <p className="mt-1 text-sm text-black/60 dark:text-white/60">
              お問い合わせの一覧・ステータス更新
            </p>
          </Link>
          <Link
            className="rounded-2xl border border-black/10 bg-white p-6 hover:bg-black/[.02] dark:border-white/10 dark:bg-black dark:hover:bg-white/[.04]"
            href="/admin/profile"
          >
            <p className="font-semibold">Profile</p>
            <p className="mt-1 text-sm text-black/60 dark:text-white/60">
              公開プロフィール（/profile）の編集
            </p>
          </Link>
        </div>
      </section>
    </AdminGate>
  );
}

