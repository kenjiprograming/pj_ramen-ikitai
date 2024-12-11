<?php

namespace App\Http\Controllers;

use App\Models\Item;
use DateTimeImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Response;
use Inertia\Inertia;

class RamenController extends Controller
{
    public function index(Request $request): Response
    {
        $json = Storage::get('ramen.txt');
        $data = json_decode($json);

        $recents = $this->getRecents($data);

        $articleJson = Storage::get('article.txt');
        $articles = json_decode($articleJson);

        $categoriesJson = Storage::get('categories.txt');
        $categories = json_decode($categoriesJson);

        return Inertia::render('Top', [
            'data' => $data,
            'recents' => $recents,
            'articles' => $articles,
            'categories' => $categories,
        ]);
    }

    public function search(Request $request)
    {
        $post = $request->post();
        $selectedKeywords = collect($post['selectedKeywords'])->pluck('id');

        // and検索
        $items = Item
            ::whereHas(
                'keywords',
                function ($query) use ($selectedKeywords) {
                    $query->whereIn('keywords.id', $selectedKeywords);
                }
            )
            ->withCount([
                'keywords as matched_keywords_count' =>
                    function ($query) use ($selectedKeywords) {
                        $query->whereIn('keywords.id', $selectedKeywords);
                    }
            ])
            ->having('matched_keywords_count', '=', count($selectedKeywords))
            ->get();

        /*
        // or検索
        $items = Item::whereHas('keywords', function ($query) use ($selectedKeywords) {
                    $query->whereIn('keywords.id', $selectedKeywords);
                })->get();
        */

        return Inertia::render('Search', ['ramens' => $items]);
    }

    public function show(Request $request)
    {
        $json = Storage::get('ramen.txt');
        $data = json_decode($json);
        $id = $request->get('id');

        $result = array_filter($data, function ($datum) use ($id) {
            return strpos($datum->id, $id) !== false;
        });

        return Inertia::render('Show', ['ramen' => array_shift($result)]);
    }

    private function getRecents($data)
    {
        $oneYearAgo = (new DateTimeImmutable('-1 year'))->setTime(0, 0, 0);

        if (is_null($data)) {
            return [];
        }

        return array_filter($data, function ($datum) use ($oneYearAgo) {
            if ($datum->date_open) {
                return (new DateTimeImmutable($datum->date_open)) > $oneYearAgo;
            }
        });
    }
}
