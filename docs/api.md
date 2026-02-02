

# API設計書（Portfolio Blog CMS）

## 1. 概要

### 1.1 目的

* 公開ブログ（記事一覧・詳細・検索）を提供
* 実績（Works）の公開（一覧・詳細）を提供
* 自作CMS（記事/実績CRUD、タグ（カテゴリは任意）、コメント管理）を提供
* お問い合わせフォーム送信を提供
* コメント投稿（公開側）を提供（スパム対策込み）

### 1.2 前提

* Base URL: `https://example.com`
* API Base Path: `/api/v1`
* Content-Type: `application/json; charset=utf-8`
* 認証方式：管理系のみ **Bearer Token（JWT）**
* 日付形式：ISO 8601（例 `2026-02-02T10:00:00Z`）
* MarkdownはDBに **生Markdown** として保存し、表示APIで **HTMLへ変換した結果** も返す（キャッシュ推奨）

---

## 2. 認証・権限

### 2.1 ロール

* `public`: 未ログイン（閲覧・コメント投稿・問い合わせ送信）
* `admin`: CMS管理者（記事/カテゴリ/タグ/メディア/コメントの管理）

### 2.2 認証ヘッダ

* `Authorization: Bearer <token>`

### 2.3 トークン

* 有効期限あり（例：15分）
* リフレッシュトークン（任意：実装するなら追加APIを用意）

---

## 3. 共通仕様

### 3.1 レスポンスラッパ（推奨）

成功:

```json
{
  "ok": true,
  "data": {},
  "meta": {}
}
```

