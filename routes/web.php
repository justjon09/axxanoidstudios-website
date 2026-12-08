<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SeoController;
use App\Models\CmsEntry;
use App\Models\CmsOption;
use App\Models\CmsRedirect;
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

    if ($path !== '/' && str_ends_with($path, '/')) {
        return redirect(rtrim($path, '/'), 301);
    }

    $redirect = CmsRedirect::where('from_path', $path)->first();
    if ($redirect) {
        $redirect->increment('hits');
        return redirect($redirect->to_path, $redirect->status_code);
    }

    $baseUrl = rtrim(config('app.url', 'https://axxanoidstudios.com'), '/');
    $publicSchemas = CmsSchema::where('is_public', true)->where('name', '!=', 'affiliates-or-ads')->get();
    $nav = $publicSchemas->map(fn ($s) => ['label' => $s->name, 'url' => $s->indexPath()])->all();

    $absUrl = static function (?string $u) use ($baseUrl): ?string {
        if (!$u) {
            return null;
        }
        return str_starts_with($u, 'http') ? $u : ($baseUrl . '/' . ltrim($u, '/'));
    };

    $defaultOgImage = $absUrl(
        CmsOption::where('option_key', 'default_og_image')->value('option_value') ?: '/og-default.png'
    );

    // Admin SPA: 200, never indexed
    if ($path === '/admin' || str_starts_with($path, '/admin/')) {
        return response()->view('app', [
            'seo' => ['title' => 'Admin', 'canonical' => null, 'robots' => 'noindex, nofollow'],
            'ssr' => null,
        ], 200);
    }

    // Home: driven directly by cms_options.home_config
    if ($path === '/') {
        $home = json_decode((string) CmsOption::where('option_key', 'home_config')->value('option_value'), true) ?: [];
        return response()->view('app', [
            'seo' => [
                'title' => $home['hero_title'] ?? config('app.name'),
                'description' => $home['hero_subtitle'] ?? '',
                'canonical' => $baseUrl . '/',
            ],
            'ssr' => [
                'type' => 'home',
                'h1' => $home['hero_title'] ?? config('app.name'),
                'description' => $home['hero_subtitle'] ?? '',
                'pillars' => $home['pillars'] ?? [],
                'nav' => $nav,
            ],
        ], 200);
    }

    // Contact: driven by cms_options.contact_config (optional) or minimal fallback
    if ($path === '/contact') {
        $contact = json_decode((string) CmsOption::where('option_key', 'contact_config')->value('option_value'), true) ?: [];
        return response()->view('app', [
            'seo' => [
                'title' => ($contact['title'] ?? 'Contact') . ' — ' . config('app.name'),
                'description' => $contact['description'] ?? '',
                'canonical' => $baseUrl . '/contact',
                'image' => $defaultOgImage, 
                'og_type' => 'website'
            ],
            'ssr' => [
                'type' => 'index',
                'h1' => $contact['title'] ?? 'Contact',
                'description' => $contact['description'] ?? '',
                'items' => [],
                'nav' => $nav,
            ],
        ], 200);
    }

    // Any public schema index OR detail page — 100% from cms_schemas + cms_entries
    foreach ($publicSchemas as $schema) {
        // Index route (e.g. /work, /services, /tasks, /products, or any new schema)
        if ($path === $schema->indexPath()) {
            $entries = CmsEntry::where('schema_id', $schema->id)
                ->where('is_published', true)
                ->orderBy('updated_at', 'desc')
                ->get()
                ->map(function (CmsEntry $entry) use ($schema) {
                    $t = CmsDataTransformer::transform($entry, $schema->slug);
                    return [
                        'title' => $t['meta']['title'],
                        'description' => $t['meta']['description'],
                        'url' => $schema->entryPath($entry->slug),
                    ];
                })
                ->all();

            return response()->view('app', [
                'seo' => [
                    'title' => $schema->name . ' — ' . config('app.name'),
                    'description' => $schema->description ?? '',
                    'canonical' => $baseUrl . $path,
                    'image' => $defaultOgImage, 
                    'og_type' => 'website'
                ],
                'ssr' => [
                    'type' => 'index',
                    'h1' => $schema->name,
                    'description' => $schema->description ?? '',
                    'items' => $entries,
                    'nav' => $nav,
                ],
            ], 200);
        }

        // Detail route (e.g. /services/tasks/{slug}, /work/{slug}, etc.)
        $entryPrefix = rtrim($schema->entryPath(''), '/') . '/';
        if (str_starts_with($path, $entryPrefix)) {
            $slug = substr($path, strlen($entryPrefix));
            if ($slug !== '' && !str_contains($slug, '/')) {
                $entry = CmsEntry::where('schema_id', $schema->id)
                    ->where('slug', $slug)
                    ->where('is_published', true)
                    ->first();

                if ($entry) {
                    $t = CmsDataTransformer::transform($entry, $schema->slug);
                    $title = $t['meta']['seo_title'] ?: $t['meta']['title'];
                    $canonical = $t['meta']['canonical_url'] ?: ($baseUrl . $path);
                    $image = $absUrl($t['meta']['image'] ?: null) ?: $defaultOgImage;
                    $isArticle = $schema->slug === 'white-papers';

                    $jsonLd = $isArticle ? [
                        '@context' => 'https://schema.org',
                        '@type' => 'Article',
                        'headline' => $title,
                        'description' => $t['meta']['description'],
                        'image' => $image,
                        'url' => $canonical,
                        'datePublished' => $entry->created_at?->toIso8601String(),
                        'dateModified' => $entry->updated_at?->toIso8601String(),
                        'author' => ['@type' => 'Organization', 'name' => 'Axxanoid Studios LLC'],
                        'publisher' => [
                            '@type' => 'Organization',
                            'name' => 'Axxanoid Studios LLC',
                            'logo' => ['@type' => 'ImageObject', 'url' => $defaultOgImage],
                        ],
                    ] : [
                        '@context' => 'https://schema.org',
                        '@type' => $schema->slug === 'digital-products' ? 'Product' : 'Service',
                        'name' => $title,
                        'description' => $t['meta']['description'],
                        'image' => $image,
                        'url' => $canonical,
                        'provider' => ['@type' => 'Organization', 'name' => 'Axxanoid Studios LLC'],
                    ];
                    return response()->view('app', [
                        'seo' => [
                            'title' => "{$title} | {$schema->name} — " . config('app.name'),
                            'description' => $t['meta']['description'],
                            'image' => $image,
                            'og_type' => $isArticle ? 'article' : 'website',
                            'canonical' => $canonical,
                            'json_ld' => $jsonLd,
                        ],
                        'ssr' => [
                            'type' => 'detail',
                            'entry' => $t,
                            'nav' => $nav,
                        ],
                    ], 200);
                }
            }
        }
    }
    
    // Anything not in cms_schemas / cms_entries / static routes => true 404
    return response()->view('app', [
        'seo' => [
            'title' => $home['hero_title'] ?? config('app.name'),
            'description' => $home['hero_subtitle'] ?? '',
            'image' => $defaultOgImage,
            'og_type' => 'website',
            'canonical' => $baseUrl . '/',
            'json_ld' => [
                '@context' => 'https://schema.org',
                '@type' => 'Organization',
                'name' => 'Axxanoid Studios LLC',
                'url' => $baseUrl . '/',
                'logo' => $defaultOgImage,
                'description' => $home['hero_subtitle'] ?? '',
            ],
        ],
        'ssr' => null,
    ], 404);
})->where('any', '.*');