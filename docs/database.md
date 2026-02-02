以下は、あなたが作ろうとしている **「ポートフォリオ＋ブログ（CMS管理・Markdown保存・コメント機能）＋プロフィール固定ページ＋お問い合わせ」** を前提にした **データベース設計書（docsにそのまま貼れるMarkdown）** です。
※DBは MySQL / PostgreSQL どちらでも通る“概念設計＋論理設計”にしてあります（型は一般的なものを採用）。

---

# データベース設計書（Portfolio CMS + Blog + Comments + Contact）

## 1. 目的

* ブログ記事をCMSで管理（本文はMarkdownで保存）
* 公開側ではMarkdownをHTML等に変換して表示
* 記事に対するコメント投稿（公開前提だが**モデレーション可能**）
* プロフィールページ・お問い合わせページを提供
* 管理者（あなた）が記事投稿/編集/公開/コメント管理できる

---

## 2. 前提・用語

* **公開状態**: `draft / published / archived`
* **Markdown本文**: `content_md` に保存
* **HTMLキャッシュ**: レンダリング結果を `content_html` に保持（任意・高速化）
* **ソフトデリート**: `deleted_at` による論理削除
* **スラッグ**: URL用識別子（例: `/blog/my-first-post`）

---

## 3. ER（テキストERD）

* `users` 1 ─ N `posts`
* `users` 1 ─ N `works`
* `posts` 1 ─ N `comments`
* `posts` N ─ N `tags`（中間: `post_tags`）
* `users` 1 ─ N `post_revisions`（任意）
* `site_pages`（固定ページ：プロフィール等）
* `contact_messages`（お問い合わせ）
* `media_assets`（画像等：任意）

---

## 4. テーブル一覧

| テーブル名              | 役割                |
| ------------------ | ----------------- |
| `users`            | 管理者/執筆者アカウント      |
| `posts`            | ブログ記事（Markdown保存） |
| `works`            | 実績（Markdown保存）       |
| `post_revisions`   | 記事の履歴（任意だが強い）     |
| `comments`         | コメント（モデレーション対応）   |
| `tags`             | タグマスタ             |
| `post_tags`        | 記事×タグ中間           |
| `site_pages`       | 固定ページ（プロフィール等）    |
| `contact_messages` | お問い合わせフォーム受信      |
| `media_assets`     | 画像・添付など（任意）       |

---

## 5. テーブル定義（論理設計）

### 5.1 `users`

管理画面ログイン用（最小構成）

| カラム             |            型 | NULL | 制約/備考               |
| --------------- | -----------: | :--: | ------------------- |
| `id`            |       bigint |  NO  | PK                  |
| `name`          | varchar(100) |  NO  | 表示名                 |
| `email`         | varchar(255) |  NO  | UNIQUE              |
| `password_hash` | varchar(255) |  NO  | ハッシュ化済み             |
| `role`          |  varchar(20) |  NO  | `admin / editor` など |
| `created_at`    |     datetime |  NO  |                     |
| `updated_at`    |     datetime |  NO  |                     |
| `last_login_at` |     datetime |  YES |                     |

**推奨INDEX**

* `UNIQUE(email)`

---

### 5.2 `posts`

記事本体（Markdownを保存し、公開側に出す中核）

| カラム                    |             型 | NULL | 制約/備考                      |
| ---------------------- | ------------: | :--: | -------------------------- |
| `id`                   |        bigint |  NO  | PK                         |
| `author_id`            |        bigint |  NO  | FK → `users.id`            |
| `title`                |  varchar(200) |  NO  |                            |
| `slug`                 |  varchar(200) |  NO  | UNIQUE（URL用）               |
| `excerpt`              |  varchar(500) |  YES | 一覧用の短文                     |
| `content_md`           | text/longtext |  NO  | Markdown本文                 |
| `content_html`         | text/longtext |  YES | 変換後HTMLキャッシュ（任意）           |
| `status`               |   varchar(20) |  NO  | `draft/published/archived` |
| `published_at`         |      datetime |  YES | 公開日時（予約公開にも使える）            |
| `cover_image_asset_id` |        bigint |  YES | FK → `media_assets.id`（任意） |
| `seo_title`            |  varchar(255) |  YES |                            |
| `seo_description`      |  varchar(300) |  YES |                            |
| `view_count`           |        bigint |  NO  | default 0                  |
| `created_at`           |      datetime |  NO  |                            |
| `updated_at`           |      datetime |  NO  |                            |
| `deleted_at`           |      datetime |  YES | ソフトデリート                    |

