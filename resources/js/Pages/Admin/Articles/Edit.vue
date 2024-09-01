<script setup>
import { ref } from 'vue';
import { Head, useForm, router, Link } from '@inertiajs/vue3';

const props = defineProps({
    article: Object
})

const form = useForm({
    title: props.article.title,
    content: props.article.content,
})

const submit = () => {
    router.post(route('admin.article.update', props.article), {
        _method: 'put',
        title: form.title,
        content: form.content,
    });
}
</script>

<template>
    <Head title="編集画面" />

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
            ">編集画面
        </h1>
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

            <div class="
                bg-white
                mx-auto p-6
                rounded-b-xl
                ">

                <form @submit.prevent="submit">

                    <div class="
                        flex flex-col
                        ">

                        <div class="
                            mb-6
                            ">

                            <div class="
                                mb-2
                                font-medium
                                ">タイトル
                            </div>
                            <div v-if="form.errors.title" class="
                                text-red-500
                                ">{{ form.errors.title }}
                            </div>
                            <input type="text" v-model="form.title" placeholder="つけ麺の素晴らしさとは？" class="
                                py-2 px-3
                                w-full
                                border-gray-300
                                rounded-lg
                                ">
                        </div>

                        <div class="
                            mb-6
                            ">
                            <div class="
                                mb-2
                                font-medium
                                ">内容
                            </div>
                            <div v-if="form.errors.content" class="
                                text-red-500
                                ">{{ form.errors.content }}
                            </div>
                            <textarea v-model="form.content" placeholder="つけ麺は伸びないからいつまで経っても美味しく食べれます。" rows="15" class="
                                py-2 px-3
                                w-full
                                border-gray-300
                                rounded-lg
                                ">
                                </textarea>
                        </div>

                        <div>
                            <button type="submit" class="
                                curosor-pointer
                                px-3 py-1
                                border border-gray-500
                                font-medium text-gray-600
                                rounded-md
                                hover:bg-gray-500 hover:text-white transition-all
                                ">更新
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>

</template>
