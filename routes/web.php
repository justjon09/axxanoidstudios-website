<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SeoController;
use App\Models\CmsRedirect;
use App\Models\CmsEntry;
use App\Models\CmsSchema;
use App\Services\CmsDataTransformer;

Route::get('/robots.txt', function () {
    if (app()->environment('staging')) {
        $content = "User-agent: *\nDisallow: /\n";
    } else {
        $sitemapUrl = rtrim(config('app.url', 'https://axxanoidstudios.com'), '/') . '/sitemap.xml';
        $content = implode("\n", [
            'User-agent: *',
            'Disallow: /admin',
            'Disallow: /api/admin/',
            'Disallow: /api/auth/',
            'Disallow: /api/remote/',
            'Disallow: /api/axx/',
            'Allow: /api/theme/',
            'Allow: /api/content/',
            'Allow: /api/site-config',
            '',
            "Sitemap: {$sitemapUrl}",
            '',
        ]);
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

    $baseUrl = rtrim(config('app.url', 'https://axxanoidstudios.com'), '/');
    $seo = [
        'title' => 'Axxanoid Studios — Senior Full-Stack Engineering',
        'description' => 'Axxanoid Studios LLC — Custom web tooling, high-throughput API integrations, and MariaDB/Laravel/React architecture.',
        'image' => null,
        'canonical' => $baseUrl . $path,
    ];
    $ssrEntry = null;
    $status = 200;

    // Match dynamic public detail routes
    $routeMap = [
        '#^/services/tasks/([^/]+)$#' => ['schema' => 'tasks', 'category' => 'Tasks'],
        '#^/services/([^/]+)$#'       => ['schema' => 'services', 'category' => 'Services'],
        '#^/work/([^/]+)$#'           => ['schema' => 'white-papers', 'category' => 'Work'],
        '#^/products/([^/]+)$#'       => ['schema' => 'digital-products', 'category' => 'Products'],
    ];

    foreach ($routeMap as $pattern => $target) {
        if (preg_match($pattern, $path, $matches)) {
            $schema = CmsSchema::where('slug', $target['schema'])->where('is_public', true)->first();
            $entry = $schema
                ? CmsEntry::where('schema_id', $schema->id)
                    ->where('slug', $matches[1])
                    ->where('is_published', true)
                    ->first()
                : null;

            if ($entry) {
                $ssrEntry = CmsDataTransformer::transform($entry, $schema->slug);
                $title = $ssrEntry['meta']['seo_title'] ?: $ssrEntry['meta']['title'];
                $seo['title'] = "{$title} | {$target['category']} — Axxanoid Studios";
                $seo['description'] = $ssrEntry['meta']['description'] ?: $seo['description'];
                $seo['image'] = $ssrEntry['meta']['image'] ?? null;
                $seo['canonical'] = $ssrEntry['meta']['canonical_url'] ?: ($baseUrl . $path);
            } else {
                $status = 404;
            }
            break;
        }
    }

    return response()->view('app', [
        'seo' => $seo,
        'ssrEntry' => $ssrEntry,
    ], $status);
})->where('any', '.*');