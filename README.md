# ラーメンイキタイ

浜松市のラーメン店を検索できるサイトです。v3.0.0 は Nuxt 4、Vue 3、TypeScript、Tailwind CSS、Supabase、Cloudflare Workers で動作します。

## ローカル開発

Node.js 22.23.4 と Docker Desktop を使用します。

### 初回セットアップ

Docker Desktop を起動し、リポジトリのルートで実行します。

```sh
npm ci
cp .env.example .env
npm run supabase:start
```

初回は空の DB が作成されます。起動時に表示される **Publishable key** を `.env` の `NUXT_PUBLIC_SUPABASE_KEY` に設定します。Secret key や service_role は公開設定に入れないでください。

初回の設定を終えたら `npm run dev` で Nuxt を起動します。

### 日常の起動

Docker Desktop を起動し、プロジェクトのルートで次の順に実行します。

```sh
npm run supabase:start
npm run dev
```

`npm run supabase:start` はこのプロジェクトの Supabase を起動し、Docker Desktop 起動時の自動再起動を無効にします。すでに Supabase が動いていれば、`npm run dev` だけで開発を始められます。

### 停止

Nuxt を実行しているターミナルで `Ctrl+C` を押し、同じフォルダで次を実行します。

```sh
npm run supabase:stop
```

### 接続先

