<script setup lang="ts">
import { POLICY_LAST_UPDATED, POLICY_LAST_UPDATED_ISO } from '~~/shared/utils/policy'

const breadcrumbs = [
  { label: 'トップ', to: '/ramen' },
  { label: 'このサイトについて' },
] as const

usePageSeo({
  title: 'このサイトについて | ラーメンイキタイ',
  description: '浜松市のラーメン店検索サイト「ラーメンイキタイ」のサイトポリシー（著作権、禁止事項、推奨環境、免責事項、リンク方針等）です。',
  path: '/site-policy',
  type: 'website',
})
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <SiteBreadcrumbs :items="breadcrumbs" />

    <article class="surface-card policy-body space-y-8 p-6 sm:p-12">
      <header class="space-y-3 border-b border-editorial-border pb-6">
        <p class="section-eyebrow">Site Policy</p>
        <h1 class="font-serif text-2xl font-medium leading-snug tracking-[0.06em] text-editorial-ink sm:text-3xl">
          このサイトについて
        </h1>
        <p class="text-sm text-editorial-muted tabular-nums">
          最終改定日：<time :datetime="POLICY_LAST_UPDATED_ISO">{{ POLICY_LAST_UPDATED }}</time>
        </p>
        <p class="pt-1">
          ラーメンイキタイ運営者（以下「当運営者」といいます。）が運営する浜松市のラーメン店検索サイト「ラーメンイキタイ」（https://www.ramen-ikitai.com、以下「本サービス」といいます。）をご利用いただくにあたり、以下のサイトポリシー（以下「本ポリシー」といいます。）をご確認のうえご利用ください。本サービスをご利用いただいた場合、本ポリシーにご同意いただいたものとみなします。
        </p>
      </header>

      <section class="space-y-3">
        <h2>1. 著作権・知的財産権について</h2>
        <p>
          本サービスに掲載されているコンテンツ（文章、写真、画像、図画、各種データ等）の著作権その他の知的財産権は、当運営者または正当な権利を有する情報提供者に帰属します。
        </p>
        <p>
          著作権法で認められる私的使用のための複製や適切な引用の範囲を超えて、権利者の許可なく複製、転載、改変、販売、再配布、公衆送信等を行うことを禁止します。ただし、個別のコンテンツに別途利用条件が定められている場合は、当該条件が優先されます。
        </p>
        <p>
          なお、本サービスに記載されている店舗名、会社名、サービス名等は、各権利者の商標または登録商標です。
        </p>
      </section>

      <section class="space-y-3">
        <h2>2. 禁止事項</h2>
        <p>本サービスの利用にあたり、以下の行為を禁止します。</p>
        <ul>
          <li>法令または公序良俗に違反する行為</li>
          <li>当運営者、掲載店舗または第三者の知的財産権、名誉、信用、プライバシーその他の権利・利益を侵害する行為</li>
          <li>本サービスのサーバーやネットワークに過度な負荷をかける行為（自動ツール等による大量アクセス・無断スクレイピング等を含みます）</li>
          <li>不正アクセス、リバースエンジニアリング、その他本サービスの運営・提供を妨害する行為</li>
          <li>本サービスに掲載された画像・文章・データを無断で転載・再配布・商業利用する行為</li>
        </ul>
      </section>

      <section class="space-y-3">
        <h2>3. 個人情報の取扱い・Cookie・アクセス解析について</h2>
        <p>
          本サービスにおけるアクセス情報、Cookie、Google Analytics 4（GA4）による外部送信および外部インフラサービスの取扱いについては、
          <NuxtLink to="/privacy-policy">個人情報保護方針</NuxtLink>
          をご確認ください。
        </p>
      </section>

      <section class="space-y-3">
        <h2>4. 通信の暗号化（HTTPS / TLS）について</h2>
        <p>
          本サービスは、すべてのページで HTTPS（TLS）による暗号化通信を採用しており、利用者と本サービス間の通信内容の盗聴や改ざんの防止に努めています。
        </p>
      </section>

      <section class="space-y-3">
        <h2>5. 推奨環境</h2>
        <p>本サービスを快適にご利用いただくため、以下の環境での閲覧を推奨しています。</p>
        <ul>
          <li><strong>Web ブラウザ</strong>：Google Chrome、Safari、Microsoft Edge、Mozilla Firefox の各最新版（スマートフォン・PC）</li>
          <li><strong>JavaScript</strong>：有効に設定してください</li>
        </ul>
        <p>
          推奨環境以外のブラウザや設定によっては、画面の表示や一部機能が正しく動作しない場合があります。
        </p>
      </section>

      <section class="space-y-3">
        <h2>6. 免責事項</h2>
        <p>
          本サービスに掲載している店舗情報（営業時間、定休日、住所、メニュー、URL、開店・閉店情報等）およびコラム記事は、できる限り正確な情報の掲載に努めていますが、掲載時点の情報であり、時間の経過により変更または終了している場合があります。当運営者は、掲載情報の正確性、最新性、完全性および有用性について保証するものではありません。
        </p>
        <p>
          本サービスは無料で情報提供を行うものであり、掲載情報の利用およびご来店の判断は利用者ご自身の責任において行っていただくものとします。ご来店の際は、事前に各店舗の公式サイト・SNS 等で最新情報をご確認いただくことをおすすめします。
        </p>
        <p>
          本サービスの内容、URL、機能は、予告なく変更、削除、または提供を停止・中断することがあります。
        </p>
        <p>
          本サービスの利用、掲載情報の利用、本サービスの変更・停止・中断、またはリンク先サイトの利用に関連して利用者に損害が生じた場合であっても、当運営者の責めに帰すべき事由がないときは責任を負いません。また、当運営者に責任が生じる場合であっても、当運営者に故意または重大な過失がある場合を除き、通常生ずべき直接かつ現実の損害の範囲を超えて責任を負わないものとします（逸失利益および特別損害については責任を負いません）。
        </p>
      </section>

      <section class="space-y-3">
        <h2>7. リンクについて</h2>
        <h3>本サービスへのリンク</h3>
        <p>
          本サービスへのリンクは、原則として自由です（事前の連絡は不要です）。ただし、以下のようなサイトまたはそのおそれのあるサイトからのリンクはお断りします。
        </p>
        <ul>
          <li>本サービス、当運営者、または掲載店舗等を誹謗・中傷する内容、あるいは本サービスの運営を妨害するサイト</li>
          <li>公序良俗に反する内容や違法・反社会的な内容を含むサイト</li>
          <li>知的財産権その他の第三者の権利を侵害するサイト</li>
          <li>インラインフレーム内での表示など、本サービスのコンテンツであることが不明確となる形態でのリンク</li>
          <li>本サービスと提携・協力関係にある、または本サービスが支持・推奨していると誤認させる形態でのリンク</li>
          <li>その他、当運営者が不適切と判断するサイト</li>
        </ul>
        <p>
          上記に該当すると当運営者が判断した場合、リンクの削除を要請することがあります。
        </p>

        <h3>外部サイトへのリンク</h3>
        <p>
          本サービスからリンクしている第三者のサイトの内容は、それぞれ各サイトの責任で管理されており、当運営者の管理下にはありません。リンク先サイトの内容や利用によって生じた損害についての責任の範囲は、前項の免責事項に定めるとおりとします。
        </p>
      </section>

      <section class="space-y-3">
        <h2>8. 準拠法</h2>
        <p>
          本ポリシーの解釈および適用にあたっては、日本国法を準拠法とします。
        </p>
      </section>

      <section class="space-y-3">
        <h2>9. サイトポリシーの変更</h2>
        <p>
          当運営者は、必要に応じて本ポリシーの内容を予告なく改定することがあります。改定後の内容は、本ページに掲載した時点から効力を生じるものとします。
        </p>
      </section>

      <footer class="flex flex-wrap items-center justify-between gap-4 border-t border-editorial-border pt-6 text-sm text-editorial-muted">
        <p class="font-medium text-editorial-ink">ラーメンイキタイ運営者</p>
        <div class="flex flex-wrap items-center gap-3">
          <NuxtLink to="/privacy-policy" class="action-secondary">個人情報保護方針</NuxtLink>
          <NuxtLink to="/ramen" class="action-pill">トップへ戻る</NuxtLink>
        </div>
      </footer>
    </article>
  </div>
</template>
