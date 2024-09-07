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
	<title>ラーメンコラム一覧 | ラーメンイキタイ</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white">

    <header class="bg-orange-500/80">
        <div class="m-auto w-11/12 py-4 flex items-center">
            <a href="{{ $baseUrl }}ramen" class="text-white"><img src="/image/icon_home.png" alt="ホームアイコン" class="h-4 mr-2"></a>
            <a href="{{ $baseUrl }}ramen" class="text-white font-semibold">ホームへ戻る</a>
        </div>
    </header>

    <main class="bg-orange-100 container mx-auto rounded-md pt-10 pb-20 px-10">

        @foreach ($articles as $article)
            <a href="{{ $baseUrl }}article/ramen-{{ $article->id }}.html">
                <div class="lg:grid lg:grid-cols-4 lg:items-center lg:mb-8 mb-16 hover:bg-orange-200 transition-all">
                    <div class="lg:col-span-1 mb-4">
                        <img src="/image/noimg.png" alt="" class="mx-auto">
                    </div>

                    <div class="lg:col-span-3 lg:ms-4 mb-4">
                        <h1 class="mb-2 text-xl font-medium">{{ $article->title }}</h1>

                        <div class="mb-2 text-sm">更新日：{{ $article->created_at->format('Y-m-d') }}</div>

                        <div class="mb-8 text-md">
                            <div class="mb-8 ">{!! Str::limit($article->content, 150) !!}</div>
                        </div>
                    </div>
                </div>
            </a>
        @endforeach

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
