<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreShopRequest;
use App\Http\Requests\UpdateShopRequest;
use App\Models\Shop;
use Inertia\Inertia;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class ShopController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('Admin/Shops/Index', [
            'shops' => Shop::orderBy('id', 'desc')->get(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Admin/Shops/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreShopRequest $request)
    {
        $formData = $request->validated();

        if ($image = $request->file('image')) {
            $imageName = $image->getFilename().'.'. $image->getClientOriginalExtension();
            $image->storeAs('public/upload', $imageName);
            $imagePath = storage_path('app/public/upload/' . $imageName);

            $manager = new ImageManager(new Driver());
            $img = $manager->read($imagePath);
            $img->cover(465, 315);
            $img->save($imagePath);

            $formData['image'] = $imageName;
        }

        Shop::create($formData);

        return to_route('admin.shop.index')
            ->with('message', 'Shop created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Shop $shop)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Shop $shop)
    {
        return Inertia::render('Admin/Shops/Edit', [
            'shop' => $shop,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateShopRequest $request, Shop $shop)
    {
        $formData = $request->validated();

        if ($image = $request->file('image')) {
            $imageName = $image->getFilename().'.'. $image->getClientOriginalExtension();
            $image->storeAs('public/upload', $imageName);
            $imagePath = storage_path('app/public/upload/' . $imageName);

            $manager = new ImageManager(new Driver());
            $img = $manager->read($imagePath);
            $img->cover(465, 315);
            $img->save($imagePath);

            $formData['image'] = $imageName;

            if (!empty($formData['old_image'])) {
                unlink(storage_path('app/public/upload/'). $formData['old_image']);
            }
        }

        unset($formData['old_image']);

        $shop->update($formData);

        return to_route('admin.shop.index')
            ->with('message', 'Shop updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Shop $shop)
    {
        $canDeleted = $shop->delete();

        if ($canDeleted && isset($shop['image'])) {
            unlink(storage_path('app/public/upload/'). $shop['image']);
        }

        return to_route('admin.shop.index')
            ->with('message', 'shop deleted successfully.');
    }
}
