<script setup>
import { ref } from 'vue';
import { Head, Link, useForm } from '@inertiajs/vue3';

const props = defineProps({
    shops: Object
})

const categories = [
    '味', '種類', '濃淡',
]

const keywords_taste = [
    {
        id: 1,
        name: '塩'
    },
    {
        id: 2,
        name: '醤油'
    },
    {
        id: 3,
        name: '豚骨'
    },
    {
        id: 4,
        name: 'みそ'
    }
];
const keywords_kind = [
    {
        id: 1,
        name: '細麺'
    },
    {
        id: 2,
        name: '太麺'
    },
    {
        id: 3,
        name: 'つけ麺'
    },
    {
        id: 4,
        name: 'ちぢれ麺'
    }
];
const keywords_texture = [
    {
        id: 1,
        name: 'こってり'
    },
    {
        id: 2,
        name: 'ドロドロ'
    },
    {
        id: 3,
        name: 'あっさり'
    }
];

const form = useForm({
    name: null,
    price: null,
    image: null,
    shop_id: null,

    taste: null,
    kind: null,
    texture: null,
})

const imagePreview = ref('');
const handleFileChange = (event) => {
    const file = event.target.files[0];
    form.image = file;
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.value = e.target.result;
        }
        reader.readAsDataURL(file);
    }
}

const submit = () => {
    form.post(route('admin.item.store'));
}

</script>

<template>

    <Head title="【商品】新規作成画面" />

    <div class="bg-gray-200 py-6">
        <h1 class="bg-white w-11/12 h-32 mx-auto rounded-xl
        text-center content-center text-black text-xl font-bold">
            【商品】新規作成画面</h1>
    </div>

    <div class="bg-gray-200 py-4">

        <div class="w-11/12 mx-auto">

            <div class="bg-gray-100 h-14 px-5 content-center font-semibold rounded-t-xl">
                <Link :href="route('admin.article.index')" class="border-b border-black">
                一覧画面へ</Link>
            </div>

            <div class="bg-white mx-auto p-6 rounded-b-xl">

                <form @submit.prevent="submit">

                    <div class="flex flex-col">

                        <div class="mb-6">
                            <div class="mb-2 font-medium">商品名
                                <span class="text-red-600 text-xs">必須</span></div>
                            <div v-if="form.errors.name" class="text-red-500">
                                {{ form.errors.name }}</div>
                            <input type="text" v-model="form.name" placeholder="魚介つけ麺"
                                class="py-2 px-3 w-full border-gray-300 rounded-lg">
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">価格
                                <span class="text-red-600 text-xs">必須</span></div>
                            <div v-if="form.errors.price" class="text-red-500">
                                {{ form.errors.price }}</div>
                            <input type="text" v-model="form.price" placeholder="850"
                                class="py-2 px-3 w-full border-gray-300 rounded-lg">
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">店名</div>
                            <div v-if="form.errors.shop_id" class="text-red-500">
                                {{ form.errors.shop_id }}</div>
                            <select v-model="form.shop_id" class="py-2 px-3 w-full border-gray-300 rounded-lg">
                                <option value="">選択してください</option>
                                <option v-for="shop in shops" :value="shop.id">{{ shop.name }}</option>
                            </select>
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">味</div>
                            <div v-if="form.errors.taste" class="text-red-500">
                                {{ form.errors.taste }}</div>
                            <select v-model="form.taste" class="py-2 px-3 w-full border-gray-300 rounded-lg">
                                <option value="">選択してください</option>
                                <option v-for="taste in keywords_taste" :value="taste.id">{{ taste.name }}</option>
                            </select>
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">種類</div>
                            <div v-if="form.errors.kind" class="text-red-500">
                                {{ form.errors.kind }}</div>
                            <select v-model="form.kind" class="py-2 px-3 w-full border-gray-300 rounded-lg">
                                <option value="">選択してください</option>
                                <option v-for="kind in keywords_kind" :value="kind.id">{{ kind.name }}</option>
                            </select>
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">濃淡</div>
                            <div v-if="form.errors.texture" class="text-red-500">
                                {{ form.errors.texture }}</div>
                            <select v-model="form.texture" class="py-2 px-3 w-full border-gray-300 rounded-lg">
                                <option value="">選択してください</option>
                                <option v-for="texture in keywords_texture" :value="texture.id">{{ texture.name }}</option>
                            </select>
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">商品画像</div>
                            <div v-if="form.errors.image" class="text-red-500">
                                {{ form.errors.image }}</div>
                            <input type="file" name="image" @input="handleFileChange"
                                class="mb-2 py-2 border-gray-300 rounded-lg">
                            <div class="w-80">
                                <img v-if="imagePreview" :src="imagePreview" alt="">
                                <img v-else src="/image/default.jpg" alt="">
                            </div>
                        </div>

                        <div>
                            <button type="submit" class="font-medium text-gray-600rounded-md
                                cursor-pointer px-3 py-1 border border-gray-500
                                hover:bg-gray-500 hover:text-white transition-all">
                                登録
                            </button>
                        </div>
                    </div>
                </form>

            </div>
        </div>
    </div>

</template>
