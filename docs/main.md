# ポートフォリオ＋ブログ（自作CMS）設計書 v1.0

## 1. 目的 / ゴール

### 目的

* LP/HP制作案件の受注に繋がる「信頼・実績・問い合わせ導線」を持つWebサイトを構築する
* ブログ（Markdown）で継続的に発信し、検索流入→問い合わせを生む
* 自作CMSで記事・実績・コメント承認を管理できるようにする

### ゴール（MVP）

* 公開サイト：トップ / ブログ一覧 / 記事詳細 / プロフィール / お問い合わせ
* 管理画面：ログイン / 記事CRUD / コメント承認
* 記事はMarkdown保存 → 表示時に安全にHTML変換
* コメントは承認制（スパム対策込み）

---

## 2. スコープ

### 実装する

* ポートフォリオ（実績）ページ（一覧＋詳細）
* ブログ（Markdown投稿、一覧、詳細、タグ）
* コメント機能（承認制、削除、スパム対策）
* お問い合わせフォーム（送信＋サンクス）
* SEO基本（OGP、sitemap、robots、構造化データは可能なら）

### 今回は後回し（v1.1以降）

* ユーザー登録公開、ログイン必須コメント
* 画像アップロード（記事内画像）
* 検索（全文検索）
* 多言語化
* 有料記事/課金など

---

## 3. 想定ユーザーと権限

### 公開ユーザー（Visitors）

* 記事閲覧
* コメント投稿（承認待ち）
* お問い合わせ送信
* 実績閲覧

### 管理者（Admin）

* 記事の作成/編集/公開/下書き
* コメントの承認/非承認/削除
* 実績の作成/編集/公開
* サイト設定（プロフィール、OGP等）

---

## 4. 画面一覧（ルーティング）

## 4.1 公開側（Visitors）

* `/`

  * トップ（サービス概要・強み・実績導線・問い合わせ導線・最新記事）
* `/works`

  * 実績一覧
* `/works/[slug]`

  * 実績詳細
* `/blog`

  * ブログ一覧（ページング/タグ導線）
* `/blog/[slug]`

  * 記事詳細（Markdown→HTML表示、コメント表示/投稿）
* `/blog/tag/[tag]`

  * タグ別一覧
* `/profile`

  * プロフィール
* `/contact`

  * お問い合わせフォーム
* `/contact/thanks`

  * 送信完了
* `/privacy`

  * プライバシーポリシー
* `/sitemap.xml`

  * サイトマップ（動的生成）
* `/robots.txt`

## 4.2 管理側（Admin）

* `/admin/login`

  * 管理者ログイン
* `/admin`

  * ダッシュボード（下書き数、未承認コメント数、最近の投稿）
* `/admin/posts`

  * 記事一覧（draft/publishedフィルタ）
* `/admin/posts/new`

  * 記事新規作成（Markdownエディタ）
* `/admin/posts/[id]/edit`

  * 記事編集
* `/admin/comments`

  * コメント管理（承認/削除）
* `/admin/works`

  * 実績一覧/管理
* `/admin/works/new`

  * 実績新規
* `/admin/works/[id]/edit`

  * 実績編集
* `/admin/settings`

  * サイト設定

---

## 5. データ設計（DB）

※DBは任意（MySQL / PostgreSQL / Firestore など）。以下はRDB想定の論理設計。

### 5.1 posts（ブログ記事）

* `id` (PK)
* `slug` (UNIQUE) … URL用
* `title`
* `excerpt` … 一覧用要約（任意）
* `content_md` … Markdown本文
* `content_html` … 生成キャッシュ（任意：表示高速化）
* `status` … `draft | published`
* `tags` … 配列 or 中間テーブル（最初はCSVでも可）
* `cover_image_url` … OGP/アイキャッチ（任意）
* `published_at` … 公開日時
* `created_at`
* `updated_at`

#### ルール

* 公開記事は `status=published` かつ `published_at <= now`
* slugは英小文字＋ハイフン推奨（日本語slugは避ける）

### 5.2 comments（コメント）

* `id` (PK)
* `post_id` (FK -> posts.id)
* `name` … 表示名
* `email` … 通知用（基本は保存するなら暗号化/ハッシュ検討）
* `content`
* `status` … `pending | approved | rejected | spam`
* `ip_hash` … レート制限用（IPの生値は保存しない方針でも可）
* `user_agent` … 任意
* `created_at`
* `updated_at`

#### ルール

* 公開表示は `status=approved` のみ
* 新規投稿は必ず `pending`
* コメント編集は基本不可（削除・非表示のみ）

### 5.3 works（実績）

* `id` (PK)
* `slug` (UNIQUE)
* `title`
* `summary`
* `content_md` … 実績詳細（Markdown）
* `status` … `draft | published`
* `published_at`
* `created_at`
* `updated_at`

### 5.4 admin_users（管理者）

* `id`
* `email` (UNIQUE)
* `password_hash`（パスワードログインの場合）
* `role` … `admin`
* `created_at`
* `updated_at`

### 5.5 settings（サイト設定）

* `id` (固定で1レコード運用でも可)
* `site_title`
* `site_description`
* `profile_md`
* `social_links`（JSON）
* `ogp_default_image_url`
* `updated_at`

---

## 6. API設計

## 6.1 公開API

### コメント取得

* `GET /api/comments?postSlug=xxx`
* Response: `approved` のみ返す

### コメント投稿