**推奨INDEX**

* `UNIQUE(slug)`
* `INDEX(status, published_at)`
* `INDEX(author_id, created_at)`
* `INDEX(deleted_at)`

---

### 5.3 `works`

実績（案件獲得の主戦場）。構造は `posts` とほぼ同じでOK。

| カラム            |             型 | NULL | 制約/備考                      |
| -------------- | ------------: | :--: | -------------------------- |
| `id`           |        bigint |  NO  | PK                         |
| `author_id`    |        bigint |  NO  | FK → `users.id`            |
| `title`        |  varchar(200) |  NO  |                            |
| `slug`         |  varchar(200) |  NO  | UNIQUE（URL用）               |
| `summary`      |  varchar(500) |  YES | 一覧用の短文                     |
| `content_md`   | text/longtext |  NO  | Markdown本文                 |
| `content_html` | text/longtext |  YES | 変換後HTMLキャッシュ（任意）           |
| `status`       |   varchar(20) |  NO  | `draft/published/archived` |
| `published_at` |      datetime |  YES | 公開日時                       |
| `created_at`   |      datetime |  NO  |                            |
| `updated_at`   |      datetime |  NO  |                            |
| `deleted_at`   |      datetime |  YES | ソフトデリート                    |

**推奨INDEX**

* `UNIQUE(slug)`
* `INDEX(status, published_at)`
* `INDEX(author_id, created_at)`
* `INDEX(deleted_at)`

---

### 5.4 `post_revisions`（任意・おすすめ）

記事の編集履歴（事故防止・巻き戻し・差分比較）

| カラム          |             型 | NULL | 制約/備考           |
| ------------ | ------------: | :--: | --------------- |
| `id`         |        bigint |  NO  | PK              |
| `post_id`    |        bigint |  NO  | FK → `posts.id` |
| `editor_id`  |        bigint |  NO  | FK → `users.id` |
| `title`      |  varchar(200) |  NO  | 当時のタイトル         |
| `content_md` | text/longtext |  NO  | 当時の本文           |
| `created_at` |      datetime |  NO  |                 |

**推奨INDEX**

* `INDEX(post_id, created_at)`

---

### 5.5 `comments`

コメント投稿（公開/非公開/スパム/削除などの状態管理）

| カラム            |            型 | NULL | 制約/備考                            |
| -------------- | -----------: | :--: | -------------------------------- |
| `id`           |       bigint |  NO  | PK                               |
| `post_id`      |       bigint |  NO  | FK → `posts.id`                  |
| `parent_id`    |       bigint |  YES | 返信用（ツリー）FK → `comments.id`       |
| `display_name` | varchar(100) |  NO  | 投稿者名（匿名可なら “匿名” など）              |
| `email`        | varchar(255) |  YES | 返信不要なら保存しない設計も可                  |
| `content`      |         text |  NO  | コメント本文                           |
| `ip_hash`      |  varchar(64) |  YES | 直接IPを持たずハッシュ保存推奨                 |
| `user_agent`   | varchar(255) |  YES | スパム対策に任意                         |
| `status`       |  varchar(20) |  NO  | `pending/approved/rejected/spam` |
| `approved_at`  |     datetime |  YES |                                  |
| `created_at`   |     datetime |  NO  |                                  |
| `updated_at`   |     datetime |  NO  |                                  |
| `deleted_at`   |     datetime |  YES |                                  |

**推奨INDEX**

* `INDEX(post_id, created_at)`
* `INDEX(post_id, status, created_at)`
* `INDEX(parent_id)`
* `INDEX(deleted_at)`

---

### 5.6 `tags`

タグマスタ（記事の分類に使う）

| カラム          |           型 | NULL | 制約/備考  |
| ------------ | ----------: | :--: | ------ |
| `id`         |      bigint |  NO  | PK     |
| `name`       | varchar(50) |  NO  | UNIQUE |
| `slug`       | varchar(60) |  NO  | UNIQUE |
| `created_at` |    datetime |  NO  |        |

**推奨INDEX**

* `UNIQUE(name)`
* `UNIQUE(slug)`

---

### 5.7 `post_tags`（中間）

