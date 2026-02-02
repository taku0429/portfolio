import { adminDb } from "@/lib/firebase/admin";
import { defaultProfileData, normalizeProfileData, type ProfileData } from "@/lib/profile/types";

function toIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  // Firestore Timestamp (admin/client) has toDate()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyVal = value as any;
  if (typeof anyVal?.toDate === "function") return anyVal.toDate().toISOString();
  return null;
}

const COLLECTION = "sitePages";
const DOC_ID = "profile";

export async function getProfileData(): Promise<ProfileData> {
  try {
    const doc = await adminDb().collection(COLLECTION).doc(DOC_ID).get();
    if (!doc.exists) return defaultProfileData;
    const d = doc.data() as Record<string, unknown>;
    const normalized = normalizeProfileData({
      ...d,
      updatedAt: toIso(d.updatedAt),
    });
    return normalized;
  } catch {
    // If Firebase Admin isn't configured in a local environment, fall back to defaults.
    return defaultProfileData;
  }
}

export async function setProfileData(input: ProfileData) {
  const now = new Date();
  await adminDb()
    .collection(COLLECTION)
    .doc(DOC_ID)
    .set(
      {
        aboutText: input.aboutText,
        skills: input.skills,
        stackFrequently: input.stackFrequently,
        stackPolicy: input.stackPolicy,
        updatedAt: now,
      },
      { merge: true }
    );
}

