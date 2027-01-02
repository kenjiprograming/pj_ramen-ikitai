<script setup lang="ts">
import { POLICY_LAST_UPDATED, POLICY_LAST_UPDATED_ISO } from '~~/shared/utils/policy'

const breadcrumbs = [
  { label: 'トップ', to: '/ramen' },
  { label: '個人情報保護方針' },
] as const

usePageSeo({
  title: '個人情報保護方針 | ラーメンイキタイ',
  description: '浜松市のラーメン店検索サイト「ラーメンイキタイ」の個人情報保護方針（プライバシーポリシー）および外部送信に関する公表事項です。',
  path: '/privacy-policy',
  type: 'website',
})
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <SiteBreadcrumbs :items="breadcrumbs" />

    <article class="surface-card policy-body space-y-8 p-6 sm:p-12">
      <header class="space-y-3 border-b border-editorial-border pb-6">
        <p class="section-eyebrow">Privacy Policy</p>
        <h1 class="font-serif text-2xl font-medium leading-snug tracking-[0.06em] text-editorial-ink sm:text-3xl">
          個人情報保護方針
        </h1>
        <p class="text-sm text-editorial-muted tabular-nums">
          最終改定日：<time :datetime="POLICY_LAST_UPDATED_ISO">{{ POLICY_LAST_UPDATED }}</time>
        </p>
        <p class="pt-1">
          ラーメンイキタイ運営者（以下「当運営者」といいます。）は、浜松市のラーメン店検索サイト「ラーメンイキタイ」（https://www.ramen-ikitai.com、以下「本サービス」といいます。）における利用者のプライバシーを尊重し、個人情報保護法その他の関係法令を遵守のうえ、利用者情報の適切な取扱いと保護に努めるため、以下のとおり個人情報保護方針（以下「本方針」といいます。）を定めます。
        </p>
      </header>

      <section class="space-y-3">
        <h2>1. 取得する情報と個人情報等の位置づけ</h2>
        <p>
          本サービスでは、一般の利用者による会員登録、ログイン、コメント投稿、お問い合わせフォーム等を通じた氏名・メールアドレス・電話番号等の個人情報の直接入力・収集は行っていません。そのため、当運営者は一般の利用者に関する個人情報保護法上の「保有個人データ」を原則として保有していません。
        </p>
        <p>
          ただし、本サービスの提供・安定運用および利用状況の把握のため、以下の情報（個人情報保護法上の「個人関連情報」を含みます。）が自動的に取得・処理される場合があります。当運営者がこれらの情報を他の情報と照合し、特定の個人を識別することはありません。
        </p>
        <ul>
          <li>Web サイトの配信・セキュリティ保護の過程で自動的に処理されるアクセス情報（IP アドレス、アクセス日時、閲覧 URL、リファラ、ユーザーエージェント等）</li>
          <li>アクセス解析ツール（Google Analytics 4）が Cookie 等を用いて収集する利用状況データ（閲覧ページ、滞在時間、利用環境、Cookie 識別子等の統計データ）</li>
        </ul>
      </section>

      <section class="space-y-3">
        <h2>2. 利用目的</h2>
        <p>取得・処理されるアクセス情報および利用状況データは、以下の目的の範囲内で利用します。</p>
        <ul>
          <li>本サービスの提供、維持、保守およびセキュリティの確保</li>
          <li>不正アクセス、過度な負荷、システム障害等の検知および対応</li>
          <li>利用状況の統計的な分析ならびにコンテンツ・機能の改善</li>
        </ul>
      </section>

      <section class="space-y-4">
        <h2>3. アクセス解析ツールおよび情報の外部送信について</h2>
        <p>
          本サービスでは、本番環境（https://www.ramen-ikitai.com）の公開ページにおいて、Google LLC が提供するアクセス解析ツール「Google Analytics 4（GA4）」を利用しています。Google Analytics 4 はトラフィックデータの収集のために Cookie 等の技術を使用しますが、収集されるデータは統計的に処理され、特定の個人を識別する情報は含まれません。また、GA4 の仕様上、IP アドレスは記録・保存されません。
        </p>
        <p>
          電気通信事業法の外部送信規律の趣旨および Google アナリティクス利用規約に基づき、外部送信に関する事項を以下のとおり公表します。
        </p>
        <dl class="divide-y divide-editorial-border border border-editorial-border bg-editorial-cream px-5 py-2 text-sm leading-7">
          <div class="py-3">
            <dt class="font-semibold text-editorial-ink">サービス名 / 送信先</dt>
            <dd class="mt-0.5 text-editorial-body">Google Analytics 4 / Google LLC（所在地：アメリカ合衆国）</dd>
          </div>
          <div class="py-3">
            <dt class="font-semibold text-editorial-ink">送信される利用者情報の内容</dt>
            <dd class="mt-0.5 text-editorial-body">閲覧したページの URL・タイトル、リファラ、閲覧日時・滞在時間、画面遷移・イベント情報、利用環境（OS、ブラウザ、端末種別、画面解像度、言語設定）、Cookie 等により生成される識別子（Client ID 等）、おおまかな地域情報の推定に一時利用される通信情報（GA4 側で IP アドレス自体は保存されません）</dd>
          </div>
          <div class="py-3">
            <dt class="font-semibold text-editorial-ink">当運営者における利用目的</dt>
            <dd class="mt-0.5 text-editorial-body">本サービスのアクセス状況・利用傾向の把握およびコンテンツ・機能の改善のため</dd>
          </div>
          <div class="py-3">
            <dt class="font-semibold text-editorial-ink">送信先（Google LLC）における利用目的</dt>
            <dd class="mt-0.5 text-editorial-body">アクセス解析サービスの提供、および Google のプライバシーポリシー・規約に基づく同社のサービス提供・改善等のため</dd>
          </div>
        </dl>
        <p>
          Google Analytics 4 によるデータの収集・処理方法、利用規約およびプライバシーポリシーの詳細は、以下をご確認ください。
        </p>
        <ul>
          <li>
            <a
              href="https://policies.google.com/technologies/partner-sites?hl=ja"
              target="_blank"
              rel="noopener noreferrer"
            >ユーザーが Google パートナーのサイトやアプリを使用する際の Google によるデータ使用（外部サイト）</a>
          </li>
          <li>
            <a
              href="https://marketingplatform.google.com/about/analytics/terms/jp/"
              target="_blank"
              rel="noopener noreferrer"
            >Google アナリティクス利用規約（外部サイト）</a>
          </li>
          <li>
            <a
              href="https://policies.google.com/privacy?hl=ja"
              target="_blank"
              rel="noopener noreferrer"
            >Google プライバシーポリシー（外部サイト）</a>
          </li>
        </ul>
        <p>
          <strong>無効化（オプトアウト）の方法：</strong>
          利用者は、お使いのブラウザ設定で Cookie を無効にするか、
          <a
            href="https://tools.google.com/dlpage/gaoptout?hl=ja"
            target="_blank"
            rel="noopener noreferrer"
          >Google アナリティクス オプトアウト アドオン（外部サイト）</a>
          を利用することで、Google Analytics 4 による情報収集を拒否することができます。
        </p>
      </section>

      <section class="space-y-3">
        <h2>4. 外部インフラサービスの利用について</h2>
        <p>
          本サービスは、Web サイトの配信、セキュリティ保護、店舗情報・記事データおよび画像の保管・提供のため、以下の外部インフラサービスを利用しています。通信の過程において、各サービス提供者のサーバー（アメリカ合衆国その他海外のサーバーを含みます。）で IP アドレス等のアクセス情報が処理される場合があります。なお、店舗情報・記事データ・画像の本データは日本国内（東京リージョン）のサーバーに保管しています。
        </p>
        <ul>
          <li>
            <strong>Cloudflare, Inc.</strong>（所在地：アメリカ合衆国／用途：Web サイトのホスティング・配信、HTTPS 暗号化通信、セキュリティ保護）—
            <a
              href="https://www.cloudflare.com/ja-jp/privacypolicy/"
              target="_blank"
              rel="noopener noreferrer"
            >Cloudflare プライバシーポリシー（外部サイト）</a>
          </li>
          <li>
            <strong>Supabase, Inc.</strong>（所在地：アメリカ合衆国／用途：店舗情報・記事データ・画像の保管および配信）—
            <a
              href="https://supabase.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >Supabase プライバシーポリシー（英語・外部サイト）</a>
          </li>
        </ul>
      </section>

      <section class="space-y-3">
        <h2>5. 第三者提供について</h2>
        <p>
          当運営者は、あらかじめ利用者の同意を得た場合、または法令に基づく場合、人の生命、身体もしくは財産の保護のために必要がある場合など法令で認められる場合を除き、利用者の情報を第三者に提供しません。なお、前 2 項に記載したアクセス解析ツールの利用に伴う外部送信および外部インフラサービスにおける処理については、各項に定めるとおり取り扱います。
        </p>
      </section>

      <section class="space-y-3">
        <h2>6. 安全管理措置</h2>
        <p>
          当運営者は、通信の暗号化（HTTPS / TLS）、データベースの行レベルセキュリティ（RLS）を含む適切なアクセス制御・権限管理等を実施し、情報の漏えい、滅失、毀損および不正アクセスの防止に努めます。
        </p>
      </section>

      <section class="space-y-3">
        <h2>7. 本方針の変更</h2>
        <p>
          当運営者は、法令の改正や本サービスの機能・構成の変更等に応じて、本方針の内容を予告なく改定することがあります。改定後の内容は、本ページに掲載した時点から効力を生じるものとします。
        </p>
      </section>

      <footer class="flex flex-wrap items-center justify-between gap-4 border-t border-editorial-border pt-6 text-sm text-editorial-muted">
        <p class="font-medium text-editorial-ink">ラーメンイキタイ運営者</p>
        <div class="flex flex-wrap items-center gap-3">
          <NuxtLink to="/site-policy" class="action-secondary">このサイトについて</NuxtLink>
          <NuxtLink to="/ramen" class="action-pill">トップへ戻る</NuxtLink>
        </div>
      </footer>
    </article>
  </div>
</template>
