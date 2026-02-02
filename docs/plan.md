以下、「Cursor の docs にそのまま貼れる」前提で、**ポートフォリオ（ブログ主軸 + プロフィール + お問い合わせ + 自作CMS + Markdown保存/変換 + コメント機能）**の **Plan（設計＋実装手順）** をまとめました。
※技術はあなたの流れに合わせて **Next.js + 自作CMS + DB保存（Markdown）** を前提にしています（CSSは素のCSSでもOKな構成）。

---

# ポートフォリオサイト Plan（ブログ主軸 / 自作CMS / コメント）

## 0. ゴール

* クラウドワークス等で **LP/HP制作案件を受注**するための「信頼される」ポートフォリオ
* ブログを主軸にして **集客 → 実績/プロフィール → 問い合わせ** の導線を作る
* 自作CMSで記事管理（Markdownで本文入力 → DB保存 → 公開側でHTML変換）
* コメント機能（最低限：投稿、表示、スパム対策、承認フロー）

---

## 1. 要件（MVP / 必須）

### 公開側（閲覧）

* トップページ

  * 自己紹介の短文、できること（LP/HP制作・保守等）、実績導線
  * 最新記事一覧（3〜6件）
  * お問い合わせCTA（ボタン）
* ブログ一覧

  * 記事カード（タイトル/日付/タグ/概要）
  * ページネーション
* ブログ詳細

  * Markdown → HTML 変換して表示
  * 目次（任意）
  * コメント表示・投稿
* プロフィール

  * スキル、対応範囲、使用技術、制作フロー、簡単な実績
* お問い合わせ

  * フォーム送信（メール or DB保存）
  * 送信完了ページ

### 管理側（CMS）

* 管理ログイン（ID/PW か 1ユーザー固定でもOK）
* 記事CRUD（下書き/公開/予約）
* Markdown入力・プレビュー（最低限：保存できればOK）
* コメント管理

  * 承認/非承認/削除
  * スパムっぽいのを止める仕組み（レート制限など）

---

## 2. 非機能要件（案件獲得で効く）

* SEO：

  * sitemap.xml / robots.txt
  * OGP（ブログ詳細で title/description/画像）
  * 構造化データ（Article）
* 表示速度：

  * 画像最適化、キャッシュ
* 信頼性：

  * プライバシーポリシー
  * フォーム送信の控え（自動返信 or 受付画面）
* セキュリティ：

  * 管理画面は認証必須
  * コメントはスパム対策（reCAPTCHAは後回しでも可）
  * 送信APIはレート制限

---

## 3. 画面構成（サイトマップ）

* `/` トップ
* `/blog` ブログ一覧
* `/blog/[slug]` ブログ詳細
* `/profile` プロフィール
* `/contact` お問い合わせ
* `/contact/thanks` 送信完了
* `/privacy` プライバシーポリシー
* `/admin` 管理トップ（ダッシュボード）
* `/admin/login` ログイン
* `/admin/posts` 記事一覧
* `/admin/posts/new` 記事作成
* `/admin/posts/[id]` 記事編集
* `/admin/comments` コメント管理

---

## 4. ルーティング設計（API）

### 公開API（閲覧）

* `GET /api/posts?status=published&page=1`
* `GET /api/posts/[slug]`
* `GET /api/comments?postId=xxx`（公開は「承認済みのみ」返す）

### 投稿系API（フォーム/コメント）

* `POST /api/contact`
* `POST /api/comments`

  * 受け取る：name, content, postId（+ honeypot, userAgent, ipHash）
  * 初期状態：`pending`（承認待ち）

### 管理API（CMS）

* `POST /api/admin/login`
* `POST /api/admin/logout`
* `GET /api/admin/me`
* `POST /api/admin/posts`
* `PUT /api/admin/posts/[id]`
* `DELETE /api/admin/posts/[id]`
* `GET /api/admin/comments`
* `PUT /api/admin/comments/[id]/approve`
* `DELETE /api/admin/comments/[id]`

---

## 5. DB設計（最小）

※DBは Postgres 推奨（Dockerでローカルも簡単）。ORMは Prisma が楽。

### `posts`

* `id` (uuid)
* `title` (string)
* `slug` (string unique)
* `excerpt` (string)
* `content_md` (text) ← Markdown本文をそのまま保存
* `cover_image_url` (string nullable)
* `status` (`draft` | `published` | `scheduled`)
* `published_at` (datetime nullable)
* `created_at` / `updated_at`

### `tags`（任意）

* `id`, `name`, `slug`

### `post_tags`（任意）

* `post_id`, `tag_id`

### `comments`

* `id` (uuid)
* `post_id` (fk)
* `name` (string)
* `content` (text)
* `status` (`pending` | `approved` | `rejected`)
* `ip_hash` (string)  ※生IPは保存しない
* `user_agent` (string nullable)
* `created_at`

### `contacts`

* `id`
* `name`
* `email`
* `message`
* `created_at`

