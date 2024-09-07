<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="keywords" content="ラーメンイキタイ,浜松ラーメン,ラーメン, 浜松駅 , 浜松,浜松市,"/>
    <meta name="description" content="静岡県浜松市内のラーメン検索サイト「ラーメンイキタイ」は、浜松市内のラーメン店を掲載しています。エリアの絞り込みやラーメンの系統、営業時間、好きな味から、あなたにぴったりのラーメンが見つかります！皆さんからのラーメン情報も募集しています！"/>
    <link rel="shortcut icon" href="/image/favicon.ico" type="image/vnd.microsoft.icon"/>
    <link rel="icon" href="/image/favicon.ico" type="image/vnd.microsoft.icon"/>
    <link rel="apple-touch-icon" href="/image/app-icon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1">
	<title>{{ $article->title }} | ラーメンコラム | ラーメンイキタイ</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white">

    <header class="bg-orange-500/80">
        <div class="m-auto w-11/12 py-4 flex items-center">
            <a href="{{ $baseUrl }}ramen" class="text-white"><img src="/image/icon_home.png" alt="ホームアイコン" class="h-4 mr-2"></a>
            <a href="{{ $baseUrl }}ramen" class="text-white font-semibold">ホームへ戻る</a>
        </div>
    </header>

    <main class="bg-orange-100 container mx-auto rounded-md pt-10 pb-20">

        <div class="flex flex-col container px-10">
            <div class="mb-8 mx-auto">
                <img src="/image/noimg.png" alt="">
            </div>

            <h1 class="mb-8 text-3xl font-medium">{{ $article->title }}</h1>

            <div class="mb-8 text-md">更新日：{{ $article->created_at->format('Y-m-d') }}</div>

            <div class="mb-20 text-lg">
                <div class="mb-8">{!! $article->content !!}</div>
                <p class="text-sm text-gray-600">※本記事で紹介するラーメンの歴史や特徴には、さまざまな説があり、これがすべての事実を網羅するものではない点にご留意ください。</p>
            </div>
        </div>

        <div class="pb-8">
            <a href="{{ $baseUrl }}article/ramen-list.html" class="border-yellow-500 mx-auto rounded-md border bg-white block w-40 hover:bg-orange-500">
                <p class="text-gray-700 text-center my-5 font-semibold hover:text-white">一覧へ戻る</p>
            </a>
        </div>


    </main>

    <footer class="bg-amber-900">
        <div class="text-2xl text-white font-black text-center pt-10 drop-shadow">ラーメンイキタイ</div>
        <p class="pb-16 text-center text-white">in浜松</p>
        <p class="pb-6 text-center text-white"><a href="/pdf/site-policy.pdf" target="_blank">このサイトについて</a></p>
        <p class="text-center text-white"><a href="/pdf/privacy-policy.pdf" target="_blank">個人情報保護方針</a></p>
        <p class="pt-16 text-center text-white">©2024 ramen-ikitai</p>
    </footer>
</body>
</html>
