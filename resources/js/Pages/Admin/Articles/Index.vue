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

const form = useForm({});
const deletearticle = (article) => {
    form.delete(route('admin.article.destroy', article), {
        preserveScroll: true,
    })
}

const truncate = (text, length = 100) => {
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
        ">コラム一覧画面</h1>
    </div>

    <div v-if="page.props.flash.message"
        class="p-4 text-sm text-green-700 bg-green-100 dark:bg-green-200 dark:text-green-800"
        role="alert">
        <span class="font-medium">
            {{ page.props.flash.message }}
        </span>
    </div>

    <div class="
        bg-gray-200
        py-4
        ">
        <div class="
            mx-auto
            w-11/12
            text-right
            ">
            <a :href="route('ramen.index')" target="_blank" class="
                curosor-pointer
                px-3 py-1
                border-b border-blue-400
                font-medium text-blue-500
                hover:bg-blue-500 hover:text-white transition-all
                ">トップページを見る</a>
            <Link :href="route('admin.ramen.index')" class="
                curosor-pointer
                px-4 py-2 ms-4
                border-2 border-orange-400
                font-medium text-orange-500
                rounded-md
                hover:bg-orange-500 hover:text-white transition-all
                ">ラーメン一覧</Link>
            <Link :href="route('admin.ramen.generate')" class="
                curosor-pointer
                px-4 py-2 ms-4
                border-2 border-yellow-400
                font-medium text-yellow-500
                rounded-md
                hover:bg-yellow-500 hover:text-white transition-all
                ">生成</Link>
        </div>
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
                <Link :href="route('admin.article.list')" class="
                    border-b border-green-600 text-green-600
                    ">リスト表示へ
                </Link>

                <Link :href="route('admin.article.create')" class="
                    ml-4 border-b border-black
                    ">新規作成
                </Link>

                <span class="
                    pl-4
                    ">count: {{ articles.length }}
                </span>
            </div>

            <div class="
            bg-white
            mx-auto px-5 pb-4
            rounded-b-xl
            ">
                <table class="
                table-auto w-full
                ">
                    <thead>
                        <tr class="
                        bg-white
                        border-b-2 border-gray-200
                        h-16
                        ">
                            <th class="table-header">日時</th>
                            <th class="table-header">タイトル</th>
                            <th class="table-header">コンテンツ</th>
                            <th class="table-header">操作</th>
                        </tr>
                    </thead>
                    <tbody class="
                    ">
                        <tr v-for="article in articles" class="
                        bg-white
                        border-b border-gray-200
                        h-14
                        ">
                            <td class="table-cell w-1/12 text-center">{{ formattedDate(article.updated_at) }}</td>
                            <td class="table-cell w-3/12 text-left">{{ article.title }}</td>
                            <td class="table-cell w-6/12 text-left">{{ truncate(article.content) }}</td>
                            <td class="table-cell w-2/12 text-center">
                                <div class="
                                flex justify-evenly
                                ">
                                    <Link :href="route('admin.article.show', article)" class="
                                    border-b border-black
                                    ">詳細</Link>
                                    <Link :href="route('admin.article.edit', article)" class="
                                    border-b border-green-600 text-green-600
                                    ">編集</Link>
                                    <Link href="#" @click="deletearticle(article)" class="
                                    border-b border-red-600 text-red-600
                                    ">削除</Link>
                                </div>
                            </td>
                        </tr>
                    </tbody>

                </table>
            </div>
        </div>

    </div>


</template>
