<script setup>
import { Head, Link, usePage, useForm } from '@inertiajs/vue3'

defineProps({
    articles: Object
})

const page = usePage()

const formattedDate = (inputDate) => {
    const date = new Date(inputDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

const truncate = (text, length = 150) => {
    return text.length > length ? text.substring(0, length) + '...' : text;
}
</script>

<template>

    <Head title="一覧画面" />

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
        ">リスト表示</h1>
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
            </div>

            <div class="bg-white mx-auto p-6 rounded-b-xl">

                <header class="bg-orange-500/80">
                    <div class="m-auto w-11/12 py-4 flex items-center">
                        <a href="javascript:void(0);" class="text-white"><img src="/image/icon_home.png" alt="ホームアイコン"
                                class="h-4 mr-2"></a>
                        <a href="javascript:void(0);" class="text-white font-semibold">ホームへ戻る</a>
                    </div>
                </header>

                <main class="bg-orange-100 flex flex-col mx-auto container px-10 py-20">

                    <div v-for="article in articles" :key="article.id">

                        <a href="javascript:void(0)">
                            <div class="lg:grid lg:grid-cols-4 lg:items-center lg:mb-8 mb-16 hover:bg-orange-200 transition-all">
                                <div class="lg:col-span-1 mb-4">
                                    <img src="/image/noimg.png" alt="" class="mx-auto">
                                </div>

                                <div class="lg:col-span-3 lg:ms-4 mb-4">
                                    <h1 class="mb-2 text-xl font-medium">{{ article.title }}</h1>

                                    <div class="mb-2 text-sm">更新日：{{ formattedDate(article.updated_at) }}</div>

                                    <div class="mb-8 text-md">
                                        <div class="mb-8 " v-html="truncate(article.content)"></div>
                                    </div>
                                </div>
                            </div>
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