### `admin_users`（簡易でOK）

* `id`
* `email`
* `password_hash`
* `created_at`

---

## 6. Markdownレンダリング方針

* DBには **Markdownをそのまま保存**
* 表示時にサーバー側で変換（例：remark/rehype）
* 対応したい要素（最低限）

  * 見出し / 箇条書き / リンク / コードブロック
* 追加したい要素（後回し）

  * 目次生成
  * シンタックスハイライト
  * 画像の自動最適化

---

## 7. コメント機能（スパム対策込みの最低ライン）

### 仕様（MVP）

* 誰でも投稿可能
* 公開表示されるのは **承認済みのみ**
* 連投対策：

  * IPハッシュ + 時間でレート制限（例：同一IPで1分に1回まで）
* Bot対策：

  * hidden項目（honeypot）で埋まってたら弾く
  * 必要なら後で reCAPTCHA

---

## 8. UI/導線（案件獲得向けの勝ちパターン）

トップに必ず置く：

* 「何ができるか」3点（例：LP制作 / コーポレートサイト / 保守運用）
* 実績（2〜5件。なければ架空のサンプルでもOK）
* 制作の流れ（ヒアリング→デザイン→実装→公開→保守）
* CTA：お問い合わせ、または「無料相談」

ブログの役割：

* 「こういう課題をこう解決した」記事を増やす
  例：表示速度改善、フォーム導入、SEO、レスポンシブ、運用しやすい設計

---

## 9. 実装ステップ（そのままタスク化）

### Phase 1：土台（MVP）

1. Next.js プロジェクト作成
2. DB（Docker Postgres） + Prisma セットアップ
3. posts/comments/contacts/admin_users の schema 作成 → migrate
4. 公開ページ作成：`/ /blog /blog/[slug] /profile /contact`
5. Markdownレンダリング導入（詳細ページ）
6. コメント投稿API + 表示（承認済みのみ）
7. お問い合わせフォーム（POSTしてDB保存 or メール送信）
8. `/admin/login` + セッション（JWTでもcookieでもOK）
9. 管理画面：記事CRUD（Markdown入力して保存）
10. コメント管理：承認/削除

### Phase 2：品質アップ（案件獲得に直結）

1. OGP / meta / sitemap / robots
2. ブログ一覧のページネーション
3. タグ導入（任意）
4. 目次生成（任意）
5. 画像アップロード（Cloudflare R2等は後回しでもOK）
6. フォーム自動返信メール（任意）
7. 実績ページ追加（任意：`/works`）

---

## 10. ディレクトリ案（Next.js App Router想定）

* `app/`

  * `(public)/`

    * `page.tsx`（トップ）
    * `blog/page.tsx`
    * `blog/[slug]/page.tsx`
    * `profile/page.tsx`
    * `contact/page.tsx`
    * `contact/thanks/page.tsx`
    * `privacy/page.tsx`
  * `admin/`

    * `login/page.tsx`
    * `page.tsx`
    * `posts/page.tsx`
    * `posts/new/page.tsx`
    * `posts/[id]/page.tsx`
    * `comments/page.tsx`
  * `api/`

    * `posts/route.ts`
    * `posts/[slug]/route.ts`
    * `comments/route.ts`
    * `contact/route.ts`
    * `admin/login/route.ts`
    * `admin/logout/route.ts`
    * `admin/posts/route.ts`
    * `admin/posts/[id]/route.ts`
    * `admin/comments/route.ts`
* `lib/`

  * `db.ts`（Prisma）
  * `markdown.ts`（md→html）
  * `auth.ts`（admin認証）
  * `rateLimit.ts`
* `styles/`（素のCSS運用ならここ）
* `prisma/schema.prisma`
* `docker-compose.yml`（db）

---

## 11. 公開（デプロイ）方針

* Vercelでも自前サーバーでもOK（あなたは自前サーバー運用も視野にあるので選べる構成にする）
* 最初は楽な順：

  * **Vercel + Postgres（Supabase/Neon等）**
* 自前なら：

  * Docker Compose で `web + db`
  * Nginx リバプロ + SSL（Let’s Encrypt）

---

## 12. 最低限「載せておくと勝率が上がる」コンテンツ

* プロフィール：対応可能範囲（料金は「目安」でもOK）
* 実績：2〜3個（架空でも制作物として出せるならOK）
* ブログ：まず5本

  * 「LP制作で見ているポイント」
  * 「フォーム実装（スパム対策含む）」
  * 「SEOの最低限（title/OGP/sitemap）」
  * 「表示速度でやったこと」
  * 「更新しやすいCMS設計」

---

# すぐ着手する順番（迷わない用）

1. ルーティングだけ全部作る（見た目は仮）
2. DB/Prisma入れる
3. CMS（記事作成→保存→公開表示）を通す
4. コメント（pending→admin承認→表示）を通す
5. お問い合わせを通す
6. SEOと実績導線を足す
