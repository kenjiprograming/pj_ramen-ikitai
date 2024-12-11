<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';

defineProps({
    recents: Object,
    articles: Object,
    categories: Object,
 })
const general = ref('');

const form = useForm({
    selectedKeywords: [],
})

const truncate = (text, length = 50) => {
    return text.length > length ? text.substring(0, length) + '...' : text;
}

const submit = () => {
    form.post(route('ramen.search'));
}
</script>

<template>
    <Head title="ラーメンイキタイ-浜松市内のラーメン検索サイト" />

    <!-- ここにhtmlを書いていく。bodyタグの中身だけ書けば良い。tailwindcssは勝手に効く。 -->
    <div class="bg-orange-100 m-auto">
        <!-- ヘッダー -->
        <div class="bg-[url('/image/ramen-pattern.jfif')] bg-cover">
            <div class="bg-orange-500/80 pt-10">
                <div class="pb-16">
                    <div class="text-2xl text-white font-black text-center drop-shadow">ラーメンイキタイ</div>
                    <div class="w-36 mx-auto font-bold text-center">in浜松</div>
                </div>
                <div class="pb-10">
                    <div class="flex justify-evenly pb-3">
                        <!-- 画像のsrcは/public/imageの中におく -->
                        <div class="ms-auto me-1">
                            <img src="/image/glass.svg" alt="glass.svg" class="w-4 h-6">
                        </div>
                        <div class="ms-1 me-auto text-white font-bold">自由に探す</div>
                    </div>
                    <div class="w-60 mx-auto ">
                        <input type="text" class="w-full border-yellow-500 rounded-md border" v-model="general">
                        <div v-if="general" class="w-1/4 mx-auto mt-2 bg-white rounded border border-white hover:bg-orange-500 text-center leading-8">
                            <Link :href="route('ramen.search', { all: general })" class="block text-orange-500 hover:text-white font-semibold">検索</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- コンテンツ -->
        <div>
            <div class="w-4/5 m-auto">
                <!-- 地区からラーメンを探す -->
                <div class="m-auto mt-6 mb-16">
                    <div class="w-full relative">
                        <img src="/image/area.png" class="w-full" alt="浜松駅周辺の画像">
                    </div>
                </div>
                <h1>下のキーワードから1つもしくは複数選んで検索ボタンを押すとラーメンが表示されるよ！</h1>
                <!-- キーワードから探す -->
                <form @submit.prevent="submit">
                    <template v-for="category in categories" :key="category.id">
                        <h2 class="mt-10 mb-6 text-xl font-bold text-gray-700">{{ category.name }}から探す</h2>
                        <div class="flex flex-wrap">
                            <template v-for="keyword in category.keywords" :key="keyword.id">
                                <label>
                                    <input type="checkbox" :value="keyword" v-model="form.selectedKeywords" class="mr-2">
                                    <span>{{ keyword.name }}</span>
                                </label>
<!--                                <Link :href="route('ramen.search', { type: '濃厚太麺' })"-->
<!--                                      class="border-yellow-500 rounded-md border bg-white block w-[49%] mr-[1%] mb-[1%] hover:bg-orange-500">-->
<!--                                    <p class="text-gray-700 text-center my-5 font-semibold hover:text-white">-->
<!--                                        {{ keyword.name }}-->
<!--                                    </p>-->
<!--                                </Link>-->
                            </template>
                        </div>
                    </template>
                    <div class="py-20">
                        <button class="border-yellow-500 mx-auto rounded-md border bg-white block w-40 hover:bg-orange-500">
                            <p class="text-gray-700 text-center my-5 font-semibold hover:text-white">検索</p>
                        </button>
                    </div>
                </form>

                <!-- 最近オープンしたラーメン店 -->
                <div v-if="Object.keys(recents).length > 0" class="bg-opacity-[60] bg-[3E2502]">
                    <h2 class="mt-10 mb-6 text-xl font-bold text-gray-700">最近オープンしたラーメン店</h2>
                    <div class="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 items-center gap-4">
                        <div v-for="recent in recents" class="md:mx-2 mx-auto p-1 mb-8 hover:bg-orange-200 transition-all">
                            <a :href="`/detail/ramen-${ recent.id }.html`">
                                <img class="" v-if="recent.image" :src="'/upload/'+ recent.image" :alt="recent.image">
                                <img class="" v-else src="/image/noimg.png" alt="画像なし">
                                <p class="font-semibold text-lg mb-2">{{ recent.name }}</p>
                            </a>
                        </div>
                    </div>
                </div>

                <!-- ラーメンコラム -->
                <h2 class="mt-10 mb-6 text-xl font-bold text-gray-700">ラーメンコラム</h2>
                <div class="pb-8 grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4">
                    <div v-for="article in articles" :key="article.id" class="mb-8 hover:bg-orange-200 transition-all p-1">
                        <a :href="`/article/ramen-${ article.id }.html`">
                            <img src="/image/noimg.png" alt="画像なし" class="mx-auto">
                            <div class="mt-4 px-4">
                                <p class="font-semibold text-lg mb-2">{{ article.title }}</p>
                                <p class="text-sm mb-2">{{ formattedDate(article.updated_at) }}</p>
                                <p v-html="truncate(article.content)"></p>
                            </div>
                        </a>
                    </div>
                </div>
                <div class="pb-20">
                    <a href="/article/ramen-list.html" class="border-yellow-500 mx-auto rounded-md border bg-white block w-40 hover:bg-orange-500">
                        <p class="text-gray-700 text-center my-5 font-semibold hover:text-white">一覧を見る</p>
                    </a>
                </div>
            </div>
        </div>
    </div>
    <!-- フッター -->
    <footer class="bg-amber-900	">
        <div class="text-2xl text-white font-black text-center pt-10 drop-shadow">ラーメンイキタイ</div>
        <p class="pb-16 text-center text-white">in浜松</p>
        <p class="pb-6 text-center text-white"><a href="/pdf/site-policy.pdf" target="_blank">このサイトについて</a></p>
        <p class="text-center text-white"><a href="/pdf/privacy-policy.pdf" target="_blank">個人情報保護方針</a></p>
        <p class="pt-16 text-center text-white">©2024 ramen-ikitai</p>
    </footer>
</template>