* `POST /api/comments`
* Body:

  * `postSlug`
  * `name`
  * `email`（任意、保存するなら運用注意）
  * `content`
  * `honeypot`（空であるべき）
* Server側処理：

  * バリデーション（文字数、禁止文字）
  * レート制限（IPハッシュ/時間）
  * スパム判定（簡易：URL数、NGワード、投稿間隔）
  * `pending` で保存

## 6.2 管理API（要認証）

### 記事CRUD

* `GET /api/admin/posts`
* `POST /api/admin/posts`
* `PUT /api/admin/posts/[id]`
* `DELETE /api/admin/posts/[id]`

### コメント管理

* `GET /api/admin/comments?status=pending`
* `PUT /api/admin/comments/[id]`（approve/reject/spam）
* `DELETE /api/admin/comments/[id]`

### 実績CRUD

* `GET /api/admin/works`
* `POST /api/admin/works`
* `PUT /api/admin/works/[id]`
* `DELETE /api/admin/works/[id]`

---

## 7. 認証・認可（Admin）

### 方針

* `/admin/**` はログイン必須
* 認証は以下のどれかで実装（順に簡単）

  1. アプリ内ログイン（セッション/ JWT）
  2. Basic認証（最短。ただし運用/UX弱い）
  3. 外部Auth（後回しでOK）

### ルール

* 管理APIは必ずサーバー側で認証チェック
* ブラウザ側だけのガードにしない（API直叩きを防げない）

---

## 8. Markdownレンダリング設計（重要）

### 方針

* DBには `content_md` を保存
* 表示時に **安全なHTML** に変換（XSS対策）
* HTMLの生埋め込みは原則無効（許可するタグを絞るならホワイトリスト）

### 追加仕様（推奨）

* 見出しから目次生成（h2/h3）
* コードブロックハイライト
* 外部リンクに `rel="noopener noreferrer"` を付与
* 画像は最初はURLのみ許可（アップロードは後回し）

---

## 9. コメント機能（承認制）仕様

### 表示

* 記事詳細にコメント一覧を表示（approvedのみ）
* 件数が多い場合はページング（v1は省略可）

### 投稿

* 未ログイン投稿OK（MVP）
* 送信後の表示：

  * 「承認後に公開されます」を表示

### スパム対策（MVPで必須）

* honeypot
* レート制限（例：同一IPハッシュで一定時間に連投不可）
* NGワード/URL数制限
* 承認制（pending）

---

## 10. SEO/OGP/インデックス

### 必須

* 各ページのtitle/description
* 記事詳細はOGP（title/description/og:image）
* `sitemap.xml` 生成（公開記事・公開実績のみ）
* `robots.txt`
* canonical設定（重複URL対策）

### できれば

* JSON-LD（Article / Breadcrumb）
* パンくずUI

---

## 11. お問い合わせフォーム仕様

### 画面

* `/contact` 入力
* `/contact/thanks` 完了

### フォーム項目（MVP）

* 名前
* メール
* 相談内容
* 任意：予算/納期

### 送信仕様

* スパム対策（honeypot + レート制限）
* 自動返信（可能なら）
* 管理者通知（メール or DB保存）

---

## 12. UI/UX要件（案件獲得目的）

### トップページ（重要）

* 何ができるか（LP/HP制作、改修、保守）
* 実績のカード（3件程度）
* 料金目安（最低1つ）
* 制作の流れ（短く）
* CTA（問い合わせボタン）を複数箇所

### 実績ページ

* 目的 / 課題 / 工夫 / 担当範囲 / 制作期間 を必ず記載

### ブログ

* 一覧：タイトル、日付、タグ、要約
* 詳細：目次、読みやすい余白、コードブロック

---

## 13. 非機能要件

* 表示速度：画像最適化、遅延読み込み
* セキュリティ：XSS/CSRF、管理画面保護、レート制限
* 運用：記事は下書き→公開のフロー必須
* 障害時：フォーム送信失敗時のリトライ導線

---

## 14. 開発タスク（MVP順）

1. ルーティング骨格（公開/管理）
2. DBスキーマ作成（posts/comments/works/admin_users）
3. Admin認証（最短でOK）
4. 記事CRUD（Markdown保存）
5. Markdownレンダリング（安全化）
6. 公開ブログ（一覧/詳細）
7. コメント投稿＋承認画面
8. 実績CRUD＋公開表示
9. お問い合わせフォーム＋サンクス
10. SEO（OGP/sitemap/robots）

---

## 15. MVP完了の受け入れ基準

* 管理画面で記事を作成→公開→公開側で表示できる
* 記事はMarkdownで記述でき、XSS対策されたHTMLで表示される
* コメントは投稿でき、管理画面で承認したものだけ表示される
* 問い合わせフォームが送信でき、完了画面が表示される
* sitemap/robotsが出力され、公開記事だけがインデックス対象になる

---

## 16. メモ（実装の注意点）

* slugはユニークにし、変更時はリダイレクト検討（v1は後回し可）
* コメントのemail保存は慎重に（保存するなら目的と保護を明確化）
* 管理画面の権限チェックは「ページ」だけでなく「API」で必ず実施

---

必要なら次に、**「Next.js app routerのディレクトリ構成（/app 配下）＋各routeのファイル一覧」**まで、この設計書に追記した版も出します。今の構成は app router 前提で進める感じでOK？（pages routerでも同じ思想で組めます）
