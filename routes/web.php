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

    // Home: driven by cms_options.home_config with full SSR defaults
    if ($path === '/') {
        $savedHome = json_decode((string) CmsOption::where('option_key', 'home_config')->value('option_value'), true) ?: [];

        $defaultPillars = [
            [
                'title' => 'Full-Stack Core',
                'desc' => 'Laravel 11 routing engine paired directly with React 19 over pure MariaDB SQL. Zero flat-file overhead.',
            ],
            [
                'title' => 'Direct DB Architecture',
                'desc' => 'Pure schema modeling and relationship indexing. Zero framework migrations.',
            ],
            [
                'title' => 'Custom Tooling',
                'desc' => 'Containerized sandboxes, custom scrapers, and headless transactional engines.',
            ],
        ];

        $heroTitle = !empty($savedHome['hero_title'])
            ? $savedHome['hero_title']
            : 'Senior Full-Stack Engineering & Scaled Integrations.';
        $heroSubtitle = !empty($savedHome['hero_subtitle'])
            ? $savedHome['hero_subtitle']
            : 'Parent engineering umbrella and custom application showcase. We engineer high-reliability web tools, custom runtime APIs, and zero-bloat database infrastructure.';
        $pillars = (!empty($savedHome['pillars']) && is_array($savedHome['pillars']))
            ? $savedHome['pillars']
            : $defaultPillars;

        $featuredWork = [];
        $wpSchema = $publicSchemas->firstWhere('slug', 'white-papers');
        if ($wpSchema) {
            $featuredWork = CmsEntry::where('schema_id', $wpSchema->id)
                ->where('is_published', true)
                ->orderBy('updated_at', 'desc')
                ->limit(3)
                ->get()
                ->map(function (CmsEntry $entry) use ($wpSchema) {
                    $t = CmsDataTransformer::transform($entry, $wpSchema->slug);
                    return [
                        'title' => $t['meta']['title'],
                        'description' => $t['meta']['description'],
                        'url' => $wpSchema->entryPath($entry->slug),
                    ];
                })
                ->all();
        }

        return response()->view('app', [
            'seo' => [
                'title' => "{$heroTitle} — Axxanoid Studios",
                'description' => $heroSubtitle,
                'image' => $defaultOgImage,
                'og_type' => 'website',
                'canonical' => $baseUrl . '/',
                'json_ld' => [
                    '@context' => 'https://schema.org',
                    '@type' => 'Organization',
                    'name' => 'Axxanoid Studios LLC',
                    'url' => $baseUrl . '/',
                    'logo' => $defaultOgImage,
                    'description' => $heroSubtitle,
                ],
            ],
            'ssr' => [
                'type' => 'home',
                'h1' => $heroTitle,
                'description' => $heroSubtitle,
                'pillars' => $pillars,
                'featured' => $featuredWork,
                'cta_title' => $savedHome['cta_title'] ?? 'Ready to scope an engineering build?',
                'cta_subtitle' => $savedHome['cta_subtitle'] ?? 'Submit your technical parameters for advisory, sprint tasks, or full custom architecture.',
                'nav' => $nav,
            ],
        ], 200);
    }

    // Contact: driven by cms_options.contact_config with full fallback
    if ($path === '/contact') {
        $contact = json_decode((string) CmsOption::where('option_key', 'contact_config')->value('option_value'), true) ?: [];
        $contactTitle = !empty($contact['title']) ? $contact['title'] : 'Engineering Intake & Spec Wizard';
        $contactDesc = !empty($contact['description'])
            ? $contact['description']
            : 'Scope your custom SaaS platform, AI agent, e-commerce fulfillment, Electron/Chrome app, or full-stack build with Axxanoid Studios.';

        return response()->view('app', [
            'seo' => [
                'title' => "{$contactTitle} — Axxanoid Studios",
                'description' => $contactDesc,
                'image' => $defaultOgImage,
                'og_type' => 'website',
                'canonical' => $baseUrl . '/contact',
            ],
            'ssr' => [
                'type' => 'index',
                'h1' => $contactTitle,
                'description' => $contactDesc,
                'items' => [],
                'nav' => $nav,
            ],
        ], 200);
    }

    $staticPages = [
        '/about' => [
            'key' => 'about_page',
            'title' => 'About Axxanoid Studios',
            'description' => 'Senior full-stack engineering studio led by Jeremy A. Larson—building Laravel, React, AI agent, and e-commerce systems.',
        ],
        '/privacy-policy' => [
            'key' => 'privacy_page',
            'title' => 'Privacy Policy',
            'description' => 'How Axxanoid Studios LLC collects, uses, and protects your inquiry and account data.',
        ],
        '/terms' => [
            'key' => 'terms_page',
            'title' => 'Terms of Service',
            'description' => 'Terms governing use of Axxanoid Studios websites, task requests, and digital products.',
        ],
    ];

    if (isset($staticPages[$path])) {
        $cfg = $staticPages[$path];
        $saved = json_decode((string) CmsOption::where('option_key', $cfg['key'])->value('option_value'), true) ?: [];
        $pageTitle = !empty($saved['title']) ? $saved['title'] : $cfg['title'];
        $pageDesc = !empty($saved['description']) ? $saved['description'] : $cfg['description'];
        $pageBody = $saved['overview_html'] ?? $saved['body'] ?? '';
        if (empty($pageBody) && !empty($saved['sections']) && is_array($saved['sections'])) {
            $pageBody = collect($saved['sections'])
                ->map(fn ($s) => '<h2>' . e($s['heading'] ?? '') . '</h2>' . ($s['body'] ?? ''))
                ->implode("\n");
        }
        if (empty($pageBody)) {
            $pageBody = $pageDesc;
        }

        return response()->view('app', [
            'seo' => [
                'title' => "{$pageTitle} — Axxanoid Studios",
                'description' => $pageDesc,
                'image' => $defaultOgImage,
                'og_type' => 'website',
                'canonical' => $baseUrl . $path,
            ],
            'ssr' => [
                'type' => 'detail',
                'entry' => [
                    'meta' => ['title' => $pageTitle],
                    'content' => ['body' => $pageBody],
                    'raw' => [],
                ],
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
            
            if ($schema->slug === 'services') {
                $tiers = [
                    [
                        'title' => 'Hourly Advisory & Retainers',
                        'description' => 'Senior architectural reviews, legacy database optimization, emergency debugging, and ongoing technical oversight.',
                        'url' => '/contact?category=hours',
                    ],
                    [
                        'title' => 'Task-Based Sprints',
                        'description' => 'Discrete API integrations, webhook relays, custom WordPress/Laravel utilities, and legacy data migrations.',
                        'url' => '/contact?category=task',
                    ],
                    [
                        'title' => 'Full Custom Project Builds',
                        'description' => 'End-to-end web portals, containerized systems, headless transactional engines, and bespoke internal tooling.',
                        'url' => '/contact?category=project',
                    ],
                ];

                $solutionsSchema = $publicSchemas->firstWhere('slug', 'solutions');
                $solutionItems = $solutionsSchema
                    ? CmsEntry::where('schema_id', $solutionsSchema->id)
                        ->where('is_published', true)
                        ->orderBy('updated_at', 'desc')
                        ->get()
                        ->map(function (CmsEntry $entry) use ($solutionsSchema) {
                            $t = CmsDataTransformer::transform($entry, 'solutions');
                            return [
                                'title' => $t['meta']['title'],
                                'description' => $t['meta']['description'],
                                'url' => $solutionsSchema->entryPath($entry->slug),
                            ];
                        })
                        ->all()
                    : [];
                    
                $entries = array_merge($tiers, $entries, $solutionItems);
            }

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