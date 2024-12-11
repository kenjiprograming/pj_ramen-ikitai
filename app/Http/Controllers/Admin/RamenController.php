<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\CategoryController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\View;
use Inertia\Inertia;
use Inertia\Response;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use App\Http\Controllers\Controller;
use App\Models\Admin\Article;
use App\Models\Ramen;

class RamenController extends Controller
{

    public function index(Request $request): Response
    {
        $ramens = Ramen::all();
        return Inertia::render('Admin/Index', ['ramens' => $ramens]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('Admin/Create', []);
    }

    public function store(Request $request)
    {
        $formData = $request->validate([
            'name' => ['required', 'unique:App\Models\Ramen'],
            'address' => ['required'],
            'type' => ['required'],
            'taste' => ['required'],
            'url' => ['required'],
            'time_open' => ['required'],
            'time_close' => ['required'],
            'time_open_2' => ['nullable'],
            'time_close_2' => ['nullable'],
            'date_open' => ['nullable'],
            'day_close' => ['nullable'],
        ]);

        if ($image = $request->file('image')) {
            $imageName = $image->getFilename(). '.'. $image->getClientOriginalExtension();
            $image->storeAs('public/upload', $imageName);
            $imagePath = storage_path('app/public/upload/' . $imageName);

            $manager = new ImageManager(new Driver());
            $img = $manager->read($imagePath);
            $img->cover(465, 315);
            $img->save($imagePath);

            $formData['image'] = $imageName;
        }

        $formData['day_close'] = implode(",", $formData['day_close']);

        Ramen::create($formData);

        return to_route('admin.ramen.index');
    }

    public function show(Ramen $ramen): Response
    {
        return Inertia::render('Admin/Show', ['ramen' => $ramen]);
    }

    public function edit(Ramen $ramen): Response
    {
        $ramen->day_close = explode(',', $ramen->day_close);
        return Inertia::render('Admin/Edit', ['ramen' => $ramen]);
    }

    public function update(Request $request, Ramen $ramen)
    {
        $formData = $request->validate([
            'name' => ['required'],
            'address' => ['required'],
            'type' => ['required'],
            'taste' => ['required'],
            'url' => ['required'],
            'old_image' => ['nullable'],
            'time_open' => ['required'],
            'time_close' => ['required'],
            'time_open_2' => ['nullable'],
            'time_close_2' => ['nullable'],
            'date_open' => ['nullable'],
            'day_close' => ['nullable'],
        ]);

        if ($image = $request->file('image')) {
            $imageName = $image->getFilename(). '.'. $image->getClientOriginalExtension();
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

        $formData['day_close'] = implode(",", $formData['day_close']);

        $ramen->update($formData);

        return to_route('admin.ramen.index')
            ->with('message', 'Ramen Updated Successfully');
    }

    public function destroy(Ramen $ramen)
    {
        $ramen->delete();
        return to_route('admin.ramen.index')
            ->with('message', 'Ramen Delete Successfully');
    }

    public function generate(Request $request)
    {
        $ramens = Ramen::all();
        $articles = Article::orderBy('updated_at', 'desc')->take(3)->get();

        Storage::put('ramen.txt', json_encode($ramens));
        Storage::put('article.txt', json_encode($articles));

        $this->export();

        // CategoryControllerのgenerate()を実行
        CategoryController::generate();

        return to_route('admin.ramen.index')
            ->with('message', 'Ramen Generate Successfully');
    }

    public function export()
    {
        $articles = Article::orderBy('updated_at', 'desc')->get();

        foreach ($articles as $article) {
            $html = View::make('article/show', [
                'baseUrl' => config('app.url'),
                'article' => $article
            ])->render();

            Storage::disk('public')->put("article/ramen-{$article->id}.html", $html);
        }

        $html = View::make('article/list', [
            'baseUrl' => config('app.url'),
            'articles' => $articles
        ])->render();

        Storage::disk('public')->put("article/ramen-list.html", $html);


        $ramens = Ramen::all();
        foreach ($ramens as $ramen) {
            $html = View::make('ramen/show', [
                'baseUrl' => config('app.url'),
                'ramen' => $ramen,
            ])->render();

            Storage::disk('public')->put("detail/ramen-{$ramen->id}.html", $html);
        }

    }
}
