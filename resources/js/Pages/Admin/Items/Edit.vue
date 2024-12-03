<script setup>
import { ref } from 'vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';

const props = defineProps({
    shop: Object
})

const form = useForm({
    name:      props.shop.name,
    address:   props.shop.address,
    url:       props.shop.url,
    latlon:    props.shop.latlon,
    parking:   props.shop.parking,
    image:     null,
    old_image: props.shop.image,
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
    router.post(route('admin.shop.update', props.shop), {
        _method: 'put',
        name:      form.name,
        address:   form.address,
        url:       form.url,
        latlon:    form.latlon,
        parking:   form.parking,
        image:     form.image,
        old_image: form.old_image,
    });
}

</script>

<template>

    <Head title="【店】編集画面" />

    <div class="bg-gray-200 py-6">
        <h1 class="bg-white w-11/12 h-32 mx-auto rounded-xl
        text-center content-center text-black text-xl font-bold">
            【店】編集画面</h1>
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
                            <div class="mb-2 font-medium">店名
                                <span class="text-red-600 text-xs">必須</span></div>
                            <div v-if="form.errors.name" class="text-red-500">
                                {{ form.errors.name }}</div>
                            <input type="text" v-model="form.name" placeholder="甘藍屋"
                                class="py-2 px-3 w-full border-gray-300 rounded-lg">
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">住所
                                <span class="text-red-600 text-xs">必須</span></div>
                            <div v-if="form.errors.address" class="text-red-500">
                                {{ form.errors.address }}</div>
                            <input type="text" v-model="form.address" placeholder="静岡県浜松市中央区大蒲町８３−１８"
                                class="py-2 px-3 w-full border-gray-300 rounded-lg">
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">食べログURL</div>
                            <div v-if="form.errors.url" class="text-red-500">
                                {{ form.errors.url }}</div>
                            <input type="text" v-model="form.url" placeholder="https://tabelog.com/shizuoka/A2202/A220201/22019201/"
                                class="py-2 px-3 w-full border-gray-300 rounded-lg">
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">緯度・経度
                                <span class="text-red-600 text-xs">必須</span></div>
                            <div v-if="form.errors.latlon" class="text-red-500">
                                {{ form.errors.latlon }}</div>
                            <input type="text" v-model="form.latlon" placeholder="34.71530355344382, 137.76362938323024"
                                class="py-2 px-3 w-full border-gray-300 rounded-lg">
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">駐車場</div>
                            <div v-if="form.errors.parking" class="text-red-500">
                                {{ form.errors.parking }}</div>
                            <input type="text" v-model="form.parking" placeholder="目の前4台、第二5台"
                                class="py-2 px-3 w-full border-gray-300 rounded-lg">
                        </div>

                        <div class="mb-6">
                            <div class="mb-2 font-medium">画像</div>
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
                                登録
                            </button>
                        </div>
                    </div>
                </form>

            </div>
        </div>
    </div>

</template>
