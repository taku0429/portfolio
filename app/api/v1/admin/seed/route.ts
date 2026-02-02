import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/adminGuard";
import { adminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";

type DemoPost = {
  slug: string;
  title: string;
  excerpt: string;
  contentMd: string;
  daysAgo: number;
  seo?: { title?: string; description?: string };
};

function dateDaysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

const demoPosts: DemoPost[] = [
  {
    slug: "about-this-portfolio",
    title: "このポートフォリオについて",
    excerpt:
      "設計の方針と、見た目だけで終わらせないための工夫（運用/改善）をまとめます。",
    daysAgo: 14,
    seo: {
      title: "このポートフォリオについて",
      description:
        "設計の方針と、見た目だけで終わらせないための工夫（運用/改善）をまとめます。",
    },
    contentMd: `# このポートフォリオについて

このサイトは **ポートフォリオ** と **ブログ** を一体で運用できるように作っています。

## 目的

- 制作物や得意領域を分かりやすく伝える
- ブログで「考え方・こだわり」を残す
- お問い合わせにつなげる

## こだわり

- 表示はMarkdownをHTMLに変換して安全にレンダリング
- 公開条件（公開日時など）を守って記事を出す
- 小さく作って、反応を見ながら改善していく

> デモ記事なので、あとで自由に編集/削除してください。
`,
  },
  {
    slug: "ui-design-notes",
    title: "落ち着いたUIにするためのメモ",
    excerpt:
      "派手すぎない配色・余白・読みやすさのバランスをどう作るかのメモです。",
    daysAgo: 9,
    seo: {
      title: "落ち着いたUIにするためのメモ",
      description:
        "派手すぎない配色・余白・読みやすさのバランスをどう作るかのメモです。",
    },
    contentMd: `# 落ち着いたUIにするためのメモ

## 方針

- 彩度を落としたアクセント（インディゴ/スレート/シアン）
- 影は弱め、境界線で階層を作る
- 文章は **行間** と **最大幅** を優先する

## チェックリスト

- [ ] 見出しのサイズ差は十分か
- [ ] CTA（押してほしいボタン）が目立つか
- [ ] ダークモードでも読みやすいか

## コード例

\`\`\`ts
export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
\`\`\`
`,
  },
  {
    slug: "sample-markdown",
    title: "Markdown表示のサンプル",
    excerpt:
      "見出し、リスト、リンク、コードなど、よく使うMarkdown要素の見え方を確認できます。",
    daysAgo: 5,
    seo: {
      title: "Markdown表示のサンプル",
      description:
        "見出し、リスト、リンク、コードなど、よく使うMarkdown要素の見え方を確認できます。",
    },
    contentMd: `# Markdown表示のサンプル

リンク: [Next.js](https://nextjs.org/)

## リスト

1. まずは小さく作る
2. 公開して反応を見る
3. 改善を積み重ねる

## 引用

> 迷ったら「読みやすさ」を優先する

## テーブル

| 項目 | 方針 |
|---|---|
| 色 | 落ち着いたトーン |
| 余白 | 広め |
| 動き | さりげなく |
`,
  },
];

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const col = adminDb().collection("posts");
  const now = new Date();

  let inserted = 0;
  let skipped = 0;
  const ids: string[] = [];

  for (const p of demoPosts) {
    const existing = await col.where("slug", "==", p.slug).limit(1).get();
    if (existing.docs[0]) {
      skipped += 1;
      continue;
    }

    const ref = await col.add({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      contentMd: p.contentMd,
      status: "published",
      publishedAt: dateDaysAgo(p.daysAgo),
      createdAt: now,
      updatedAt: now,
      seo: p.seo ?? {},
    });

    inserted += 1;
    ids.push(ref.id);
  }

  return Response.json({ ok: true, data: { inserted, skipped, ids } });
}

