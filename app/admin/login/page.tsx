"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = firebaseAuth.onAuthStateChanged((u) => {
      if (u) router.replace("/admin");
    });
    return () => unsub();
  }, [router]);

  return (
    <section className="mx-auto grid w-full max-w-md gap-6">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Admin Login</h1>
        <p className="text-sm text-black/60 dark:text-white/60">
          Firebase Auth（Email/Password）でログインします。
        </p>
      </header>

      <form
        className="grid gap-4 rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-black"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          setLoading(true);
          try {
            await signInWithEmailAndPassword(firebaseAuth, email, password);
            router.replace("/admin");
          } catch {
            setError("ログインに失敗しました（メール/パスワードを確認してください）");
          } finally {
            setLoading(false);
          }
        }}
      >
        <label className="grid gap-1">
          <span className="text-sm font-medium">Email</span>
          <input
            className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="grid gap-1">
          <span className="text-sm font-medium">Password</span>
          <input
            className="h-11 rounded-xl border border-black/15 bg-transparent px-3 outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:focus:ring-white/20"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}

        <button
          className="h-11 rounded-xl bg-foreground px-4 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
          disabled={loading}
          type="submit"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </section>
  );
}

