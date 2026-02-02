# 実装Plan（ポートフォリオ + ブログCMS）

この `plan.md` は **実装の進め方（タスク順/Phase分け）** に特化します。仕様の正本は以下です。

- 全体像/ルーティング: `docs/main.md`
- DB設計: `docs/database.md`
- API設計: `docs/api.md`
- UI設計: `docs/ui.md`

---

## 0. 前提（このPlanが想定する構成）

- Next.js（App Router想定）
- 記事/実績の本文は **MarkdownをDBに保存**（`content_md`）
- 表示時に **安全なHTMLへ変換**（XSS対策）
- コメントは **承認制**（`pending -> approved`）
- APIは原則 `/api/v1`（versioning前提）

---

## 1. Phase 0（最初に固定するもの）

- [ ] 公開URL（`docs/main.md` のルーティング）が確定している
- [ ] API Base Path を `/api/v1` に統一する
- [ ] DBの正本を `docs/database.md` として運用する

---

## 2. Phase 1（MVP：縦に1本通す）

目標: **「記事を作る → 公開する → 公開側で安全に表示される」** を最短で通す。

- [ ] Next.js プロジェクト作成
- [ ] DBセットアップ（例：Postgres + Prisma / Docker）
- [ ] 最小スキーマ作成 → migrate（`users`, `posts`, `comments`, `contact_messages` など）
- [ ] 公開ページの骨格（見た目は仮でOK）
  - [ ] `/`（最新記事の導線だけ）
  - [ ] `/blog`（一覧）
  - [ ] `/blog/[slug]`（詳細）
  - [ ] `/profile`
  - [ ] `/contact` → `/contact/thanks`
- [ ] Markdownレンダリング（詳細ページ）
  - [ ] 許可タグ/危険HTMLの扱いを決める（XSS対策）
- [ ] 管理ログイン（最短の方式でOK）
  - [ ] `/admin/login` → `/admin`
- [ ] 管理：記事CRUD（下書き→公開）
  - [ ] slugの一意性
  - [ ] 公開条件（`published_at <= now`）の徹底

---

## 3. Phase 2（MVP：コメント/お問い合わせを通す）

目標: **「投稿→保存→管理で承認→公開側に表示」** の運用ができる状態。

- [ ] 公開：コメント投稿（`pending` 保存）
  - [ ] honeypot
  - [ ] レート制限（IPハッシュ + 時間）
  - [ ] URL数/NGワード等の簡易スパム判定
- [ ] 管理：コメント承認/削除（`approved` のみ公開表示）
- [ ] お問い合わせフォーム
  - [ ] 送信（DB保存 or メール）
  - [ ] スパム対策（honeypot + レート制限）
  - [ ] 管理者通知（最低どれか1つ）

---

## 4. Phase 3（実績/SEO：案件獲得に直結）

- [ ] 実績（Works）
  - [ ] `/works`（一覧）
  - [ ] `/works/[slug]`（詳細）
  - [ ] 管理：実績CRUD
- [ ] SEO
  - [ ] OGP（記事詳細）
  - [ ] `sitemap.xml`（公開記事/公開実績のみ）
  - [ ] `robots.txt`
  - [ ] canonical

---

## 5. ディレクトリ案（Next.js App Router想定）

実装の置き場所を迷わない用の例です（最終形はプロジェクトに合わせて調整）。

- `app/`
  - `(public)/`
    - `page.tsx`（トップ）
    - `blog/page.tsx`
    - `blog/[slug]/page.tsx`
    - `works/page.tsx`
    - `works/[slug]/page.tsx`
    - `profile/page.tsx`
    - `contact/page.tsx`
    - `contact/thanks/page.tsx`
    - `privacy/page.tsx`
  - `admin/`
    - `login/page.tsx`
    - `page.tsx`
    - `posts/page.tsx`
    - `posts/new/page.tsx`
    - `posts/[id]/edit/page.tsx`
    - `works/page.tsx`
    - `works/new/page.tsx`
    - `works/[id]/edit/page.tsx`
    - `comments/page.tsx`
    - `settings/page.tsx`
  - `api/`
    - `v1/`
      - `posts/route.ts`
      - `posts/[slug]/route.ts`
      - `posts/[postId]/comments/route.ts`
      - `contact/route.ts`
      - `admin/auth/login/route.ts`
      - `admin/auth/logout/route.ts`
      - `admin/posts/route.ts`
      - `admin/posts/[id]/route.ts`
      - `admin/comments/route.ts`
      - `admin/comments/[id]/approve/route.ts`
      - `admin/works/route.ts`
      - `admin/works/[id]/route.ts`
- `lib/`
  - `db.ts`（ORM/接続）
  - `markdown.ts`（md→html）
  - `auth.ts`（admin認証）
  - `rateLimit.ts`

---

## 6. 完了チェック（MVPの最低ライン）

- [ ] 記事：作成→公開→公開側表示
- [ ] Markdown：危険HTMLを含めてもXSSにならない
- [ ] コメント：投稿→承認→公開側表示（未承認は表示されない）
- [ ] お問い合わせ：送信→完了画面→管理者が内容を確認できる
