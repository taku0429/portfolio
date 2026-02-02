"use client";

import { firebaseAuth } from "@/lib/firebase/client";

export async function getIdTokenOrNull(): Promise<string | null> {
  const user = firebaseAuth.currentUser;
  if (!user) return null;
  return await user.getIdToken();
}