失敗:

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request",
    "details": [
      {"field": "title", "reason": "required"}
    ]
  }
}
```

### 3.2 ステータスコード

* `200` OK
* `201` Created
* `204` No Content
* `400` Bad Request（バリデーション）
* `401` Unauthorized
* `403` Forbidden
* `404` Not Found
* `409` Conflict（重複）
* `429` Too Many Requests（レート制限）
* `500` Internal Server Error

### 3.3 ページネーション（一覧系）

クエリ:

* `page` (default 1)
* `perPage` (default 10, max 50)

meta例:

```json
"meta": {
  "page": 1,
  "perPage": 10,
  "total": 123,
  "totalPages": 13
}
```

### 3.4 並び順（一覧系）

* `sort`: `createdAt` / `publishedAt` / `updatedAt`
* `order`: `asc` / `desc`（default `desc`）

---

## 4. データモデル

### 4.1 Post（記事）

| フィールド                 | 型             | 説明                                 |
| --------------------- | ------------- | ---------------------------------- |
| id                    | string (uuid) | 記事ID                               |
| slug                  | string        | URL用（ユニーク）                         |
| title                 | string        | タイトル                               |
| excerpt               | string        | 概要（一覧用）                            |
| contentMd             | string        | Markdown本文（DB保存）                   |
| contentHtml           | string        | 表示用HTML（APIで生成して返す）                |
| coverImageId          | string?       | OGP/サムネ画像                          |
| status                | enum          | `draft` / `published` / `archived` |
| publishedAt           | string?       | 公開日時                               |
| createdAt / updatedAt | string        | 作成/更新                              |
| categoryIds           | string[]      | カテゴリ                               |
| tagIds                | string[]      | タグ                                 |
| seo                   | object        | SEO（title/description/ogp等）        |

### 4.2 Category（カテゴリ）

| フィールド                 | 型       |
| --------------------- | ------- |
| id                    | string  |
| name                  | string  |
| slug                  | string  |
| description           | string? |
| imageId               | string? |
| createdAt / updatedAt | string  |

### 4.3 Tag（タグ）

| フィールド                 | 型      |
| --------------------- | ------ |
| id                    | string |
| name                  | string |
| slug                  | string |
| createdAt / updatedAt | string |

### 4.4 Comment（コメント）

| フィールド       | 型       | 説明                                           |
| ----------- | ------- | -------------------------------------------- |
| id          | string  |                                              |
| postId      | string  |                                              |
| authorName  | string  |                                              |
| authorEmail | string? | 公開しない（管理のみ）                                  |
| body        | string  | コメント本文                                       |
| status      | enum    | `pending` / `approved` / `rejected` / `spam` |
| ipHash      | string? | IPは生保存せずhash推奨                               |
| userAgent   | string? | 任意                                           |
| createdAt   | string  |                                              |

### 4.5 Media（画像/ファイル）

| フィールド        | 型              |
| ------------ | -------------- |
| id           | string         |
| type         | enum (`image`) |
| url          | string         |
| width/height | number?        |
| mime         | string         |
| size         | number         |
| alt          | string?        |
| createdAt    | string         |

### 4.6 ContactMessage（問い合わせ）

| フィールド     | 型                                           |
| --------- | ------------------------------------------- |
| id        | string                                      |
| name      | string                                      |
| email     | string                                      |
| subject   | string                                      |
| message   | string                                      |
| status    | enum (`new`, `in_progress`, `done`, `spam`) |
| createdAt | string                                      |

### 4.7 Work（実績）

| フィールド                 | 型             | 説明                                 |
| --------------------- | ------------- | ---------------------------------- |
| id                    | string (uuid) | 実績ID                               |
| slug                  | string        | URL用（ユニーク）                         |
| title                 | string        | タイトル                               |
| summary               | string        | 一覧用の要約                             |
| contentMd             | string        | Markdown本文（DB保存）                   |
| contentHtml           | string        | 表示用HTML（APIで生成して返す）                |
| status                | enum          | `draft` / `published` / `archived` |
| publishedAt           | string?       | 公開日時                               |
| createdAt / updatedAt | string        | 作成/更新                              |

---

## 5. 公開API（Public）

### 5.1 記事一覧取得

`GET /api/v1/posts`

**Query**

* `status`（default `published`）※publicは `published` のみ許可
* `q`（全文検索：title/excerpt/contentMd）
* `category`（slug）
* `tag`（slug）
* `page`, `perPage`, `sort`, `order`

**Response 200**

```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "slug": "my-first-post",
      "title": "My First Post",
      "excerpt": "....",
      "publishedAt": "2026-02-02T10:00:00Z",
      "coverImageId": "uuid",
      "categoryIds": ["uuid"],
      "tagIds": ["uuid"]
    }
  ],
  "meta": { "page": 1, "perPage": 10, "total": 1, "totalPages": 1 }
}
```

### 5.2 記事詳細取得（Markdown+HTML）

`GET /api/v1/posts/:slug`

**Response 200**

```json
{
  "ok": true,
  "data": {
    "id": "uuid",
    "slug": "my-first-post",
    "title": "My First Post",
    "excerpt": "....",
    "contentMd": "# Hello\nThis is markdown.",
    "contentHtml": "<h1>Hello</h1><p>This is markdown.</p>",
    "publishedAt": "2026-02-02T10:00:00Z",
    "coverImageId": "uuid",
    "categoryIds": ["uuid"],
    "tagIds": ["uuid"],
    "seo": {
      "title": "My First Post",
      "description": "...."
    }
  }
}
```

### 5.3 実績一覧取得

`GET /api/v1/works`

**Notes**

* public は `published` のみ返す
* ページネーション/並び順は posts と同様に揃えるのが推奨

### 5.4 実績詳細取得（Markdown+HTML）

`GET /api/v1/works/:slug`

### 5.5 カテゴリ一覧（任意）

`GET /api/v1/categories`

### 5.6 タグ一覧

`GET /api/v1/tags`

### 5.7 コメント一覧（承認済みのみ）

`GET /api/v1/posts/:postId/comments`

**Response 200**

```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "postId": "uuid",
      "authorName": "Taro",
      "body": "Nice!",
      "createdAt": "2026-02-02T11:00:00Z"
    }
  ]
}
```

### 5.8 コメント投稿（スパム対策）

`POST /api/v1/posts/:postId/comments`

**Body**

```json
{
  "authorName": "Taro",
  "authorEmail": "taro@example.com",
  "body": "Nice post!",
  "captchaToken": "xxxx"
}
```

**Notes（推奨）**

* `captchaToken`（reCAPTCHA/hCaptcha等）
* レート制限：IP単位（例：1分に3回）
* 返却は `pending` で作成し、管理画面で承認

**Response 201**

```json
{
  "ok": true,
  "data": {
    "id": "uuid",
    "status": "pending"
  }
}
```

### 5.9 お問い合わせ送信

`POST /api/v1/contact`

**Body**

```json
{
  "name": "長谷部 匠",
  "email": "you@example.com",
  "subject": "制作依頼の相談",
  "message": "LP制作について相談したいです。",
  "captchaToken": "xxxx"
}
```

**Response 201**

```json
{
  "ok": true,
  "data": { "id": "uuid" }
}
```

---

## 6. 管理API（Admin / CMS）

> 以降は `Authorization: Bearer` 必須

### 6.1 ログイン

`POST /api/v1/admin/auth/login`

**Body**

```json
{ "email": "admin@example.com", "password": "********" }
```

**Response 200**

```json
{
  "ok": true,
  "data": {
    "accessToken": "jwt",
    "expiresIn": 900,
    "admin": { "id": "uuid", "email": "admin@example.com" }
  }
}
```

### 6.2 ログアウト（任意）

`POST /api/v1/admin/auth/logout`

* サーバ側でトークン失効リスト運用するなら用意

---

### 6.3 記事CRUD

#### 6.3.1 記事作成

`POST /api/v1/admin/posts`

**Body**

```json
{
  "slug": "my-first-post",
  "title": "My First Post",
  "excerpt": "....",
  "contentMd": "# Hello\nThis is markdown.",
  "coverImageId": "uuid",
  "status": "draft",
  "categoryIds": ["uuid"],
  "tagIds": ["uuid"],
  "seo": { "title": "My First Post", "description": "..." }
}
```

**Response 201**

```json
{ "ok": true, "data": { "id": "uuid" } }
```

#### 6.3.2 記事一覧（draft含む）

`GET /api/v1/admin/posts`

#### 6.3.3 記事取得（id指定）

`GET /api/v1/admin/posts/:id`

#### 6.3.4 記事更新

`PATCH /api/v1/admin/posts/:id`

**Body（部分更新）**

```json
{
  "title": "Updated",
  "contentMd": "## Updated"
}
```

#### 6.3.5 公開（status=published + publishedAt設定）

`POST /api/v1/admin/posts/:id/publish`

**Body（任意：予約公開するなら）**

```json
{ "publishedAt": "2026-02-03T00:00:00Z" }
```

#### 6.3.6 下書き戻し

`POST /api/v1/admin/posts/:id/unpublish`

#### 6.3.7 記事削除（論理削除推奨）

`DELETE /api/v1/admin/posts/:id`

---

### 6.4 実績CRUD

* `POST /api/v1/admin/works`
* `GET /api/v1/admin/works`
* `GET /api/v1/admin/works/:id`
* `PATCH /api/v1/admin/works/:id`
* `DELETE /api/v1/admin/works/:id`

---

### 6.5 カテゴリCRUD（任意）

* `POST /api/v1/admin/categories`
* `GET /api/v1/admin/categories`
* `PATCH /api/v1/admin/categories/:id`
* `DELETE /api/v1/admin/categories/:id`

### 6.6 タグCRUD

* `POST /api/v1/admin/tags`
* `GET /api/v1/admin/tags`
* `PATCH /api/v1/admin/tags/:id`
* `DELETE /api/v1/admin/tags/:id`

---

### 6.7 コメント管理

#### 6.7.1 コメント一覧（pending含む）

`GET /api/v1/admin/comments?status=pending&page=1&perPage=20`

#### 6.7.2 コメント承認

`POST /api/v1/admin/comments/:id/approve`

#### 6.7.3 コメント却下

`POST /api/v1/admin/comments/:id/reject`

#### 6.7.4 コメントをスパム扱い

`POST /api/v1/admin/comments/:id/spam`

#### 6.7.5 コメント削除

`DELETE /api/v1/admin/comments/:id`

---

### 6.8 メディア（画像）アップロード（任意）

#### 6.8.1 署名付きURL発行（推奨：S3/R2等）

`POST /api/v1/admin/media/presign`

**Body**

```json
{
  "fileName": "cover.png",
  "mime": "image/png",
  "size": 123456
}
```

**Response 200**

```json
{
  "ok": true,
  "data": {
    "uploadUrl": "https://storage...signed",
    "publicUrl": "https://cdn.../cover.png",
    "mediaId": "uuid",
    "headers": { "Content-Type": "image/png" }
  }
}
```

#### 6.8.2 メディア一覧

`GET /api/v1/admin/media?page=1&perPage=30`

#### 6.8.3 メディア削除

`DELETE /api/v1/admin/media/:id`

---

### 6.9 お問い合わせ管理

* `GET /api/v1/admin/contacts?status=new`
* `PATCH /api/v1/admin/contacts/:id`（status更新、メモ追加など）
* `DELETE /api/v1/admin/contacts/:id`（任意）

---

## 7. セキュリティ要件（最低限）

* public投稿系（コメント/問い合わせ）は必ず：

  * honeypot（hidden項目）
  * レート制限（IP単位 + 指紋）
  * NGワード/リンク数制限
  * CAPTCHA（任意：スパムが増えたら導入）
* 管理APIは必ず：

  * JWTの短命化（例15分）
  * 可能なら管理画面のアクセス制限（Basic Auth / IP制限 / 管理URLを隠す等）
* 画像アップロードは：

  * MIME/拡張子/サイズ制限
  * 画像の場合はサーバ側でメタ情報検査（任意）

---

## 8. 非機能（運用のためのAPI・設計）

### 8.1 ヘルスチェック

`GET /api/v1/health`

**Response 200**

```json
{ "ok": true, "data": { "status": "up" } }
```

### 8.2 バージョニング

* `/api/v1` 固定
* 破壊的変更は `/api/v2` を追加

---

## 9. 実装メモ（Next.js想定）

* ルーティング例：

  * `app/api/v1/posts/route.ts`
  * `app/api/v1/posts/[slug]/route.ts`
  * `app/api/v1/admin/posts/route.ts`
  * `app/api/v1/admin/posts/[id]/route.ts`
* Markdown→HTML変換：

  * 表示時に変換して返す（キャッシュ）
  * または保存時にHTMLも生成して持つ（更新時のみ生成）

---

## 10. 追加しやすい拡張（後回しOK）

* 記事の「いいね」
* 記事の閲覧数（PV）
* 下書きのプレビュー用トークン
* 公開予約のジョブ（cron）
* RSS生成（APIでもファイルでもOK）

