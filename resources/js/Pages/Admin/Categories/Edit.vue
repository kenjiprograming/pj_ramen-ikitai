<script setup>
import { ref } from 'vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';

const props = defineProps({
    category: Object
})

const form = useForm({
    name: props.category.name,
})

const getKeywordNames = (keywords) => {
    return keywords.map(keyword => keyword.name).join(', ');
};

const submit = () => {
    router.post(route('admin.category.update', props.category), {
        _method: 'put',
        name: form.name,
    });
}

</script>

<template>

    <Head title="【カテゴリー】編集画面" />

    <div class="bg-gray-200 py-6">
        <h1 class="bg-white w-11/12 h-32 mx-auto rounded-xl
        text-center content-center text-black text-xl font-bold">
            【カテゴリー】編集画面</h1>
    </div>

    <div class="bg-gray-200 py-4">

        <div class="w-11/12 mx-auto">

            <div class="bg-gray-100 h-14 px-5 content-center font-semibold rounded-t-xl">
                <Link :href="route('admin.category.index')" class="border-b border-black">
                一覧画面へ</Link>
            </div>

            <div class="bg-white mx-auto p-6 rounded-b-xl">

                <form @submit.prevent="submit">

                    <div class="flex flex-col">

                        <div class="mb-6">
                            <div class="mb-2 font-medium">名称
                                <span class="text-red-600 text-xs">必須</span></div>
                            <div v-if="form.errors.name" class="text-red-500">
                                {{ form.errors.name }}</div>
                            <input type="text" v-model="form.name" placeholder="味"
                                class="py-2 px-3 w-full border-gray-300 rounded-lg">
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">紐づけられているキーワード</div>
                            <div>{{ getKeywordNames(category.keywords) }}</div>
                        </div>

                        <div>
                            <button type="submit" class="font-medium text-gray-600rounded-md
                                curosor-pointer px-3 py-1 border border-gray-500
                                hover:bg-gray-500 hover:text-white transition-all">
                                更新
                            </button>
                        </div>
                    </div>
                </form>

            </div>
        </div>
    </div>

</template>
