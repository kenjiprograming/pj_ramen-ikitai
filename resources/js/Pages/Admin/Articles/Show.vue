<script setup>
import { Head, Link } from '@inertiajs/vue3';

defineProps({
    article: Object
})

const formattedDate = (inputDate) => {
    const date = new Date(inputDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

</script>

<template>

    <Head title="詳細画面" />

    <div class="
    bg-gray-200
    py-6
    ">
        <h1 class="
        bg-white
        w-11/12 h-32
        mx-auto
        rounded-xl
        text-center content-center
        text-black text-xl font-bold
        ">詳細画面</h1>
    </div>

    <div class="
        bg-gray-200
        py-4
        ">

        <div class="
            w-11/12
            mx-auto
            ">

            <div class="
                bg-gray-100
                h-14 px-5
                content-center
                font-semibold
                rounded-t-xl
                ">
                <Link :href="route('admin.article.index')" class="
                    border-b border-black
                    ">一覧画面へ
                </Link>
                <Link :href="route('admin.article.edit', article.id)" class="
                    ml-4
                    text-green-600 border-b border-green-600
                    ">編集
                </Link>
            </div>

            <div class="bg-white mx-auto p-6 rounded-b-xl">

                <header class="bg-orange-500/80">
                    <div class="m-auto w-11/12 py-4 flex items-center">
                        <a href="javascript:void(0);" class="text-white"><img src="/image/icon_home.png" alt="ホームアイコン"
                                class="h-4 mr-2"></a>
                        <a href="javascript:void(0);" class="text-white font-semibold">ホームへ戻る</a>
                    </div>
                </header>

                <main class="bg-orange-100 flex flex-col container px-10 py-20">

                    <div class="mb-8 mx-auto">
                        <img src="/image/noimg.png" alt="">
                    </div>

                    <h1 class="mb-8 text-3xl font-medium">{{ article.title }}</h1>

                    <div class="mb-8 text-md">更新日：{{ formattedDate(article.updated_at) }}</div>

                    <div class="mb-20 text-lg">
                        <div class="mb-8 font-medium" v-html="article.content"></div>
                        <p class="text-sm text-gray-600">※本記事で紹介するラーメンの歴史や特徴には、さまざまな説があり、これがすべての事実を網羅するものではない点にご留意ください。</p>
                    </div>

                    <div class="pb-8">
                        <a href="javascript:void(0)" class="border-yellow-500 mx-auto rounded-md border bg-white block w-40 hover:bg-orange-500">
                            <p class="text-gray-700 text-center my-5 font-semibold hover:text-white">一覧へ戻る</p>
                        </a>
                    </div>
                </main>

                <footer class="bg-amber-900">
                    <div class="text-2xl text-white font-black text-center pt-10 drop-shadow">ラーメンイキタイ</div>
                    <p class="pb-16 text-center text-white">in浜松</p>
                    <p class="pb-6 text-center text-white"><a href="javascript:void(0);" target="_blank">このサイトについて</a>
                    </p>
                    <p class="text-center text-white"><a href="javascript:void(0);" target="_blank">個人情報保護方針</a></p>
                    <p class="pt-16 text-center text-white">©2024 ramen-ikitai</p>
                </footer>

            </div>
        </div>
    </div>

</template>
