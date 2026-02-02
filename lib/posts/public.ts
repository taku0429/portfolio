import { adminDb } from "@/lib/firebase/admin";
import { markdownToHtml } from "@/lib/markdown";

export type PublicPostListItem = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  publishedAt: string;
};

export type PublicPostDetail = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  contentMd: string;
  contentHtml: string;
  publishedAt: string;
  seo?: { title?: string; description?: string };
};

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

export async function listPublicPosts(input: {
  page: number;
  perPage: number;
}): Promise<{
  items: PublicPostListItem[];
  meta: { page: number; perPage: number; total: number; totalPages: number };
}> {
  const page = Math.max(1, Math.floor(input.page || 1));
  const perPage = Math.min(50, Math.max(1, Math.floor(input.perPage || 10)));

  const now = new Date();
  const snap = await adminDb()
    .collection("posts")
    .where("publishedAt", "<=", now)
    .orderBy("publishedAt", "desc")
    .get();

  const all = snap.docs
    .map((doc) => {
      const data = doc.data() as Record<string, unknown>;
      const status = String(data.status ?? "");
      if (status !== "published") return null;
      const publishedAt = toIso(data.publishedAt);
      if (!publishedAt) return null;
      return {
        id: doc.id,
        slug: String(data.slug ?? ""),
        title: String(data.title ?? ""),
        excerpt: data.excerpt ? String(data.excerpt) : undefined,
        publishedAt,
      };
    })
    .filter(Boolean) as PublicPostListItem[];

  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const offset = (page - 1) * perPage;
  const items = all.slice(offset, offset + perPage);

  return { items, meta: { page, perPage, total, totalPages } };
}

export async function getPublicPostBySlug(
  slug: string
): Promise<PublicPostDetail | null> {
  const snap = await adminDb()
    .collection("posts")
    .where("slug", "==", slug)
    .limit(1)
    .get();

  const doc = snap.docs[0];
  if (!doc) return null;

  const data = doc.data() as Record<string, unknown>;
  if (String(data.status ?? "") !== "published") return null;

  const publishedAt = toIso(data.publishedAt);
  if (!publishedAt) return null;
  if (new Date(publishedAt).getTime() > Date.now()) return null;

  const contentMd = String(data.contentMd ?? "");

  const contentHtml = await markdownToHtml(contentMd);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const seo = (data.seo as any) ?? undefined;

  return {
    id: doc.id,
    slug: String(data.slug ?? ""),
    title: String(data.title ?? ""),
    excerpt: data.excerpt ? String(data.excerpt) : undefined,
    contentMd,
    contentHtml,
    publishedAt,
    seo:
      seo && typeof seo === "object"
        ? {
            title: typeof seo.title === "string" ? seo.title : undefined,
            description:
              typeof seo.description === "string" ? seo.description : undefined,
          }
        : undefined,
  };
}

