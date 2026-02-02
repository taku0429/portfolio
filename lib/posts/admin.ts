import { adminDb } from "@/lib/firebase/admin";

export type PostStatus = "draft" | "published" | "archived";

export type AdminPost = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  contentMd: string;
  status: PostStatus;
  publishedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  seo?: { title?: string; description?: string };
};

function toIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyVal = value as any;
  if (typeof anyVal?.toDate === "function") return anyVal.toDate().toISOString();
  return null;
}

function normalizeSlug(slug: string): string {
  return slug.trim();
}

function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export async function listAdminPosts(input: {
  page: number;
  perPage: number;
  status?: PostStatus;
}): Promise<{
  items: AdminPost[];
  meta: { page: number; perPage: number; total: number; totalPages: number };
}> {
  const page = Math.max(1, Math.floor(input.page || 1));
  const perPage = Math.min(50, Math.max(1, Math.floor(input.perPage || 20)));
  const offset = (page - 1) * perPage;

  let q = adminDb().collection("posts").orderBy("updatedAt", "desc");
  if (input.status) q = q.where("status", "==", input.status) as typeof q;

  const [pageSnap, total] = await Promise.all([
    q.offset(offset).limit(perPage).get(),
    (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const agg = await (q as any).count().get();
        return Number(agg?.data?.()?.count ?? 0);
      } catch {
        return 0;
      }
    })(),
  ]);

  const items: AdminPost[] = pageSnap.docs.map((doc) => {
    const d = doc.data() as Record<string, unknown>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const seo = (d.seo as any) ?? undefined;
    return {
      id: doc.id,
      slug: String(d.slug ?? ""),
      title: String(d.title ?? ""),
      excerpt: d.excerpt ? String(d.excerpt) : undefined,
      contentMd: String(d.contentMd ?? ""),
      status: (d.status as PostStatus) ?? "draft",
      publishedAt: toIso(d.publishedAt),
      createdAt: toIso(d.createdAt),
      updatedAt: toIso(d.updatedAt),
      seo:
        seo && typeof seo === "object"
          ? {
              title: typeof seo.title === "string" ? seo.title : undefined,
              description:
                typeof seo.description === "string" ? seo.description : undefined,
            }
          : undefined,
    };
  });

  const totalPages = total ? Math.max(1, Math.ceil(total / perPage)) : 1;
  return { items, meta: { page, perPage, total, totalPages } };
}

export async function getAdminPostById(id: string): Promise<AdminPost | null> {
  const doc = await adminDb().collection("posts").doc(id).get();
  if (!doc.exists) return null;
  const d = doc.data() as Record<string, unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const seo = (d.seo as any) ?? undefined;
  return {
    id: doc.id,
    slug: String(d.slug ?? ""),
    title: String(d.title ?? ""),
    excerpt: d.excerpt ? String(d.excerpt) : undefined,
    contentMd: String(d.contentMd ?? ""),
    status: (d.status as PostStatus) ?? "draft",
    publishedAt: toIso(d.publishedAt),
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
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

export type CreatePostInput = {
  slug: string;
  title: string;
  excerpt?: string;
  contentMd: string;
  status?: PostStatus;
  seo?: { title?: string; description?: string };
};

export async function createAdminPost(input: CreatePostInput): Promise<{ id: string }> {
  const slug = normalizeSlug(input.slug);
  if (!slug || !isValidSlug(slug)) {
    throw new Error("Invalid slug. Use lowercase letters, numbers, and hyphens.");
  }
  if (!input.title?.trim()) throw new Error("title is required");
  if (!input.contentMd?.trim()) throw new Error("contentMd is required");

  const existing = await adminDb()
    .collection("posts")
    .where("slug", "==", slug)
    .limit(1)
    .get();
  if (existing.docs[0]) {
    const err = new Error("slug already exists");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).code = "CONFLICT";
    throw err;
  }

  const now = new Date();
  const status: PostStatus = input.status ?? "draft";
  const publishedAt = status === "published" ? now : null;

  const ref = await adminDb().collection("posts").add({
    slug,
    title: input.title.trim(),
    excerpt: input.excerpt?.trim() || "",
    contentMd: input.contentMd,
    status,
    publishedAt,
    createdAt: now,
    updatedAt: now,
    seo: input.seo ?? {},
  });

  return { id: ref.id };
}

export type UpdatePostInput = Partial<CreatePostInput>;

export async function updateAdminPost(id: string, input: UpdatePostInput) {
  const patch: Record<string, unknown> = { updatedAt: new Date() };
  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.excerpt !== undefined) patch.excerpt = input.excerpt.trim();
  if (input.contentMd !== undefined) patch.contentMd = input.contentMd;
  if (input.seo !== undefined) patch.seo = input.seo;
  if (input.status !== undefined) patch.status = input.status;

  await adminDb().collection("posts").doc(id).set(patch, { merge: true });
}

export async function deleteAdminPost(id: string) {
  await adminDb().collection("posts").doc(id).delete();
}

export async function publishAdminPost(id: string, publishedAt?: string | null) {
  const at = publishedAt ? new Date(publishedAt) : new Date();
  await adminDb()
    .collection("posts")
    .doc(id)
    .set({ status: "published", publishedAt: at, updatedAt: new Date() }, { merge: true });
}

export async function unpublishAdminPost(id: string) {
  await adminDb()
    .collection("posts")
    .doc(id)
    .set({ status: "draft", publishedAt: null, updatedAt: new Date() }, { merge: true });
}

