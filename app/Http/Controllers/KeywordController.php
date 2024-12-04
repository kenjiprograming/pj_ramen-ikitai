<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreKeywordRequest;
use App\Http\Requests\UpdateKeywordRequest;
use App\Models\Category;
use App\Models\Keyword;
use Inertia\Inertia;

class KeywordController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $keywords = Keyword::with('category')->orderBy('id', 'desc')->get();

        return Inertia::render('Admin/Keywords/Index', [
            'keywords' => $keywords,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $categories = Category::orderBy('name')->get();

        return Inertia::render('Admin/Keywords/Create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreKeywordRequest $request)
    {
        $formData = $request->validated();

        Keyword::create($formData);

        return redirect()->route('admin.keyword.index')
            ->with('message', 'Keyword created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Keyword $keyword)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Keyword $keyword)
    {
        $categories = Category::orderBy('name')->get();

        return Inertia::render('Admin/Keywords/Edit', [
            'keyword' => $keyword,
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateKeywordRequest $request, Keyword $keyword)
    {
        $formData = $request->validated();

        $keyword->update($formData);

        return redirect()->route('admin.keyword.index')
            ->with('message', 'Keyword updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Keyword $keyword)
    {
        $keyword->delete();

        return redirect()->route('admin.keyword.index')
            ->with('message', 'Keyword deleted successfully.');
    }
}
