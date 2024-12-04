<template>
    <div class="mx-auto w-11/12 text-right">
        <Link :href="route('admin.category.index')"
              class="curosor-pointer px-4 py-2 ms-4 border-2 border-purple-400 font-medium text-purple-500 rounded-md hover:bg-purple-500 hover:text-white transition-all">
            カテゴリー
        </Link>
        <Link :href="route('admin.keyword.index')"
              class="curosor-pointer px-4 py-2 ms-4 border-2 border-green-400 font-medium text-green-500 rounded-md hover:bg-green-500 hover:text-white transition-all">
            キーワード
        </Link>
        <Link :href="route('admin.shop.index')"
              class="curosor-pointer px-4 py-2 ms-4 border-2 border-indigo-400 font-medium text-indigo-500 rounded-md hover:bg-indigo-500 hover:text-white transition-all">
            お店
        </Link>
        <Link :href="route('admin.item.index')"
              class="curosor-pointer px-4 py-2 ms-4 border-2 border-emerald-400 font-medium text-emerald-500 rounded-md hover:bg-emerald-500 hover:text-white transition-all">
            商品
        </Link>
        <Link :href="route('admin.article.index')"
              class="curosor-pointer px-4 py-2 ms-4 border-2 border-pink-400 font-medium text-pink-500 rounded-md hover:bg-pink-500 hover:text-white transition-all">
            コラム
        </Link>
        <a :href="route('ramen.index')" target="_blank"
           class="curosor-pointer px-3 py-1 ms-4 border-b border-blue-400 font-medium text-blue-500 hover:bg-blue-500 hover:text-white transition-all">
            トップページを見る
        </a>
        <Link :href="route('admin.ramen.generate')"
              class="curosor-pointer px-3 py-1 ms-4 border-b border-yellow-400 font-medium text-yellow-500 hover:bg-yellow-500 hover:text-white transition-all">
            生成
        </Link>
    </div>
</template>

<script setup>
import { Link } from '@inertiajs/vue3';
</script>
