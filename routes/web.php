<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SeoController;
use App\Models\CmsRedirect;

Route::get('/robots.txt', function () {
    if (app()->environment('staging')) {
        $content = "User-agent: *\nDisallow: /\n";
    } else {
        $sitemapUrl = rtrim(config('app.url', 'https://axxanoidstudios.com'), '/') . '/sitemap.xml';
        $content = "User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: {$sitemapUrl}\n";
    }

    return response($content, 200)->header('Content-Type', 'text/plain');
});

Route::get('/sitemap.xml', [SeoController::class, 'sitemap']);

// All non-API web traffic checks cms_redirects first, then routes to React
Route::get('/{any}', function (Request $request) {
    $path = '/' . ltrim($request->path(), '/');
    if ($path === '//') {
        $path = '/';
    }

    $redirect = CmsRedirect::where('from_path', $path)->first();
    if ($redirect) {
        $redirect->increment('hits');
        return redirect($redirect->to_path, $redirect->status_code);
    }

    return view('app');
})->where('any', '.*');