- [公開サイト](http://localhost:3000/ramen)
- [管理者ログイン](http://localhost:3000/login)
- [Supabase Studio](http://127.0.0.1:55323)
- [メール確認](http://127.0.0.1:55324)

API は `http://127.0.0.1:55321`、DB はポート 55322 です。

## 管理者の作成

[ローカル Studio](http://127.0.0.1:55323) の Authentication → Users からメールアドレスとパスワードを指定し、確認済みのユーザーを作成します。SQL Editor で対象の UUID を指定して管理権限を設定し、ログインし直します。

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"ramen_admin": true}'::jsonb
where id = '<ユーザーの UUID>';
```

公開登録は `supabase/config.toml` の `[auth]` で無効にしています。`[auth.email]` はメールログインのため有効にします。管理権限は JWT の `app_metadata.ramen_admin` と RLS で判定します。権限を変更したらセッションを更新してください。

- `/admin/ramen` でラーメンを登録・編集します。保存すると公開画面に反映されます。
- `/admin/article` の新規記事は下書きです。公開済みの記事だけがトップ・一覧・詳細に表示されます。本文の HTML は表示時に許可されたタグとリンクに限定します。
- `/admin/shop` で店舗を管理します。登録済みの商品がある店舗は、商品を保護するため削除できません。
- 画像は公開バケット `ramen-images` に保存します。JPEG、PNG、WebP の各5MB以内で、店舗画像は中央を基準に 465 × 315 に切り抜きます。

## 検証

```sh
npm run lint
npm test
npm run typecheck
npm run build
npx wrangler dev --local
```

検索は複数語の AND 条件、昼夜の営業枠、午前0時〜5時の深夜営業を扱います。新着は日本時間で開店日が1年前の同日より後の店舗です。検索結果の詳細と記事は `/detail/ramen-{id}.html`、`/article/ramen-{id}.html`、`/article/ramen-list.html` で確認できます。

管理者で画像付きのラーメンを作成し、公開画面で検索、詳細表示、画像の差し替えと削除を確認します。記事を下書きで保存し、未ログインのブラウザで詳細 URL が 404 になることを確認してから公開します。

## 本番 Supabase（prd）

環境構成は `local` と `prd` の 2 環境（`stg` 環境なし）です。本番用プロジェクトは東京リージョン（`ap-northeast-1`）の `ramen-ikitai-prd` を使用します。

- **スキーマ・設定の反映と確認**: 変更はローカルで検証したうえで、マイグレーションは `supabase db push`、リモート設定の差分確認は `supabase config diff` を使用します。
- **認証・管理者管理**: 公開サインアップは無効（`enable_signup = false`）を維持します。管理者は Supabase Dashboard の Authentication から作成し、SQL Editor で対象ユーザーの `raw_app_meta_data` に `{"ramen_admin": true}` を設定します。
- **Cloudflare Workers への接続情報**: 本番環境には `NUXT_PUBLIC_SUPABASE_URL` と公開用の **Publishable key**（`sb_publishable_...`）を `NUXT_PUBLIC_SUPABASE_KEY` として設定します。Secret key や `service_role` キーは使用せず、秘密情報は Git・GitHub に記載しません。

## Cloudflare Workers デプロイと PR Preview

デプロイと PR Preview は **Cloudflare Workers Builds**（GitHub 連携）、PR・`master` の自動テストとビルド検証は **GitHub Actions**（`.github/workflows/ci.yml`）で行います。

- **対象 Worker**: `ramen-ikitai-prd`（`wrangler.jsonc` で `name: "ramen-ikitai-prd"` を指定）
- **本番ドメイン**: `https://www.ramen-ikitai.com`（`wrangler.jsonc` の `routes` で `www.ramen-ikitai.com`・`ramen-ikitai.com` を Custom Domain として紐付け、`ramen-ikitai.com` は `server/middleware/canonical-host.ts` で `https://www.ramen-ikitai.com` へ 301 リダイレクト。Cloudflare SSL/TLS の「常に HTTPS を使用」を有効化）
- **ビルドコマンド**: `npm run build`
- **本番デプロイ（`master` マージ時）**: `npx wrangler deploy`
- **PR / 非本番ブランチ Preview**: `npx wrangler preview`（`wrangler.jsonc` の `previews` ブロックを使用）
- **本番の環境変数・シークレット**: Cloudflare の `ramen-ikitai-prd` に `NUXT_PUBLIC_SUPABASE_URL` と `NUXT_PUBLIC_SUPABASE_KEY`（Publishable key のみ）をシークレットとして設定します。シークレットは `wrangler deploy` で上書き・削除されず、`wrangler preview` にも引き継がれません。
- **Preview の本番保護**: `wrangler.jsonc` の `previews.vars` で `NUXT_PUBLIC_PREVIEW_MODE=true` を設定し、Preview 環境では本番 Supabase へ一切接続せず、`/login` と `/admin` を無効化します。DB・Auth・Storage を伴う検証はローカル Supabase で行います。
- **Google アナリティクス（GA4）**: 本番の `wrangler.jsonc`（`vars.NUXT_PUBLIC_GA_MEASUREMENT_ID`）で測定 ID を指定し、`www.ramen-ikitai.com` の公開画面でのみ `gtag.js` を読み込みます。ローカル開発・PR Preview・`workers.dev` および `/admin`・`/login` では計測タグを読み込まず送信も行いません。

## 旧サイトからの移行

本番データの移行と DNS 切り替えは [Issue #1](https://github.com/kenjiprograming/pj_ramen-ikitai/issues/1) で行います。

- `supabase/migrations/` を適用し、既存の ID と関連を維持して取り込みます。明示的に ID を指定したテーブルは、取り込み後に ID のシーケンスを最大値に合わせます。
- `ramen.txt` と DB の差分を確認し、公開する店舗を確定します。営業時間は `time`、開店日は `date`、定休日はカンマ区切りから曜日の配列に変換します。開店日と2枠目の空欄は NULL にします。
- 記事は公開中の HTML と DB を照合し、公開する記事の `published` を true にします。商品・カテゴリ・キーワード・決済方法と中間テーブルも移行します。
- ラーメンと店舗の画像を `ramen-images` にアップロードし、各行の `image` にバケット内のパスを保存します。新規登録時は `ramens/` または `shops/` 配下に一意のファイル名を作ります。
- ConoHa からの移行では、スナップショットから [scripts/prepare-conoha.py](scripts/prepare-conoha.py) で `import.sql`・`manifest.json`・画像一式を生成し、[scripts/upload-conoha-images.mjs](scripts/upload-conoha-images.mjs) で画像投入後、DB に SQL を適用して [scripts/verify-conoha-migration.mjs](scripts/verify-conoha-migration.mjs) で照合します。生成物やバックアップは Git に含めず、移行後に削除します。
- サイトポリシーと個人情報保護方針は Nuxt ページ（`/site-policy`、`/privacy-policy`）として管理し、旧 PDF URL（`/pdf/site-policy.pdf`、`/pdf/privacy-policy.pdf`）は 301 リダイレクトします。`public/favicon.ico` は Git で管理し、通常のビルドに含めます。favicon を更新する場合は、バックアップの `public` ディレクトリから取り込み、変更を確認してコミットします。

```sh
npm run import:assets -- /path/to/backup/public
npm run build
```

Cloudflare Workers の本番環境に `NUXT_PUBLIC_SUPABASE_URL` と `NUXT_PUBLIC_SUPABASE_KEY` を設定します。公開前にポリシーページ・favicon・画像・検索・記事・管理画面を確認してください。
