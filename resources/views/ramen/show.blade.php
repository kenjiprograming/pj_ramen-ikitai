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
	<title>{{ $ramen->name }} | ラーメンイキタイ</title>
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

    <!-- 店名 -->
      <div class="flex pt-6 mb-4 w-11/12 m-auto">
        <h1 class="text-2xl font-bold text-gray-700 mr-2">{{ $ramen->name }}</h1>
        <div class="rounded-md bg-orange-500 flex justify-items-center items-center">
          <p class="text-white font-semibold px-4">{{ $ramen->type }}</p>
        </div>
      </div>
      <!-- 画像（店内・ラーメン） -->
      <div class="flex w-11/12 m-auto mb-2">
        <div class="mr-[1%]">
            @if ($ramen->image)
                <img src="/upload/{{ $ramen->image }}" alt="{{ $ramen->image }}" class="object-cover">
            @else
                <img src="/image/noimg.png" alt="画像なし" class="">
            @endif
          <p class="text-sm text-gray-500">画像は「<a href="{{ $ramen->url }}" target="_blank" class="underline">食べログ</a>」より引用。</p>
        </div>
      </div>
      <!-- 基本情報 -->
      <div class="w-11/12 m-auto pb-16">
        <h2 class="text-lg font-bold text-gray-700 mb-4">基本情報</h2>
        <!-- 基本データ -->
        <div class="relative overflow-x-auto">
            <table class="w-full text-left">
                <tbody>
                    <tr class="font-semibold">
                        <th scope="row" class="pr-2 py-2 whitespace-nowrap">店名</th>
                        <td class="">{{ $ramen->name }}</td>
                    </tr>
                    <tr class="font-semibold">
                        <th scope="row" class="pr-2 py-2 whitespace-nowrap">住所</th>
                        <td class="">{{ $ramen->address }}</td>
                    </tr>
                    <tr class="font-semibold">
                        <th scope="row" class="pr-2 py-2 whitespace-nowrap">味</th>
                        <td class="">{{ $ramen->taste }}</td>
                    </tr>
                    <!-- <tr class="font-semibold">
                        <th scope="row" class="pr-2 py-2 whitespace-nowrap">TEL</th>
                        <td class="">053-523-8393</td>
                    </tr> -->
                    <tr class="font-semibold">
                        <th scope="row" class="pr-2 py-2 whitespace-nowrap">定休日</th>
                        <td class="">
                            @if ($ramen->day_close)
                                <span>{{ $ramen->day_close }}</span>
                            @else
                                <span>なし</span>
                            @endif
                        </td>
                    </tr>
                    <!-- <tr class="font-semibold">
                        <th scope="row" class="pr-2 py-2 whitespace-nowrap">駐車場</th>
                        <td class="">2台</td>
                    </tr> -->
                    <tr class="font-semibold">
                        <th scope="row" class="pr-2 py-2 whitespace-nowrap">営業時間</th>
                        <td class="flex items-center">
                            <img src="/image/icon-clock.png" class="w-4 h-4 mr-1" alt="時計のアイコン">
                            <p class="text-base font-semibold">{{ $ramen->time_open }} ~ {{ $ramen->time_close }}
                                @if ($ramen->time_open_2)
                                    <span>, {{ $ramen->time_open_2 }} ~ {{ $ramen->time_close_2 }}</span>
                                @endif
                            </p>
                        </td>
                    </tr>
                    <tr class="font-semibold">
                        <th scope="row" class="pr-2 py-2 whitespace-nowrap">食べログURL</th>
                        <td class="underline"><a href="{{ $ramen->url }}" target="_blank">{{ $ramen->url }}</a></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <!-- <div class="mb-2">
          <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3279.19688575776!2d137.7293054756619!3d34.72543128188557!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x601ade5af4e95555%3A0x188415f6adc4aeb8!2z5rWc55Sw5bGx!5e0!3m2!1sja!2sjp!4v1717306950066!5m2!1sja!2sjp" width="100%" height="200" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div> -->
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
