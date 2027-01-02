# デザイン方針（DESIGN.md）

浜松市のラーメン店検索サイト「ラーメンイキタイ in 浜松」の公開サイト向けデザインガイドラインです。

## 1. コンセプトと参照ベース

**「浜松のうまいラーメンを丁寧に紹介する、上質な食の編集ガイド」**

- [`kzhrknt/awesome-design-md-jp`](https://github.com/kzhrknt/awesome-design-md-jp) に収録された以下の実測 `DESIGN.md` 仕様をベースに、気取りすぎず親しみやすい「食のローカルガイド・雑誌風」の品格を両立します。
- 外部 Web フォント CDN や追加モーション・UI ライブラリ（`motion-v` 等）は導入せず、システムフォントと軽量な CSS トランジションのみで既存 CSP（`font-src 'self'`, `style-src 'self' 'unsafe-inline'`）を遵守します。

| 参照元 | 取り入れた設計仕様 |
| --- | --- |
| **DEAN & DELUCA**<br>（`design-md/deandeluca/DESIGN.md`） | 二書体構成（游明朝 serif 見出し + 欧文先行・游ゴシック sans 本文）、`font-feature-settings: normal`（`palt` 不使用）、本文字間 `0.04em`、バイリンガルセクション見出し（英字ラベル 11〜12px / `tracking-[0.14em]` / 大文字 + 游明朝見出し）、フラット原則（影・グラデーション不使用）、角丸 `0px` 原則（例外はピル型検索入力・ピル CTA のみ）、ウォームブラウン `#B78051` / `#8A5A32`、ピル型検索バー（`1px solid #707070`） |
| **Dandelion Chocolate**<br>（`design-md/dandelionchocolate/DESIGN.md`） | ウォームクリーム背景 `#FFFDF9` とライトクリーム補助面 `#F7F5F1`、純黒一辺倒を避けた柔らかな文字階層（見出し `#121212`・本文 `#3A3835`・補助 `#6B655F`）、焙煎チャコールのダークフッター `#33383C` / `#2E3236`、クラフトゴールド `#E2C465`・ゴールドダーク `#8B733C` の落ち着いたアクセント、繊細な明朝ウェイト（`font-medium`〜`font-semibold`）と広めの字間（`tracking-[0.06em]`） |

## 2. カラーパレット

すべての文字と背景の組み合わせで WCAG 2.1 AA（通常テキスト 4.5:1 以上、UI 部品 3:1 以上）を満たします。

| 役割 | トークン / 値 | 用途 | コントラスト目安 |
| --- | --- | --- | --- |
| キャンバス背景 | `#FFFDF9` (`--color-editorial-canvas`) | ページ全体・ヘッダーのウォームクリーム地 | 本文 `#3A3835` と 11.5:1 |
| 補助サーフェス | `#F7F5F1` (`--color-editorial-cream`) | ヒーロー・コラム帯・検索条件パネル・引用 | 本文 `#3A3835` と 10.7:1 |
| カード・記事面 | `#FFFFFF` (`--color-editorial-surface`) | 店舗カード・記事カード・詳細本文・検索パネル | 本文 `#3A3835` と 11.7:1 |
| ボーダー（標準） | `#E6E0D6` (`--color-editorial-border`) | カード外枠・ヘッダー下線・セクション区切り線（1px） | 面分離用ヘアライン |
| ボーダー（強調） | `#C9C0B2` (`--color-editorial-border-strong`) | カードホバー枠・系統タグ枠 | 控えめな輪郭強調 |
| 検索入力枠 | `#707070` | ピル型検索バー・セレクト枠 | 3:1 以上の UI 境界 |
| 見出しテキスト | `#121212` (`--color-editorial-ink`) | ページタイトル・店舗名・セクション見出し | `#FFFDF9` と 18.4:1 |
| 本文テキスト | `#3A3835` (`--color-editorial-body`) | 本文・店舗情報（`rgba(0,0,0,0.75)` 相当） | `#FFFDF9` と 11.5:1 |
| 補助テキスト | `#6B655F` (`--color-editorial-muted`) | パンくず・更新日・注記・抜粋 | `#F7F5F1` と 5.29:1 |
| プライマリ CTA | `#1C1C1B` (`--color-editorial-charcoal`) | 主要ボタン・選択中フィルター（白文字） | 白文字と 17.1:1 |
| ダークサーフェス | `#33383C` / `#2E3236` (`--color-editorial-footer`) | フッター背景 | 白文字と 11.8:1 / `#E5E1DA` と 9.2:1 |
| ウォームブラウン（文字） | `#8A5A32` (`--color-editorial-brown`) | 英字ラベル・本文リンク・営業中 ON ボタン（白文字） | `#FFFDF9` と 5.77:1 / 白文字と 5.86:1 |
| ウォームブラウン（装飾） | `#B78051` (`--color-editorial-brown-light`) | アイコン・引用左線・下線装飾 | 装飾・非テキスト用途 |
| クラフトゴールド | `#E2C465` (`--color-editorial-gold`) | 象徴ピル CTA（現在営業中など・文字 `#1C1C1B`）・フッター見出し | `#1C1C1B` と 10.0:1 / `#33383C` と 6.9:1 |
| ゴールドダーク | `#8B733C` (`--color-editorial-gold-dark`) | プレビューバナー境界・補助アクセント | 境界・アクセント用途 |
| 系統タグ | 背景 `#F7F5F1` / 枠 `#C9C0B2` / 文字 `#1C1C1B` | 麺・スープ系統ラベル（角丸 `0px`） | 15:1 以上 |
| 味タグ | 背景 `#FDF8E7` / 枠 `#E2C465` / 文字 `#5C471D` | 味カテゴリラベル（角丸 `0px`） | 8.3:1 以上 |
| エラー | `#B91C1C` (`--color-editorial-danger`) | エラー通知・エラーコード表示 | `#FEF2F2` と 5.55:1 |

## 3. タイポグラフィ

- **見出し・ロゴ（游明朝 serif / `--font-serif`）**:
  `"Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Hiragino Mincho Pro", serif`
- **本文・ナビ・UI ユーティリティ（欧文先行 + 游ゴシック sans / `--font-sans`）**:
  `"Helvetica Neue", Arial, "Yu Gothic", "YuGothic", "Hiragino Kaku Gothic ProN", sans-serif`
- **文字組ルール**:
  - `font-feature-settings: normal` を維持し、`palt` は使用しません。
  - 本文全体は `letter-spacing: 0.04em` とし、静かで読みやすい字間を保ちます。
  - 明朝見出しは過度な `font-extrabold` を避け、`font-medium`（500）〜 `font-semibold`（600）の繊細なウェイトと広めの字間（`tracking-[0.06em]`〜`0.08em`）で品格を出します。
  - 時刻・件数・更新日などの数値には `tabular-nums` を適用します。
- **バイリンガルセクション見出し**:
  - 上段に小さな欧文ラベル（例: `SEARCH`, `NEW OPEN`, `COLUMN`, `SHOP DETAIL`, `SITE POLICY`, `PRIVACY POLICY` / `11px` / `tracking-[0.14em]` / 大文字 / `#8A5A32`）
  - 下段に游明朝の日本語見出し（`h1`: `24px〜30px`、`h2`: `20px〜24px`）を配置します。
- **長文（コラム・ポリシー）**:
  - 最大幅 `48rem`（`max-w-3xl`）に収め、行間 `2.0`〜`2.25`（`leading-8 sm:leading-9`）と明朝見出し・ウォームブラウンの左罫線（`2px`）で雑誌記事のような可読性を確保します。

## 4. フラット原則・角丸・レイアウト

- **フラット原則**: `box-shadow`（影・elevation）およびグラデーションは使用せず、面色（`#FFFDF9` / `#F7F5F1` / `#FFFFFF` / `#33383C`）と繊細な `1px` ボーダー（`#E6E0D6`）で階層を表現します。
- **角丸 `0px` 原則**:
  - カード・写真・ヒーロー・セクション・フィルターボタン・タグ・矩形ボタン（`.action` / `.action-secondary`）・引用枠・エラー枠はすべて `border-radius: 0px`（`rounded-none`）とします。
  - **例外**: ピル型検索入力（`rounded-full`・`1px solid #707070`）および象徴的なピル型 CTA ボタン（`.action-pill` / `.action-gold` / 現在営業中ボタンのみ `rounded-full`）。
- **コンテナと余白**:
  - 公開ページ全体は `max-w-5xl`（1024px）、店舗詳細・コラム詳細・ポリシーは `max-w-3xl`（768px）を基準とし、375px〜1280px で崩れないレスポンシブ設計とします。
- **画像ルール**:
  - 店舗カード・店舗詳細・モバイルヒーロー画像は `aspect-[4/3]` + `object-cover` に統一し、CLS を防ぎます。
  - LCP 対象（トップヒーロー・店舗詳細メイン画像）には `fetchpriority="high"`、一覧カード画像には `loading="lazy"` を維持します。

## 5. モーション指針

- **軽量 CSS トランジションのみ**: 150ms〜250ms の控えめな色・枠線変化、画像ホバー時の穏やかな拡大（`scale(1.03)`）、アコーディオンのシェブロン回転に限定します。カードの上下浮き上がりや派手な影変化は行いません。
- **モーション軽減対応**: `@media (prefers-reduced-motion: reduce)` でスムーススクロール・アニメーション・トランジションを無効化します。

## 6. アクセシビリティ・互換性

- **キーボード操作**: すべての操作可能要素に高コントラストな `focus-visible` フォーカスリング（明背景 `#8A5A32`、暗背景 `#E2C465` / `2px solid` + `2px offset`）を適用します。
- **ランドマーク・状態**:
  - メインコンテンツへのスキップリンク、`header` / `nav[aria-label]` / `main` / `footer`、`nav[aria-label="パンくずリスト"]` + `aria-current="page"` を全主要ページで維持します。
  - 選択中フィルターの `aria-current="true"`、現在営業中トグルの `aria-pressed`、エラー通知の `role="alert"`、外部リンクの `rel="noopener noreferrer"` を維持します。
- **管理画面互換**: 管理画面・ログイン画面で利用されている `.action` クラスおよび基本フォーム要素（`input` / `select` / `textarea`）の視認性・操作性を損なわない定義を維持します。