| カラム          |        型 | NULL | 制約/備考           |
| ------------ | -------: | :--: | --------------- |
| `post_id`    |   bigint |  NO  | FK → `posts.id` |
| `tag_id`     |   bigint |  NO  | FK → `tags.id`  |
| `created_at` | datetime |  NO  |                 |

**制約**

* `PRIMARY KEY(post_id, tag_id)`

**推奨INDEX**

* `INDEX(tag_id)`

---

### 5.8 `site_pages`

固定ページ（プロフィール・利用規約・プライバシーポリシー等もここで統一可能）

| カラム            |             型 | NULL | 制約/備考                           |
| -------------- | ------------: | :--: | ------------------------------- |
| `id`           |        bigint |  NO  | PK                              |
| `key`          |   varchar(50) |  NO  | UNIQUE（例: `profile`, `contact`） |
| `title`        |  varchar(200) |  NO  |                                 |
| `content_md`   | text/longtext |  NO  | Markdown                        |
| `content_html` | text/longtext |  YES | キャッシュ任意                         |
| `status`       |   varchar(20) |  NO  | `draft/published`               |
| `updated_by`   |        bigint |  YES | FK → `users.id`                 |
| `created_at`   |      datetime |  NO  |                                 |
| `updated_at`   |      datetime |  NO  |                                 |

**推奨INDEX**

* `UNIQUE(key)`
* `INDEX(status)`

---

### 5.9 `contact_messages`

お問い合わせフォーム保存（管理画面で確認）

| カラム          |            型 | NULL | 制約/備考                       |
| ------------ | -----------: | :--: | --------------------------- |
| `id`         |       bigint |  NO  | PK                          |
| `name`       | varchar(100) |  NO  |                             |
| `email`      | varchar(255) |  NO  |                             |
| `subject`    | varchar(200) |  YES |                             |
| `message`    |         text |  NO  |                             |
| `status`     |  varchar(20) |  NO  | `new/in_progress/done/spam` |
| `admin_note` |         text |  YES | 対応メモ                        |
| `created_at` |     datetime |  NO  |                             |
| `handled_at` |     datetime |  YES |                             |

**推奨INDEX**

* `INDEX(status, created_at)`
* `INDEX(email)`

---

### 5.10 `media_assets`（任意）

画像アップロード・OGP画像・記事カバー画像などに使う

| カラム             |            型 | NULL | 制約/備考           |
| --------------- | -----------: | :--: | --------------- |
| `id`            |       bigint |  NO  | PK              |
| `owner_id`      |       bigint |  YES | FK → `users.id` |
| `storage_key`   | varchar(255) |  NO  | S3/ローカル等のパス     |
| `original_name` | varchar(255) |  YES |                 |
| `mime_type`     | varchar(100) |  YES |                 |
| `size_bytes`    |       bigint |  YES |                 |
| `width`         |          int |  YES |                 |
| `height`        |          int |  YES |                 |
| `created_at`    |     datetime |  NO  |                 |

**推奨INDEX**

* `INDEX(owner_id, created_at)`
* `UNIQUE(storage_key)`（運用次第）

---

## 6. データ整合性ルール（重要）

* `posts.author_id` は必須（投稿者は必ず存在）
* `posts.status = published` の場合は `published_at` を必須にする運用（アプリ側バリデーション）
* `comments.status` の初期値は `pending` 推奨（スパム対策）
* 公開側の一覧・詳細取得では `deleted_at IS NULL` を必ず付ける
* `slug` は重複不可（URL衝突回避）

---

## 7. 代表的なクエリ要件（インデックス設計の根拠）

* 公開記事一覧（新しい順、タグ絞り込み）
* 記事詳細（slugで1件）
* コメント一覧（post_idでapprovedのみ）
* お問い合わせ一覧（statusで絞る）
* 管理画面：下書き一覧（status=draft）

---

## 8. オプション（後から追加しやすい拡張）

* カテゴリ：`categories`, `post_categories` を追加（タグと同様）
* いいね：`post_likes`（IPハッシュ or user_id）
* 画像をMarkdown内に埋め込む：`media_assets` と紐付け
* 検索：`posts.search_text`（タイトル+本文から生成）や全文検索（Postgres FTS等）

---

## 9. 最小構成（まず動かすなら）

最初に実装する最小テーブルはこれでOK：

* `users`
* `posts`
* `comments`
* `site_pages`
* `contact_messages`

タグ・履歴・メディアは後から追加できます（設計は上で互換性あり）。
