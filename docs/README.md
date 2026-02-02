<!--
docs の入口（目次）です。
この README は「どこに何が書いてあるか」を示すためのもので、詳細仕様の正本は各ドキュメント側に置きます。
-->

# Docs index（ポートフォリオ + ブログCMS）

この `docs/` は、**ポートフォリオ + ブログ（Markdown）+ 自作CMS + コメント + お問い合わせ** の設計/実装のメモを、迷子にならない形に整理したものです。

## 1. 読む順番（おすすめ）

- **全体像/意思決定**: `docs/main.md`
- **実装手順（Phase分け）**: `docs/plan.md`
- **DB設計**: `docs/database.md`
- **API設計**: `docs/api.md`
- **UI/画面設計**: `docs/ui.md`

## 2. 正本（Single source of truth）

- **ルーティング（公開/管理）**: `docs/main.md` の「画面一覧（ルーティング）」
- **APIの詳細仕様（Path, Request/Response, Status code）**: `docs/api.md`
- **DBスキーマ（テーブル/カラム/インデックス）**: `docs/database.md`
- **画面/導線/コンポーネント**: `docs/ui.md`
- **実装の進め方（タスク順）**: `docs/plan.md`

## 3. 命名と統一ルール（この docs 内の約束）

- **URL/ルート名**
  - 公開: `/`, `/blog`, `/blog/[slug]`, `/works`, `/works/[slug]`, `/profile`, `/contact`, `/contact/thanks`, `/privacy`
  - 任意（MVPに入れるなら）: `/blog/tag/[tag]`
  - 管理: `/admin/**`
- **API Base Path**
  - 原則 `/api/v1`（将来の破壊的変更に備えたバージョニング前提）
- **公開条件**
  - 公開対象は `status=published` かつ `published_at <= now`（記事/実績）
- **コメント公開条件**
  - 公開表示は `status=approved` のみ
- **Markdown**
  - DBには `content_md`（生Markdown）を保存し、表示時に安全にHTML化（XSS対策）

## 4. 変更時のガイド（迷いがちなところ）

- **ルートを変えた**: `main.md` を直してから、`ui.md`（サイトマップ）・`plan.md`（ディレクトリ案）も追従
- **APIを変えた**: `api.md` を正本として更新し、`main.md` の「API設計」はリンクに留める
- **DBを変えた**: `database.md` を正本として更新し、`main.md` の「データ設計」はリンクに留める

