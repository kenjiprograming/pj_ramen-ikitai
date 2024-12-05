<script setup>
import { ref } from 'vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';

const props = defineProps({
    item: Object,
    shops: Object,
    categories: Object,
})

const form = useForm({
    name:        props.item.name,
    price:       props.item.price,
    shop_id:     props.item.shop_id,
    keyword_ids: props.item.keywords.map(keyword => keyword.id),
    image:       null,
    old_image:   props.item.image,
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
    router.post(route('admin.item.update', props.item), {
        _method: 'put',
        name:        form.name,
        price:       form.price,
        shop_id:     form.shop_id,
        keyword_ids: form.keyword_ids,
        image:       form.image,
        old_image:   form.old_image,
    });
}
</script>

<template>

    <Head title="【商品】編集画面" />

    <div class="bg-gray-200 py-6">
        <h1 class="bg-white w-11/12 h-32 mx-auto rounded-xl
        text-center content-center text-black text-xl font-bold">
            【商品】編集画面</h1>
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

                        <div class="mb-6" v-for="category in categories" :key="category.id">
                            <div class="mb-2 font-medium">{{ category.name }}</div>
                            <div v-if="form.errors.keyword_ids" class="text-red-500">
                                {{ form.errors.keyword_ids }}</div>
                            <div class="flex">
                                <template v-for="keyword in category.keywords" :key="keyword.id">
                                    <div class="me-4">
                                        <input type="checkbox" :value="keyword.id" v-model="form.keyword_ids" class="me-1">
                                        <label>{{ keyword.name }}</label>
                                    </div>
                                </template>
                            </div>
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">商品画像</div>
                            <div v-if="form.errors.image" class="text-red-500">
                                {{ form.errors.image }}</div>
                            <input type="file" name="image" @input="handleFileChange"
                                   class="mb-2 py-2 border-gray-300 rounded-lg">
                            <div class="w-80">
                                <img v-if="imagePreview" :src="imagePreview" alt="">
                                <img v-else-if="form.old_image" :src="'/upload/'+form.old_image" alt="">
                                <img v-else src="/image/default.jpg" alt="">
                            </div>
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
