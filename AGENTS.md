# AGENTS.md

このプロジェクト（ramen-ikitai）で作業する際の固有ルールです。

## Supabase RLS（Row Level Security）確認ルール

テーブル・カラム・公開条件・Storage バケット・権限仕様を追加または変更するときは、必ず RLS と `GRANT` / `REVOKE` をあわせて確認・更新すること。

### 確認項目

- **RLS 有効化**: 新規・既存の対象テーブルすべてで `enable row level security` が有効になっているか。
- **最小権限**: `anon` / `authenticated` に不要な `select` / `insert` / `update` / `delete` 権限が残っていないか。
- **管理者判定の根拠**: 管理者限定ポリシーはユーザー側で書き換え可能な `user_metadata` ではなく、JWT の `app_metadata.ramen_admin`（`public.is_ramen_admin()` 等）で判定しているか。
- **非公開・下書きデータの保護**: 公開フラグを持つテーブル（例: `articles.published`）で、未認証・一般ユーザーから下書きや管理専用テーブルを取得できないか。
- **Storage 保護**: 画像バケット（`ramen-images` 等）の `storage.objects` ポリシーで、アップロード・更新・削除が管理者に限定され、サイズ上限・許可 MIME タイプが設定されているか。
- **動作確認**: 変更時は「未認証（`anon`）」「非管理者の認証ユーザー」「管理者」の 3 パターンで閲覧・書き込み・削除の可否を確認すること。
