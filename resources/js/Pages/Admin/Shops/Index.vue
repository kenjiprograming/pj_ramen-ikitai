<script setup>
import { Head, Link, usePage, useForm } from '@inertiajs/vue3'

defineProps({ shops: Object })
const page = usePage()

const form = useForm({});
const deleteShop = (shop) => {
    form.delete(route('admin.shop.destroy', shop), {
        preserveScroll: true,
    })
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
        ">店一覧</h1>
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
            <Link :href="route('admin.article.index')" class="
                curosor-pointer
                px-4 py-2 ms-4
                border-2 border-purple-400
                font-medium text-purple-500
                rounded-md
                hover:bg-purple-500 hover:text-white transition-all
                ">コラム一覧</Link>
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
                <Link :href="route('admin.shop.create')" class="
                    border-b border-black
                    ">新規作成
                </Link>

                <span class="
                    pl-4
                    ">count: {{ shops.length }}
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
                            <th class="table-header">店名</th>
                            <th class="table-header">住所</th>
                            <th class="table-header">URL</th>
                            <th class="table-header">緯度・経度</th>
                            <th class="table-header">駐車場</th>
                            <th class="table-header">操作</th>
                        </tr>
                    </thead>
                    <tbody class="
                    ">
                        <tr v-for="shop in shops" class="
                        bg-white
                        border-b border-gray-200
                        h-14
                        ">
                            <td class="table-cell w-2/12 text-center">{{ shop.name }}</td>
                            <td class="table-cell w-2/12 text-center">{{ shop.address }}</td>
                            <td class="table-cell w-1/12 text-center"><a :href="shop.url" target="_blank" class="border-b border-black">https:// ...</a></td>
                            <td class="table-cell w-2/12 text-center">{{ shop.latlon }}</td>
                            <td class="table-cell w-1/12 text-center">{{ shop.parking }}</td>
                            <td class="table-cell w-2/12 text-center">
                                <div class="
                                flex justify-evenly
                                ">
                                    <!-- <Link :href="route('admin.shop.show', shop)" class="
                                    border-b border-black
                                    ">詳細</Link> -->
                                    <Link :href="route('admin.shop.edit', shop)" class="
                                    border-b border-green-600 text-green-600
                                    ">編集</Link>
                                    <Link @click="deleteShop(shop)" class="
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
