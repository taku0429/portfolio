"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { User } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";

export function AdminGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = firebaseAuth.onAuthStateChanged((u) => {
      setUser(u);
      setReady(true);
    });
    return () => unsub();
  }, []);

  const email = useMemo(() => user?.email ?? null, [user]);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/admin/login");
  }, [ready, user, router]);

  if (!ready) {
    return (
      <div className="rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-black">
        <p className="text-sm text-black/70 dark:text-white/70">Loading…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-6 py-4 dark:border-white/10 dark:bg-black">
        <p className="text-sm text-black/70 dark:text-white/70">
          Signed in as <span className="font-medium">{email ?? "unknown"}</span>
        </p>
        <button
          type="button"
          className="rounded-full border border-black/15 px-4 py-2 text-sm hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
          onClick={async () => {
            await firebaseAuth.signOut();
            router.replace("/admin/login");
          }}
        >
          Sign out
        </button>
      </div>
      {children}
    </div>
  );
}

