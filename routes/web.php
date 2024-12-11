<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\KeywordController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\Admin\ArticleController;
use App\Http\Controllers\ApiTestController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\RamenController;
use App\Http\Controllers\RamenController as FrontRamenController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/


Route::get('/admin', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix('admin')->name('admin.')->group(function () {

        Route::get('/ramen', [RamenController::class, 'index'])
            ->name('ramen.index');

        Route::get('/ramen/create', [RamenController::class, 'create'])
            ->name('ramen.create');

        Route::post('/ramen/create', [RamenController::class, 'store'])
            ->name('ramen.store');

        Route::get('/ramen/generate', [RamenController::class, 'generate'])
            ->name('ramen.generate');

        Route::get('/ramen/{ramen}', [RamenController::class, 'show'])
            ->name('ramen.show');

        Route::get('/ramen/{ramen}/edit', [RamenController::class, 'edit'])
            ->name('ramen.edit');

        Route::put('/ramen/{ramen}/edit', [RamenController::class, 'update'])
            ->name('ramen.update');

        Route::delete('/ramen/{ramen}', [RamenController::class, 'destroy'])
            ->name('ramen.destroy');


        Route::get('/article', [ArticleController::class, 'index'])
            ->name('article.index');

        Route::get('/article/list', [ArticleController::class, 'list'])
            ->name('article.list');

        Route::get('/article/create', [ArticleController::class, 'create'])
            ->name('article.create');

        Route::post('/article/create', [ArticleController::class, 'store'])
            ->name('article.store');

        Route::get('/article/{article}', [ArticleController::class, 'show'])
            ->name('article.show');

        Route::get('/article/{article}/edit', [ArticleController::class, 'edit'])
            ->name('article.edit');

        Route::put('/article/{article}/edit', [ArticleController::class, 'update'])
            ->name('article.update');

        Route::delete('/article/{article}', [ArticleController::class, 'destroy'])
            ->name('article.destroy');

        // ----- shop --------------------
        Route::get('/shop', [ShopController::class, 'index'])
            ->name('shop.index');

        Route::get('/shop/create', [ShopController::class, 'create'])
            ->name('shop.create');

        Route::post('/shop/create', [ShopController::class, 'store'])
            ->name('shop.store');

        Route::get('/shop/{shop}/edit', [ShopController::class, 'edit'])
            ->name('shop.edit');

        Route::put('/shop/{shop}/edit', [ShopController::class, 'update'])
            ->name('shop.update');

        Route::delete('/shop/{shop}', [ShopController::class, 'destroy'])
            ->name('shop.destroy');

        Route::get('/shop/generate', [ShopController::class, 'generate'])
            ->name('shop.generate');

        // ----- item --------------------
        Route::get('/item', [ItemController::class, 'index'])
            ->name('item.index');

        Route::get('/item/create', [ItemController::class, 'create'])
            ->name('item.create');

        Route::post('/item/create', [ItemController::class, 'store'])
            ->name('item.store');

        Route::get('/item/{item}/edit', [ItemController::class, 'edit'])
            ->name('item.edit');

        Route::put('/item/{item}/edit', [ItemController::class, 'update'])
            ->name('item.update');

        Route::delete('/item/{item}', [ItemController::class, 'destroy'])
            ->name('item.destroy');

        Route::get('/item/generate', [ItemController::class, 'generate'])
            ->name('item.generate');

        // ----- category --------------------
        Route::get('/category', [CategoryController::class, 'index'])
            ->name('category.index');

        Route::get('/category/create', [CategoryController::class, 'create'])
            ->name('category.create');

        Route::post('/category/create', [CategoryController::class, 'store'])
            ->name('category.store');

        Route::get('/category/{category}/edit', [CategoryController::class, 'edit'])
            ->name('category.edit');

        Route::put('/category/{category}/edit', [CategoryController::class, 'update'])
            ->name('category.update');

        Route::delete('/category/{category}', [CategoryController::class, 'destroy'])
            ->name('category.destroy');
//
//        Route::get('/category/generate', [CategoryController::class, 'generate'])
//            ->name('category.generate');

        // ----- keyword --------------------
        Route::get('/keyword', [KeywordController::class, 'index'])
            ->name('keyword.index');

        Route::get('/keyword/create', [KeywordController::class, 'create'])
            ->name('keyword.create');

        Route::post('/keyword/create', [KeywordController::class, 'store'])
            ->name('keyword.store');

        Route::get('/keyword/{keyword}/edit', [KeywordController::class, 'edit'])
            ->name('keyword.edit');

        Route::put('/keyword/{keyword}/edit', [KeywordController::class, 'update'])
            ->name('keyword.update');

        Route::delete('/keyword/{keyword}', [KeywordController::class, 'destroy'])
            ->name('keyword.destroy');

    });
});

Route::prefix('ramen')->name('ramen.')->group(function () {

    Route::get('/', [FrontRamenController::class, 'index'])
        ->name('index');

    Route::post('/search', [FrontRamenController::class, 'search'])
        ->name('search');

    Route::get('/show', [FrontRamenController::class, 'show'])
        ->name('show');

});


Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::get('/', function () {
    return redirect(route('ramen.index'));
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::post('/ramens', [ApiTestController::class, 'post']);
Route::get('/concurrentRamens', [ApiTestController::class, 'concurrent']);

require __DIR__.'/auth.php';
