<script setup>
import { Head, Link } from '@inertiajs/vue3';

defineProps({
    article: Object
})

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

            <div class="
                bg-white
                mx-auto p-6
                rounded-b-xl
                ">

                <div class="
                    flex flex-col
                    ">

                    <div class="
                        mb-6"
                        >
                        <div class="
                            mb-2
                            font-medium
                            ">タイトル
                        </div>
                        <div class="
                            py-2
                            w-full
                            ">
                            {{ article.title }}
                        </div>
                    </div>

                    <div class="
                        mb-6"
                        >
                        <div class="
                            mb-2
                            font-medium
                            ">内容
                        </div>
                        <div class="
                            py-2
                            w-full
                            ">
                            {{ article.content }}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

</template>
