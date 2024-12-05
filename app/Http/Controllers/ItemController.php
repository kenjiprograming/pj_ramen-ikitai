<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreItemRequest;
use App\Http\Requests\UpdateItemRequest;
use App\Models\Category;
use App\Models\Item;
use App\Models\Shop;
use Inertia\Inertia;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class ItemController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $items = Item::with('shop')->with('keywords')->orderBy('id', 'desc')->get();

        return Inertia::render('Admin/Items/Index', [
            'items' => $items,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $shops = Shop::all();
        $categories = Category::with('keywords')->get()->all();

        return Inertia::render('Admin/Items/Create', [
                'shops' => $shops,
                'categories' => $categories,
            ]
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreItemRequest $request)
    {
        $formData = $request->validated();
        $keywordIds = $formData['keyword_ids'];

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

        unset($formData['keyword_ids']);
        $item = Item::create($formData);
        $item->keywords()->sync($keywordIds);

        return to_route('admin.item.index')
            ->with('message', 'Item created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Item $item)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Item $item)
    {
        $item->load('keywords');
        $shops = Shop::all();
        $categories = Category::with('keywords')->get()->all();

        return Inertia::render('Admin/Items/Edit', [
            'item' => $item,
            'shops' => $shops,
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateItemRequest $request, Item $item)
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

        $item->update($formData);
        $item->keywords()->sync($formData['keyword_ids']);

        return to_route('admin.item.index')
            ->with('message', 'Item updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Item $item)
    {
        $canDeleted = $item->delete();

        if ($canDeleted && isset($item['image'])) {
            unlink(storage_path('app/public/upload/'). $item['image']);
        }

        return to_route('admin.item.index')
            ->with('message', 'Item deleted successfully.');
    }
}
